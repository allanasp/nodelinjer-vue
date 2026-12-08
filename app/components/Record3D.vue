<script setup lang="ts">
  import { TresCanvas } from '@tresjs/core';

  /* The TresJS canvas with the record; loaded lazily by RecordLayer */
  const props = defineProps({
    reduced: { type: Boolean, default: false },
    layer: { type: Object as PropType<HTMLDivElement | null>, default: null }
  });
</script>

<template>
  <TresCanvas :dpr="[1, 2]" :alpha="true" :clear-alpha="0" :antialias="true" power-preference="low-power">
    <TresPerspectiveCamera :fov="35" :near="0.1" :far="50" :position="[0, 4, 0.001]" />
    <RecordScene :reduced="props.reduced" :layer="props.layer" />
  </TresCanvas>
</template>
