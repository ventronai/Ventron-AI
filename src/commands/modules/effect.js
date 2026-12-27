'use strict';

const { EFFECTS, getEffect } = require('../../effects/catalog');

module.exports = {
  name: 'effect',
  aliases: ['effects', 'fx'],
  description: 'Send a native Messenger bubble or avatar effect.',
  usage: '!effect <name> <message>',

  async execute(context) {
    const core = context.core;
    const event = context.event || {};
    const threadID = event.thread?.id || event.threadId || event.user?.id;

    if (!core || !core.unofficialMessenger) {
      return { type: 'text', text: '⚠️ Effects adapter is not available.' };
    }

    const [requested, ...messageParts] = context.args || [];
    if (!requested || ['list', 'help'].includes(requested.toLowerCase())) {
      const names = Object.keys(EFFECTS).filter(name => !['gift_wrap', 'avatar_anger'].includes(name));
      return {
        type: 'text',
        text: [
          '⚡ VENTRON NATIVE EFFECTS',
          '',
          'Bubble: love, gift, celebration, fire',
          'Avatar: avatar_love, avatar_angry, avatar_laugh, avatar_cry',
          '',
          'Usage: !effect fire Hello everyone!',
          'Avatar: !effect avatar_love Hi!',
          '',
          'Available: ' + names.join(', ')
        ].join('\n')
      };
    }

    const selected = getEffect(requested);
    if (!selected) {
      return { type: 'text', text: '❌ Unknown effect. Use !effect list to see available effects.' };
    }

    const text = messageParts.join(' ').trim();
    if (selected.kind === 'bubble' && !text) {
      return { type: 'text', text: '⚠️ Bubble effects need a message. Example: !effect fire Hello!' };
    }

    const result = await core.unofficialMessenger.sendEffect({
      threadID,
      text,
      effect: selected.name
    });

    if (!result.success) {
      const help = result.reason === 'UNOFFICIAL_ADAPTER_DISABLED'
        ? 'Set MESSENGER_UNOFFICIAL_ENABLED=true and configure a private AppState file on your server.'
        : result.reason === 'UNOFFICIAL_ADAPTER_OFFLINE'
          ? 'The unofficial Messenger adapter is not connected. Check its status and AppState configuration.'
          : result.error || result.reason;
      return { type: 'text', text: '❌ Effect was not sent. ' + help };
    }

    return {
      type: 'text',
      text: '✅ Native effect sent: ' + result.effect
    };
  }
};
