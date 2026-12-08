<script setup lang="ts">
  /**
   * The 3D record, as a layer over the flat drawing. TresJS and Three.js only
   * load when the record is near, and never on the server. The layer fades in
   * as the flat record fades out, so there is only ever one record on screen.
   */
  const layer = ref<HTMLDivElement | null>(null);
  const near = ref(false);
  const reduced = ref(false);
  let io: IntersectionObserver | null = null;

  onMounted(() => {
    reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = document.getElementById('rille');
    if (!target) return;
    io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) near.value = true;
      },
      { rootMargin: '100% 0px' }
    );
    io.observe(target);
  });

  onBeforeUnmount(() => io?.disconnect());
</script>

<template>
  <div ref="layer" class="layer" aria-hidden="true">
    <ClientOnly>
      <LazyRecord3D v-if="near" :reduced="reduced" :layer="layer" />
    </ClientOnly>
  </div>
</template>

<style scoped>
  /* The 3D record sits over the flat drawing and below the text */
  .layer {
    position: fixed;
    inset: 0;
    z-index: 0;
    opacity: 0;
    pointer-events: none;
  }
</style>
