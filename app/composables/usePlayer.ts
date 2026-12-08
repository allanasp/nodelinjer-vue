import { Synth } from '~/utils/synth';

/**
 * The one synth for the page and whether it is playing, shared by the
 * buttons and the pictures. The synth lives outside Vue's reactivity, so it
 * is never wrapped in a proxy; only `playing` is reactive. It makes no audio
 * context until the first click, so it is safe to create on the server.
 */
const synth = new Synth();
const playing = ref(false);
let watching = false;

export function usePlayer() {
  /* Pause when the tab is hidden, so it never plays to an empty room */
  if (import.meta.client && !watching) {
    watching = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && synth.playing) {
        synth.stop();
        playing.value = false;
      }
    });
  }

  function toggle() {
    if (synth.playing) {
      synth.stop();
      playing.value = false;
    } else {
      void synth.start().then(() => {
        playing.value = true;
      });
    }
  }

  return { synth, playing: readonly(playing), toggle };
}
