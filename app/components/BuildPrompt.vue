<script setup lang="ts">
  import { BUILD_PROMPT } from '~/utils/buildPrompt';

  /* The prompt to build this page yourself, with a button that copies it */
  const status = ref('');
  const pre = ref<HTMLPreElement | null>(null);

  /* The clipboard API first; where it is blocked, select the text and copy it the old way */
  async function copy() {
    try {
      await navigator.clipboard.writeText(BUILD_PROMPT);
      status.value = 'Prompten er kopieret.';
      return;
    } catch {
      /* Falls through to the selection below */
    }
    const el = pre.value;
    const selection = window.getSelection();
    if (el && selection) {
      const range = document.createRange();
      range.selectNodeContents(el);
      selection.removeAllRanges();
      selection.addRange(range);
      const ok = document.execCommand('copy');
      status.value = ok
        ? 'Prompten er kopieret.'
        : 'Teksten er markeret. Kopiér den med Cmd+C eller Ctrl+C.';
    }
  }
</script>

<template>
  <section class="build" aria-labelledby="build-title" data-no-pluck>
    <div class="build__head">
      <div>
        <h2 id="build-title" class="build__heading" data-reveal>Byg den selv</h2>
        <p class="build__intro" data-reveal>
          Giv denne prompt til en AI-kodeagent, og byg din egen version. Hvad siden er lavet af,
          står på <a href="https://github.com/allanasp/nodelinjer-vue">GitHub</a>.
        </p>
      </div>
      <div class="build__actions">
        <button type="button" class="build__copy" @click="copy">Kopiér prompten</button>
        <p class="build__status" role="status">{{ status }}</p>
      </div>
    </div>

    <pre ref="pre" class="build__prompt" tabindex="0" aria-label="Prompten">{{ BUILD_PROMPT }}</pre>

    <p class="build__by">
      Lavet af <a href="https://www.allanasp.dk">Allan Asp</a>, frontendudvikler i København.
    </p>
  </section>
</template>

<style scoped>
  /* A dark sheet over the record, like the drum machine */
  .build {
    position: relative;
    z-index: 1;
    display: grid;
    gap: 24px;
    margin: 96px 0 160px;
    padding: 32px;
    max-width: 880px;
    border: 1px solid rgb(242 237 224 / 0.12);
    border-radius: 16px;
    background: rgb(10 10 9 / 0.9);
    backdrop-filter: blur(8px);
  }

  .build__head {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: 16px 32px;
  }

  .build__heading {
    font-family: var(--font-display);
    font-size: clamp(40px, 6vw, 72px);
    line-height: 1;
  }

  .build__intro {
    margin: 12px 0 0;
    max-width: 48ch;
    color: var(--ink-2);
  }

  .build__actions {
    display: grid;
    justify-items: start;
    gap: 8px;
  }

  .build__copy {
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

  .build__copy:hover {
    background: transparent;
    color: var(--ink);
  }

  .build__copy:focus-visible,
  .build__prompt:focus-visible {
    outline: 2px solid var(--note);
    outline-offset: 3px;
  }

  .build__status {
    min-height: 1.4em;
    margin: 0;
    color: var(--note);
    font-size: 14px;
  }

  /* The prompt scrolls inside its own box, so the page stays short */
  .build__prompt {
    max-height: 60svh;
    overflow: auto;
    margin: 0;
    padding: 24px;
    border: 1px solid rgb(242 237 224 / 0.12);
    border-radius: 10px;
    background: rgb(242 237 224 / 0.03);
    color: var(--ink-2);
    font-family: ui-monospace, 'SF Mono', Menlo, monospace;
    font-size: 14px;
    line-height: 1.6;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .build__by {
    margin: 0;
    color: var(--ink-3);
  }

  @media (max-width: 700px) {
    .build {
      margin-bottom: 120px;
      padding: 20px 20px 72px;
    }

    .build__prompt {
      padding: 16px;
      font-size: 13px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .build__copy {
      transition: none;
    }
  }
</style>
