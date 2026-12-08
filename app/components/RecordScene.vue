<script setup lang="ts">
  import { useLoop, useTres } from '@tresjs/core';
  import * as THREE from 'three';
  import { grooveFragment, grooveVertex } from '~/utils/grooves';
  import { handover, placement, scene } from '~/utils/scene';

  /**
   * The one record, inside the TresJS canvas. It takes over from the flat
   * drawing seen from straight above, then tilts into the room with the
   * scroll. It is the bass sequencer too: five grooves are five bass notes,
   * the record turns once per bar, and a note sounds as its mark passes the
   * pickup at the top.
   */
  const props = defineProps({
    reduced: { type: Boolean, default: false },
    layer: { type: Object as PropType<HTMLDivElement | null>, default: null }
  });

  const { synth, playing } = usePlayer();
  const { camera, renderer, sizes } = useTres();
  const { onBeforeRender } = useLoop();

  const GROOVES = [0.42, 0.54, 0.66, 0.78, 0.9];
  const TAU = Math.PI * 2;
  const FOV = 35;

  const record = shallowRef<THREE.Group | null>(null);
  const arm = shallowRef<THREE.Group | null>(null);
  const marks = shallowRef<THREE.Group | null>(null);

  const material = new THREE.ShaderMaterial({
    vertexShader: grooveVertex,
    fragmentShader: grooveFragment,
    uniforms: {
      uTime: { value: 0 },
      uBands: { value: new Float32Array(5) },
      uLight: { value: new THREE.Vector3(0.8, 0, 0) }
    }
  });

  const ink = new THREE.Color('#f2ede0');
  const blue = new THREE.Color('#8fb2ff');
  const markMaterials = Array.from({ length: 16 }, () => new THREE.MeshBasicMaterial({ toneMapped: false }));

  const bands = new Float32Array(5);
  const target = new Float32Array(5);
  const v = new THREE.Vector3();
  const side = new THREE.Vector3(0.6, 2.2, 3.9);
  const top = new THREE.Vector3();
  const look = new THREE.Vector3();
  const offset = new THREE.Vector3();
  let energy = 0;
  let bar = 0;

  /* Local position on the record for a groove and an angle; angle 90° is the pickup */
  function onRecord(groove: number, angle: number, out: THREE.Vector3) {
    const r = GROOVES[groove]!;
    return out.set(Math.cos(angle) * r, 0.012, -Math.sin(angle) * r);
  }

  onBeforeRender(({ delta }) => {
    const dt = Math.min(0.05, delta);
    const cam = camera.value;
    if (!cam) return;

    synth.bands(target);
    energy += ((playing.value ? 1 : 0) - energy) * Math.min(1, dt * 2);
    for (let i = 0; i < 5; i++) bands[i] = bands[i]! + ((target[i]! || 0.02) - bands[i]!) * Math.min(1, dt * 12);

    /* One turn per bar, clockwise from above, in step with the music */
    const pos = synth.position();
    if (pos >= 0) bar = (pos / 16) * TAU;
    if (record.value) record.value.rotation.y = -bar;

    const u = material.uniforms;
    u.uTime!.value += props.reduced ? 0 : dt * (0.35 + 0.65 * energy);
    (u.uBands!.value as Float32Array).set(bands);
    u.uLight!.value.x = bar + 0.8;

    /* Bass marks; the one under the pickup lights up blue */
    const now = Math.floor(pos);
    marks.value?.children.forEach((child, s) => {
      const groove = synth.bass[s] ?? -1;
      child.visible = groove >= 0;
      if (groove < 0) return;
      child.position.copy(onRecord(groove, Math.PI / 2 + (s / 16) * TAU, v));
      const lit = now === s;
      markMaterials[s]!.color.copy(lit ? blue : ink);
      child.scale.setScalar(lit ? 1.5 : 1);
    });

    /* The tonearm swings in over the record while it plays */
    if (arm.value) {
      const to = playing.value ? -0.42 : 0;
      arm.value.rotation.y += (to - arm.value.rotation.y) * Math.min(1, dt * (props.reduced ? 30 : 2.5));
    }

    /*
     * Straight above, the record matches the flat drawing in size and place:
     * its outer groove spans 0.35 of the screen height, like the flat one.
     */
    const aspect = sizes.width.value / Math.max(1, sizes.height.value);
    const place = placement(aspect);
    const fit = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const height = GROOVES[4]! / (0.35 * place.scale * fit);
    const unit = height * fit;
    top.set(0, height, 0.001);
    const t = THREE.MathUtils.smoothstep(scene.tilt, 0, 1);
    look.set(-place.cx * unit, 0, place.cy * unit);
    /* Narrow screens need the camera further back to keep the whole record in view */
    offset.copy(side).multiplyScalar(Math.pow(1 / place.scale, 0.8));
    offset.lerpVectors(top, offset, t);
    cam.position.copy(look).add(offset);
    cam.lookAt(look);

    if (props.layer) props.layer.style.opacity = String(handover(scene.morph));
  });

  /* Tap a groove to put a bass note on that step, or take it off */
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPoint = new THREE.Vector3();
  const ndc = new THREE.Vector2();
  const interactive = 'a, button, input, select, textarea, label, [data-no-pluck]';

  function onDown(e: PointerEvent) {
    if (handover(scene.morph) < 0.5) return;
    if ((e.target as Element).closest?.(interactive)) return;
    const cam = camera.value;
    if (!cam) return;
    const rect = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    if (!ray.ray.intersectPlane(plane, hitPoint)) return;
    const r = Math.hypot(hitPoint.x, hitPoint.z);
    let groove = -1;
    let best = 0.05;
    GROOVES.forEach((g, i) => {
      if (Math.abs(r - g) < best) [groove, best] = [i, Math.abs(r - g)];
    });
    if (groove < 0) return;
    /* Undo the record's turn to find the step under the tap */
    const local = Math.atan2(-hitPoint.z, hitPoint.x) + bar;
    const step = ((Math.round(((local - Math.PI / 2) / TAU) * 16) % 16) + 16) % 16;
    if (synth.toggleBass(step, groove)) void synth.pluckBass(groove);
  }

  /* The record is ready: the flat drawing may hand over to it */
  onMounted(() => {
    scene.ready = true;
    window.addEventListener('pointerdown', onDown);
  });

  onBeforeUnmount(() => {
    scene.ready = false;
    window.removeEventListener('pointerdown', onDown);
    material.dispose();
    markMaterials.forEach((m) => m.dispose());
  });
