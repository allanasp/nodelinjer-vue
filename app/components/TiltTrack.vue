<script setup lang="ts">
  import gsap from 'gsap';
  import { ScrollTrigger } from 'gsap/ScrollTrigger';
  import { scene } from '~/utils/scene';

  /* Room to scroll after the record has formed; scrolling through it tilts the record */
  const track = ref<HTMLDivElement | null>(null);
  let trigger: ScrollTrigger | null = null;

  onMounted(() => {
    if (!track.value) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.registerPlugin(ScrollTrigger);
    trigger = ScrollTrigger.create({
      trigger: track.value,
      start: 'top 60%',
      end: 'bottom bottom',
      scrub: reduced ? false : 0.8,
      onUpdate: (self) => {
        scene.tilt = self.progress;
      }
    });
  });

  onBeforeUnmount(() => trigger?.kill());
</script>

<template>
  <div ref="track" class="track" aria-hidden="true" />
</template>

<style scoped>
  /* Scroll room for the tilt; it shows nothing itself */
  .track {
    height: 180svh;
  }
</style>
