import templateCompilerOptions from '@tresjs/core/template-compiler-options';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: ['@fontsource/alata/400.css', '@fontsource/staatliches/400.css', '~/assets/main.css'],
  /* TresJS elements like <TresMesh> are rendered by its own renderer, not as Vue components */
  vue: { compilerOptions: templateCompilerOptions.template.compilerOptions },
  app: {
    head: {
      htmlAttrs: { lang: 'da' },
      title: 'Nodelinjer · Vue · Allan Asp',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Fem nodelinjer, der er en musik-sequencer og bliver til en vinylplade, når man scroller. Vue-versionen med Nuxt, TresJS, WebGL, GSAP og Web Audio.'
        },
        { name: 'theme-color', content: '#0a0a09' }
      ]
    }
  }
});
