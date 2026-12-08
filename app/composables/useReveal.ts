import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Text blocks marked data-reveal rise into place once as they enter, a few
 * at a time. With reduced motion they are simply there.
 */
export function useReveal() {
  let triggers: ScrollTrigger[] = [];
  let items: HTMLElement[] = [];

  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    items = gsap.utils.toArray<HTMLElement>('[data-reveal]');
    gsap.set(items, { opacity: 0, y: 24 });
    triggers = ScrollTrigger.batch(items, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.08 })
    });
  });

  onBeforeUnmount(() => {
    triggers.forEach((t) => t.kill());
    gsap.set(items, { clearProps: 'opacity,transform' });
  });
}
