# Nodelinjer · Vue

Vue-versionen af [Nodelinjer](https://github.com/allanasp/nodelinjer): fem nodelinjer, der er en musik-sequencer og bliver til en vinylplade, når man scroller. Samme side som React-versionen, bygget med Nuxt og TresJS.

- **WebGL**: én fragment shader uden bibliotek (`app/utils/shader.ts`). Motoren bag den flade tegning er ren TypeScript (`app/utils/stage.ts`).
- **TresJS**: pladen i 3D, der tager over fra den flade tegning og vipper ud i rummet (`app/components/RecordScene.vue`).
- **Web Audio**: en synth med tre sequencere, der deler én løkke på 16 trin (`app/utils/synth.ts`).
- **GSAP ScrollTrigger**: scrollet styrer overgangen og vipningen.
- **Nuxt 4**: siden genereres statisk.

Shaderne og synthen er de samme filer som i React-versionen. Kun komponenterne er skrevet om til Vue.

Vil du bygge din egen version, ligger prompten i [BYG-DEN-SELV.md](BYG-DEN-SELV.md). Koden er MIT-licenseret.

```bash
npm install
npm run dev
```
