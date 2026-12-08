<script setup lang="ts">
  import { DRUMS, defaultPattern } from '~/utils/synth';
  import type { Drum, Pattern } from '~/utils/synth';

  /**
   * A 16-step drum machine for the same synth. Each pad switches a drum on or
   * off on one step; the column that is playing lights up. The grid is one tab
   * stop, and the arrow keys move between pads, like in a spreadsheet.
   */
  const NAMES: Record<Drum, string> = {
    kick: 'Stortromme',
    snare: 'Lilletromme',
    hat: 'Hihat',
    clap: 'Klap'
  };

  const { synth, playing, toggle } = usePlayer();
  const pattern = ref<Pattern>(synth.pattern);
  const step = ref(-1);
  const bpm = ref(synth.bpm);
  const tonal = ref(synth.tonal);
  const focus = ref({ row: 0, col: 0 });
  const pads = ref<HTMLButtonElement[]>([]);

  let off: (() => void) | null = null;
  onMounted(() => {
    off = synth.onStep((s) => {
      step.value = s;
    });
  });
  onBeforeUnmount(() => off?.());

  function replace(next: Pattern) {
    synth.setPattern(next);
    pattern.value = next;
  }

  function flip(drum: Drum, i: number) {
    replace({ ...pattern.value, [drum]: pattern.value[drum].map((on, s) => (s === i ? !on : on)) });
  }

  function clear() {
    replace(Object.fromEntries(DRUMS.map((d) => [d, Array(16).fill(false)])) as Pattern);
  }

  function setBpm(e: Event) {
    const v = Number((e.target as HTMLInputElement).value);
    synth.setBpm(v);
    bpm.value = v;
  }

  function setTonal(e: Event) {
    const on = (e.target as HTMLInputElement).checked;
    synth.setTonal(on);
    tonal.value = on;
  }

  const MOVES: Record<string, [number, number]> = {
    ArrowRight: [0, 1],
    ArrowLeft: [0, -1],
    ArrowDown: [1, 0],
    ArrowUp: [-1, 0]
  };

  function onKey(e: KeyboardEvent, row: number, col: number) {
    const m = MOVES[e.key];
    if (!m) return;
    e.preventDefault();
    const r = (row + m[0] + DRUMS.length) % DRUMS.length;
    const c = (col + m[1] + 16) % 16;
    focus.value = { row: r, col: c };
    pads.value[r * 16 + c]?.focus();
  }

  function setPad(el: Element | null, index: number) {
    if (el) pads.value[index] = el as HTMLButtonElement;
  }
</script>

<template>
  <section class="machine" aria-labelledby="drums-title" data-no-pluck>
    <div class="machine__head">
      <div>
        <h2 id="drums-title" class="machine__heading">Trommemaskinen</h2>
        <p class="machine__intro">
          Tænd og sluk trommerne trin for trin. Linjerne nederst slår med stortrommen, de øverste med
          hihatten.
        </p>
      </div>
      <button type="button" class="machine__play" :aria-pressed="playing" @click="toggle">
        {{ playing ? 'Stop' : 'Start' }}
      </button>
    </div>

    <div class="grid" role="grid" aria-label="Trommemønster, 16 trin">
      <div v-for="(drum, row) in DRUMS" :key="drum" class="grid__row" role="row">
        <span class="grid__name" role="rowheader">{{ NAMES[drum] }}</span>
        <span v-for="(on, col) in pattern[drum]" :key="col" role="gridcell" class="grid__cell">
          <button
            :ref="(el) => setPad(el as Element | null, row * 16 + col)"
            type="button"
            :class="['pad', { 'pad--beat': col % 4 === 0, 'pad--now': step === col }]"
            :aria-pressed="on"
            :aria-label="`${NAMES[drum]}, trin ${col + 1}`"
            :tabindex="focus.row === row && focus.col === col ? 0 : -1"
            @click="
              focus = { row, col };
              flip(drum, col);
            "
            @keydown="onKey($event, row, col)"
          />
        </span>
      </div>
    </div>

    <div class="controls">
      <label class="controls__tempo">
        <span>Tempo <span class="controls__bpm">{{ bpm }} BPM</span></span>
        <input type="range" min="70" max="150" :value="bpm" @input="setBpm" />
      </label>
      <label class="controls__check">
        <input type="checkbox" :checked="tonal" @change="setTonal" />
        <span>Melodi og bas</span>
      </label>
      <button type="button" class="controls__link" @click="clear">Ryd</button>
      <button type="button" class="controls__link" @click="replace(defaultPattern())">Start forfra</button>
    </div>
  </section>
