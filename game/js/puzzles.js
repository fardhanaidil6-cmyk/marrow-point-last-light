// puzzles.js — the story's puzzle chain, solved one step at a time from the
// story, never by combining everything with everything:
//   biscuit -> Pip (he remembers, tells you the key is in his nest)
//   brass key -> sea-chest (oil can, flint, storm lantern)
//   oil can -> lighthouse lamp (oil it)
//   flint -> lit lamp (the beam sweeps, the ship turns home)

import { showDialogue, narratorLine, pipLine } from './dialogue.js';
import { hasItem, addItem, removeItem } from './inventory.js';
import { playGull, playClick, playChime } from './audio.js';

export function activateHotspot(state, id) {
  if (id === 'telescope') {
    state.flags.telescopeView = true;
    playClick();
    return;
  }
  if (id === 'pip') {
    if (state.selected === 'biscuit' && !state.flags.pipFed) {
      removeItem(state, 'biscuit');
      state.flags.pipFed = true;
      state.flags.keyKnown = true;
      state.flags.metPip = true;
      playGull();
      showDialogue(
        state,
        'Pip',
        "A biscuit! You're alright, Keeper. The brass key? It's in my nest, under the eaves — don't tell the mice.",
      );
    } else {
      state.flags.metPip = true;
      playGull();
      showDialogue(state, 'Pip', pipLine(state));
    }
    return;
  }
  if (id === 'nest') {
    if (state.flags.keyKnown && !state.flags.keyTaken) {
      state.flags.keyTaken = true;
      addItem(state, 'brassKey');
      playClick();
      narratorLine(
        state,
        'Under the twigs: the brass key, still warm from the nest. Pip watches, very pleased with himself.',
      );
    }
    return;
  }
  if (id === 'chest') {
    if (state.flags.chestUnlocked) {
      narratorLine(state, 'The chest stands open and empty now. The old keeper kept his kit well.');
      return;
    }
    if (hasItem(state, 'brassKey')) {
      state.flags.chestUnlocked = true;
      addItem(state, 'oilCan');
      addItem(state, 'flint');
      addItem(state, 'stormLantern');
      playClick();
      narratorLine(
        state,
        "The chest clicks open. Inside: an oil can, a flint striker, and my storm lantern — the old keeper's kit.",
      );
    } else {
      narratorLine(state, 'Locked fast, salt-swollen. The brass key would open it — if I had it.');
    }
    return;
  }
  if (id === 'door') {
    if (state.flags.lampLit) {
      narratorLine(state, 'The lamp room hums above. The beam is out there, doing its work.');
      return;
    }
    if (!state.flags.lampOiled) {
      if (hasItem(state, 'oilCan')) {
        removeItem(state, 'oilCan');
        state.flags.lampOiled = true;
        playClick();
        narratorLine(state, "I oil the lamp wick and trim it. One spark and she'll burn.");
      } else {
        narratorLine(state, 'The lamp is dry as bone. It needs oil first — the sea-chest, perhaps.');
      }
      return;
    }
    if (hasItem(state, 'flint')) {
      removeItem(state, 'flint');
      state.flags.lampLit = true;
      state.flags.litAt = state.time;
      playChime();
      narratorLine(
        state,
        "The flint catches. The lamp wakes — and the beam sweeps out across the black water.",
      );
    } else {
      narratorLine(state, 'The wick is oiled and waiting. It needs a spark — a flint striker would do.');
    }
  }
}
