<script setup lang="ts">
  import { createStage } from '~/utils/stage';

  /* The flat drawing behind the page; the engine itself lives in utils/stage.ts */
  const canvas = ref<HTMLCanvasElement | null>(null);
  const failed = ref(false);
  const { synth, playing } = usePlayer();
  let dispose: (() => void) | null = null;

  onMounted(() => {
    if (!canvas.value) return;
    dispose = createStage(canvas.value, synth, () => playing.value);
    failed.value = !dispose;
  });

  onBeforeUnmount(() => dispose?.());
</script>

<template>
  <canvas ref="canvas" class="stage" aria-hidden="true" />
  <p v-if="failed" class="stage__fallback" role="status">
    Din browser kan ikke tegne WebGL, så du ser ikke linjerne. Lyden virker stadig.
  </p>
</template>

<style scoped>
  .stage {
    position: fixed;
    inset: 0;
    z-index: 0;
    display: block;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .stage__fallback {
    position: fixed;
    top: 24px;
    left: 24px;
    right: 24px;
    z-index: 10;
    margin: 0;
    color: var(--ink-2);
  }
</style>
