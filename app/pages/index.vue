<script setup lang="ts">
  useReveal();
</script>

<template>
  <div>
    <StageCanvas />
    <RecordLayer />
    <PlayButton small />

    <main class="main">
      <section class="intro" aria-labelledby="title">
        <p class="intro__kicker">
          Lab · Allan Asp · Vue-versionen.
          <a href="https://nodelinjer.vercel.app">Se React-versionen</a>
        </p>
        <h1 id="title" class="intro__title">Nodelinjer</h1>
        <p class="intro__lead">
          Skriv melodien på linjerne og bassen i pladen. Scroll, og linjerne bliver til en plade.
        </p>
        <div class="intro__actions">
          <PlayButton />
          <p class="intro__note">
            Tryk på en linje for at sætte en tone. Lyden laves i browseren, uden cookies.
          </p>
        </div>
      </section>

      <section id="linjer" class="panel" aria-labelledby="lines-title">
        <h2 id="lines-title" class="panel__heading" data-reveal>Nodelinjerne er melodien</h2>
        <p class="panel__text" data-reveal>
          Linjerne er delt i 16 trin fra venstre mod højre. Tryk på en linje for at sætte en tone på
          det trin, og tryk igen for at fjerne den. En blå streg viser, hvor musikken er, og den tone,
          den rammer, lyser op.
        </p>
      </section>

      <DrumMachine />

      <section id="rille" class="panel" aria-labelledby="groove-title">
        <h2 id="groove-title" class="panel__heading" data-reveal>Fra node til rille</h2>
        <p class="panel__text" data-reveal>
          De samme fem linjer bøjer sig rundt til en plade, og pladen er bassen. Den drejer én omgang
          pr. takt, og en bastone spiller, når den passerer den blå streg øverst. Tryk på en rille for
          at sætte en tone. Scroll videre, og pladen vipper ud i rummet.
        </p>
      </section>

      <TiltTrack />

      <BuildPrompt />
    </main>
  </div>
</template>

<style scoped>
  /* Text sits on the left over the lines; the picture carries the colour */
  .main {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 32px;
  }

  .intro {
    display: grid;
    align-content: start;
    padding-top: 10svh;
    gap: 24px;
    min-height: 100svh;
    max-width: 640px;
  }

  .intro__kicker {
    margin: 0;
    color: var(--ink-3);
  }

  .intro__title {
    font-family: var(--font-display);
    font-size: clamp(64px, 12vw, 160px);
    line-height: 0.9;
    letter-spacing: -0.01em;
  }

  .intro__lead {
    margin: 0;
    max-width: 30ch;
    font-size: clamp(20px, 2.4vw, 26px);
    line-height: 1.35;
    color: var(--ink-2);
  }

  .intro__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px 24px;
    margin-top: 8px;
  }

  .intro__note {
    margin: 0;
    color: var(--ink-3);
    font-size: 15px;
  }

  .panel {
    /* Keeps the text readable where it crosses the grooves on narrower screens */
    text-shadow: 0 1px 14px rgb(10 10 9 / 0.95);
    display: grid;
    align-content: start;
    padding-top: 14svh;
    gap: 16px;
    min-height: 100svh;
    max-width: 520px;
  }

  .panel__heading {
    font-family: var(--font-display);
    font-size: clamp(40px, 6vw, 72px);
    line-height: 1;
  }

  .panel__text {
    margin: 0;
    max-width: 44ch;
    color: var(--ink-2);
  }

  @media (max-width: 700px) {
    /* On phones the record sits behind the text, so the text gets a shadow */
    .main {
      text-shadow: 0 1px 12px rgb(10 10 9 / 0.9);
      padding: 0 16px;
    }

    .intro,
    .panel {
      padding: 12svh 0 64px;
    }
  }
</style>
