// state.js — the game's one shared state object. It holds facts only:
// where the keeper stands, what she carries, what she has learned and
// which scene moments are showing. No module here draws or plays sound.

export function createGameState() {
  return {
    time: 0,
    player: {
      x: 640,
      y: 690,
      targetX: 640,
      walking: false,
      facing: 1,
      bob: 0,
    },
    // A hotspot action queued while the keeper walks to it.
    pendingAction: null,
    inventory: ['biscuit'],
    selected: null,
    flags: {
      metPip: false,
      pipFed: false,
      keyKnown: false,
      keyTaken: false,
      chestUnlocked: false,
      lampOiled: false,
      lampLit: false,
      litAt: 0,
      ending: false,
      telescopeView: false,
    },
    // 0 = the ship far out on the horizon, 1 = turned home toward the light.
    shipProgress: 0,
    dialogue: { speaker: '', text: '', visible: false },
    hover: null,
    mouse: { x: -1, y: -1 },
    muted: false,
    audioReady: false,
    shot: null,
  };
}
