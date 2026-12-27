'use strict';

const EFFECTS = Object.freeze({
  love: { name: 'LOVE', kind: 'bubble', id: 1 },
  gift: { name: 'GIFT_WRAP', kind: 'bubble', id: 2 },
  gift_wrap: { name: 'GIFT_WRAP', kind: 'bubble', id: 2 },
  celebration: { name: 'CELEBRATION', kind: 'bubble', id: 3 },
  fire: { name: 'FIRE', kind: 'bubble', id: 4 },
  avatar_love: { name: 'AVATAR_LOVE', kind: 'avatar', id: 1000 },
  avatar_angry: { name: 'AVATAR_ANGRY', kind: 'avatar', id: 1001 },
  avatar_anger: { name: 'AVATAR_ANGRY', kind: 'avatar', id: 1001 },
  avatar_laugh: { name: 'AVATAR_LAUGH', kind: 'avatar', id: 1002 },
  avatar_cry: { name: 'AVATAR_CRY', kind: 'avatar', id: 1003 }
});

function getEffect(name) {
  if (typeof name !== 'string') return null;
  return EFFECTS[name.toLowerCase().trim()] || null;
}

module.exports = { EFFECTS, getEffect };