</script>

<template>
  <TresAmbientLight :intensity="0.35" />
  <TresDirectionalLight :position="[2.5, 4, 2]" :intensity="1.6" />
  <TresPointLight :position="[-1.2, 0.5, 0.8]" :intensity="1.2" color="#6b99ff" :distance="3" />

  <!-- Platter and plinth -->
  <TresMesh :position="[0, -0.05, 0]">
    <TresCylinderGeometry :args="[1.06, 1.06, 0.06, 96]" />
    <TresMeshStandardMaterial color="#1b1b1d" :metalness="0.6" :roughness="0.35" />
  </TresMesh>
  <TresMesh :position="[0.3, -0.16, 0]">
    <TresBoxGeometry :args="[3.1, 0.16, 2.5]" />
    <TresMeshStandardMaterial color="#0f0e0d" :roughness="0.9" />
  </TresMesh>

  <TresGroup ref="record">
    <TresMesh :rotation="[-Math.PI / 2, 0, 0]" :material="material">
      <TresRingGeometry :args="[0.3, 1, 256, 1]" />
    </TresMesh>
    <TresMesh :rotation="[-Math.PI / 2, 0, 0]" :position="[0, 0.001, 0]">
      <TresCircleGeometry :args="[0.3, 96]" />
      <TresMeshStandardMaterial color="#1450aa" :roughness="0.55" />
    </TresMesh>
    <TresMesh :position="[0, 0.03, 0]">
      <TresCylinderGeometry :args="[0.018, 0.018, 0.06, 24]" />
      <TresMeshStandardMaterial color="#c9c3b4" :metalness="0.9" :roughness="0.2" />
    </TresMesh>
    <TresGroup ref="marks">
      <TresMesh v-for="i in 16" :key="i" :visible="false" :material="markMaterials[i - 1]">
        <TresSphereGeometry :args="[0.026, 16, 12]" />
      </TresMesh>
    </TresGroup>
  </TresGroup>

  <!-- The pickup line at the top, where bass notes sound; it does not turn -->
  <TresMesh :position="[0, 0.014, -0.66]">
    <TresBoxGeometry :args="[0.006, 0.002, 0.68]" />
    <TresMeshBasicMaterial color="#6b99ff" :transparent="true" :opacity="0.6" :tone-mapped="false" />
  </TresMesh>

  <!-- Tonearm: pivot, arm and headshell -->
  <TresGroup ref="arm" :position="[1.35, 0.06, -0.85]">
    <TresMesh>
      <TresCylinderGeometry :args="[0.07, 0.09, 0.12, 32]" />
      <TresMeshStandardMaterial color="#9a9486" :metalness="0.9" :roughness="0.25" />
    </TresMesh>
    <TresMesh :position="[-0.55, 0.05, 0.55]" :rotation="[0, Math.PI / 4, Math.PI / 2]">
      <TresCylinderGeometry :args="[0.012, 0.012, 1.55, 16]" />
      <TresMeshStandardMaterial color="#c9c3b4" :metalness="0.95" :roughness="0.15" />
    </TresMesh>
    <TresMesh :position="[-1.1, 0.04, 1.1]" :rotation="[0, Math.PI / 4, 0]">
      <TresBoxGeometry :args="[0.16, 0.03, 0.08]" />
      <TresMeshStandardMaterial color="#2a2a2c" :metalness="0.5" :roughness="0.4" />
    </TresMesh>
  </TresGroup>
</template>