</template>

<style scoped>
  /* A dark sheet over the lines, so the pads read clearly */
  .machine {
    position: relative;
    z-index: 1;
    display: grid;
    gap: 24px;
    margin: 0 0 20svh;
    padding: 32px;
    max-width: 880px;
    border: 1px solid rgb(242 237 224 / 0.12);
    border-radius: 16px;
    background: rgb(10 10 9 / 0.88);
    backdrop-filter: blur(8px);
  }

  .machine__head {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: 16px 24px;
  }

  .machine__heading {
    font-family: var(--font-display);
    font-size: clamp(36px, 5vw, 56px);
    line-height: 1;
  }

  .machine__intro {
    margin: 8px 0 0;
    max-width: 48ch;
    color: var(--ink-2);
    font-size: 16px;
  }

  .machine__play {
    min-height: 44px;
    padding: 0 24px;
    border: 1px solid var(--ink);
    border-radius: 999px;
    background: var(--ink);
    color: var(--bg);
    font: inherit;
    cursor: pointer;
    transition: background-color 150ms var(--ease), color 150ms var(--ease);
  }

  .machine__play:hover {
    background: transparent;
    color: var(--ink);
  }

  .machine__play:focus-visible,
  .pad:focus-visible,
  .controls__link:focus-visible {
    outline: 2px solid var(--note);
    outline-offset: 3px;
  }

  .grid {
    display: grid;
    gap: 8px;
  }

  .grid__row {
    display: grid;
    grid-template-columns: 104px repeat(16, minmax(0, 1fr));
    align-items: center;
    gap: 6px;
  }

  .grid__name {
    color: var(--ink-2);
    font-size: 15px;
  }

  .grid__cell {
    display: block;
  }

  .pad {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    padding: 0;
    border: 1px solid rgb(242 237 224 / 0.16);
    border-radius: 6px;
    background: rgb(242 237 224 / 0.04);
    cursor: pointer;
    transition: background-color 120ms var(--ease), border-color 120ms var(--ease);
  }

  /* Every fourth step is a beat, so the bar is easy to count */
  .pad--beat {
    border-color: rgb(242 237 224 / 0.3);
  }

  .pad[aria-pressed='true'] {
    background: var(--ink);
    border-color: var(--ink);
  }

  .pad--now {
    box-shadow: 0 0 0 2px var(--note);
  }

  .pad[aria-pressed='true'].pad--now {
    background: var(--note);
    border-color: var(--note);
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px 32px;
  }

  .controls__tempo {
    display: grid;
    gap: 4px;
    color: var(--ink-2);
    font-size: 15px;
  }

  .controls__bpm {
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }

  .controls__tempo input {
    width: 200px;
    accent-color: var(--note);
  }

  .controls__check {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--ink-2);
    font-size: 15px;
    cursor: pointer;
  }

  .controls__check input {
    width: 18px;
    height: 18px;
    accent-color: var(--note);
  }

  .controls__link {
    min-height: 32px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: 15px;
    text-decoration: underline;
    cursor: pointer;
  }

  .controls__link:hover {
    color: var(--ink);
  }

  /* On phones the 16 steps wrap into two rows of eight under the name */
  @media (max-width: 700px) {
    .machine {
      padding: 20px 20px 72px;
      margin-left: -4px;
      margin-right: -4px;
    }

    .grid__row {
      grid-template-columns: repeat(8, minmax(0, 1fr));
    }

    .grid__name {
      grid-column: 1 / -1;
      margin-top: 8px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .pad,
    .machine__play {
      transition: none;
    }
  }
</style>
