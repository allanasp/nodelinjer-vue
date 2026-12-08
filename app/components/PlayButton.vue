<script setup lang="ts">
  /* Start or stop the music; the large one opens the page, the small one stays */
  const props = defineProps({
    small: { type: Boolean, default: false }
  });

  const { playing, toggle } = usePlayer();
</script>

<template>
  <button
    type="button"
    :class="['play', { 'play--small': props.small }]"
    :aria-pressed="playing"
    @click="toggle"
  >
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        v-if="playing"
        d="M5 3.5v9M11 3.5v9"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      />
      <path v-else d="M5 3.2v9.6L12.5 8 5 3.2Z" fill="currentColor" />
    </svg>
    {{ playing ? 'Pause' : 'Spil' }}
    <span v-if="props.small" class="play__hint">
      {{ playing ? 'Lyden spiller' : 'Lyden er slået fra' }}
    </span>
  </button>
</template>

<style scoped>
  .play {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 24px;
    border: 1px solid var(--ink);
    border-radius: 999px;
    background: var(--ink);
    color: var(--bg);
    font: inherit;
    font-size: 18px;
    cursor: pointer;
    transition: background-color 150ms var(--ease), color 150ms var(--ease);
  }

  .play:hover {
    background: transparent;
    color: var(--ink);
  }

  .play:active {
    transform: scale(0.98);
  }

  .play:focus-visible {
    outline: 2px solid var(--note);
    outline-offset: 4px;
  }

  /* The small one floats in the corner, so the music can be stopped anywhere */
  .play--small {
    position: fixed;
    left: 24px;
    bottom: 24px;
    z-index: 10;
    min-height: 40px;
    padding: 0 16px;
    font-size: 15px;
    background: rgb(10 10 9 / 0.7);
    color: var(--ink);
    border-color: rgb(242 237 224 / 0.3);
    backdrop-filter: blur(6px);
  }

  .play--small:hover {
    background: var(--ink);
    color: var(--bg);
  }

  .play__hint {
    color: var(--ink-3);
    font-size: 13px;
  }

  .play--small:hover .play__hint {
    color: inherit;
  }

  @media (max-width: 600px) {
    .play--small {
      left: 16px;
      bottom: 16px;
    }

    .play__hint {
      display: none;
    }
  }
</style>
