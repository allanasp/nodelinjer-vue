/**
 * The prompt that lets someone else build the Vue version of Nodelinjer
 * with an AI coding agent. It is shown on the page with a copy button and kept in the repo as
 * BYG-DEN-SELV.md, so the two never drift apart.
 */
export const BUILD_PROMPT = `Byg en enkeltsidet webside, der hedder "Nodelinjer": fem nodelinjer, der er en musik-sequencer og bliver til en vinylplade, når man scroller.

Stak
- Nuxt, Vue 3 og TypeScript. Siden er statisk.
- WebGL 1 med en fragment shader uden bibliotek til den flade tegning.
- TresJS og Three.js til 3D-pladen.
- GSAP ScrollTrigger til alt, der følger scrollet.
- Web Audio API til al lyd. Ingen lydfiler.
- Scoped CSS i Vue-komponenterne. Ingen CSS-framework.

Udtryk
- Mørk baggrund (#0a0a09), papirhvide linjer (#f2ede0) og én blå accent (#6b99ff). Pladens label er mørkere blå (#1450aa).
- En smal display-skrift til overskrifter og en rolig brødskrift.
- Teksten står til venstre. Tegningen ligger i et fast lag bag teksten.

1. Nodelinjerne (fuldskærms fragment shader)
- Fem vandrette linjer i nederste del af skærmen, under introteksten.
- Hver pixel måler afstanden til hver linje og tegner en skarp kerne plus en blød glød.
- Hver linje har sit eget frekvensbånd fra lyden, med bassen nederst. Båndet bestemmer, hvor meget linjen bølger og gløder.
- Send båndene som en uniform med fem tal.

2. Melodi-sequencer på nodelinjerne
- Linjerne er delt i 16 trin fra venstre mod højre, og hver linje er én tone i en pentatonisk skala.
- Et tryk på en linje sætter en tone på det trin, og et tryk mere fjerner den. Tonen lyder med det samme.
- Tonerne tegnes som hvide prikker i shaderen. En blå spillestreg glider hen over i takt, og den tone, den rammer, lyser blå.
- Tasterne 1 til 5 spiller linjerne for dem uden mus.

3. Fra node til rille (overgang med scroll)
- Når en bestemt sektion scroller ind, blander shaderen de fem linjer over i fem koncentriske riller rundt om en blå label. Det er den samme afstandsmåling, bare i polære koordinater.
- På brede skærme ligger pladen til højre for teksten. På smalle skærme er den mindre og ligger under teksten.

4. Én plade i 3D (TresJS)
- Når overgangen er næsten færdig, tager en 3D-plade over præcis samme sted og i samme størrelse, set lige ovenfra, og den flade tegning toner ud. Der må aldrig være to plader på skærmen.
- 3D-pladen har vinyl med en rilleshader, der bruger de samme fem bånd, en blå label, en tallerken, en sokkel og en pickuparm, der lægger sig på, når musikken spiller.
- Når man scroller videre, vipper kameraet fra lige ovenfra ud i rummet. På smalle skærme trækker kameraet sig længere tilbage.

5. Bas-sequencer på pladen
- De fem riller er fem bastoner, og pladen er delt i 16 trin rundt.
- Pladen drejer med uret, én omgang pr. takt og i takt med musikken.
- En bastone spiller, når dens mærke passerer en fast blå pickup-streg øverst, og mærket lyser op imens.
- Et tryk på en rille sætter eller fjerner en bastone. Find rillen og trinnet ved at kaste en stråle fra kameraet ned på pladens plan og trække pladens rotation fra.

6. Trommemaskine
- Fire trommer: stortromme, lilletromme, hihat og klap, alle lavet af oscillatorer og hvid støj.
- 16 trin i et gitter. Den kolonne, der spiller, lyser op.
- Tempo fra 70 til 150 BPM, en knap til melodi og bas, "Ryd" og "Start forfra".
- Gitteret er ét tabstop, og piletasterne flytter rundt mellem felterne. Hvert felt er en knap med aria-pressed og en label som "Klap, trin 3".

7. Lyd
- Én synth-klasse ejer AudioContext, en analysator og en planlægger med lookahead. Melodi, bas og trommer deler én løkke på 16 trin.
- Analysatoren deler lyden i fem bånd med en kurve, så stille bånd forbliver rolige og høje bånd ikke oversvømmer billedet.
- Synthen kan fortælle, hvor i takten den er, som et trin med brøkdel, så pladen og spillestregen kan følge musikken præcist.
- Lyden starter kun ved et klik eller tryk. Den stopper, når fanen skjules.

8. Tilgængelighed og ydelse
- Med reduceret bevægelse følger linjerne stadig musikken, men intet driver af sig selv. Pladen drejer kun, mens musikken spiller, fordi den er en del af sequenceren.
- Tryk på knapper, links og paneler må aldrig spille toner.
- Begræns devicePixelRatio til 2, og 1,5 på mobil. Three.js og TresJS indlæses først, når pladen er tæt på, og aldrig på serveren.
- Hvis WebGL mangler, skriv det i en kort besked. Lyden skal stadig virke.
- Ingen vandret scroll ved 375 px bredde.

Sektioner i rækkefølge
1. Intro: titel, én sætning, en Spil-knap og en kort note om, at man trykker på linjerne.
2. "Nodelinjerne er melodien" med en kort forklaring.
3. Trommemaskinen i et mørkt panel.
4. "Fra node til rille", der forklarer bassen og pladen.
5. Plads til at scrolle, mens pladen vipper.
6. "Byg den selv" med denne prompt og en knap til at kopiere den.

Gør det trin for trin, og se hvert trin i en browser på både desktop og mobil, før du går videre til det næste.`;
