'use strict';

const fs = require('fs');
const path = require('path');
const EventEmitter = require('events');
const { getEffect } = require('../effects/catalog');

class UnofficialMessengerAdapter extends EventEmitter {
  constructor(config, options = {}) {
    super();
    this.config = config;
    this.enabled = String(process.env.MESSENGER_UNOFFICIAL_ENABLED || 'false').toLowerCase() === 'true';
    this.appStatePath = path.resolve(
      process.env.MESSENGER_APPSTATE_PATH || './secrets/messenger-appstate.json'
    );
    this.api = null;
    this.started = false;
    this.loginError = null;
    this.loginOptions = {
      listenEvents: false,
      autoReconnect: true,
      autoMarkRead: false,
      online: false,
      ...(options.loginOptions || {})
    };
  }

  async start() {
    if (this.started) return { success: true, alreadyStarted: true };
    if (!this.enabled) {
      return { success: false, enabled: false, reason: 'UNOFFICIAL_ADAPTER_DISABLED' };
    }

    if (!fs.existsSync(this.appStatePath)) {
      this.loginError = 'APPSTATE_FILE_NOT_FOUND';
      this.emit('warning', this.loginError);
      return { success: false, enabled: true, reason: this.loginError };
    }

    let appState;
    try {
      appState = JSON.parse(fs.readFileSync(this.appStatePath, 'utf8'));
      if (!Array.isArray(appState) || appState.length === 0) {
        throw new Error('AppState must be a non-empty JSON array.');
      }
    } catch (error) {
      this.loginError = error.message;
      return { success: false, enabled: true, reason: 'APPSTATE_INVALID', error: error.message };
    }

    let login;
    try {
      ({ login } = require('fca-nx'));
    } catch (error) {
      this.loginError = 'FCA_NX_NOT_INSTALLED';
      return { success: false, enabled: true, reason: this.loginError, error: error.message };
    }

    try {
      this.api = await new Promise((resolve, reject) => {
        let settled = false;
        const done = (error, api) => {
          if (settled) return;
          settled = true;
          if (error) return reject(error);
          if (!api || typeof api.sendMessage !== 'function') {
            return reject(new Error('FCA-NX returned an invalid API client.'));
          }
          resolve(api);
        };
        try {
          const result = login({ appState }, this.loginOptions, done);
          if (result && typeof result.then === 'function') {
            result.then(value => {
              if (value && !settled) done(null, value);
            }).catch(done);
          }
        } catch (error) {
          done(error);
        }
      });
      this.started = true;
      this.loginError = null;
      this.emit('ready');
      return { success: true, enabled: true };
    } catch (error) {
      this.api = null;
      this.loginError = error.message;
      this.emit('error', error);
      return { success: false, enabled: true, reason: 'MESSENGER_LOGIN_FAILED', error: error.message };
    }
  }

  async sendEffect({ threadID, text = '', effect }) {
    if (!this.enabled) {
      return { success: false, sent: false, reason: 'UNOFFICIAL_ADAPTER_DISABLED' };
    }
    if (!this.started || !this.api) {
      return { success: false, sent: false, reason: 'UNOFFICIAL_ADAPTER_OFFLINE' };
    }
    if (!threadID) {
      return { success: false, sent: false, reason: 'THREAD_ID_MISSING' };
    }

    const selected = getEffect(effect);
    if (!selected) {
      return { success: false, sent: false, reason: 'UNKNOWN_EFFECT' };
    }
    if (selected.kind === 'bubble' && !String(text).trim()) {
      return { success: false, sent: false, reason: 'BUBBLE_EFFECT_REQUIRES_TEXT' };
    }

    try {
      const message = {
        body: selected.kind === 'avatar' ? String(text) : String(text),
        effect: selected.name
      };
      const result = await this.api.sendMessage(message, String(threadID));
      return { success: true, sent: true, effect: selected.name, kind: selected.kind, result };
    } catch (error) {
      this.emit('sendError', error);
      return { success: false, sent: false, reason: 'EFFECT_SEND_FAILED', error: error.message };
    }
  }

  async stop() {
    if (this.api && typeof this.api.stopAutoSave === 'function') {
      try { this.api.stopAutoSave(); } catch {}
    }
    if (this.api && typeof this.api.logout === 'function') {
      try { await this.api.logout(); } catch {}
    }
    this.api = null;
    this.started = false;
    return true;
  }

  getStatus() {
    return {
      enabled: this.enabled,
      started: this.started,
      appStateConfigured: fs.existsSync(this.appStatePath),
      appStatePath: this.appStatePath,
      connected: Boolean(this.api),
      lastError: this.loginError
    };
  }
}

module.exports = UnofficialMessengerAdapter;
