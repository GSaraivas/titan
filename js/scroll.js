export function scrollToSection(hash, immediate = false) {
  let target;
  try { target = document.getElementById(decodeURIComponent(hash.replace(/^#/, ''))); } catch { }
  if (!target) return;
  const pinnedIds = { modalidades: 'modalities-scroll', experiencia: 'titan-story' };
  const trigger = window.ScrollTrigger?.getById(pinnedIds[target.id]);
  const top = Math.max(0, trigger ? trigger.start : target.getBoundingClientRect().top + scrollY - 85);
  if (window.titanScroll) window.titanScroll.scrollTo(top, { immediate });
  else window.scrollTo({ top, behavior: immediate || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
}

export function initScroll({ reducedMotion }) {
  const gsap = window.gsap, ST = window.ScrollTrigger;
  if (gsap && ST) gsap.registerPlugin(ST);
  const coarse = matchMedia('(pointer:coarse)').matches;
  if (window.Lenis && !reducedMotion && !coarse) {
    const lenis = new window.Lenis({ duration: 1.05, smoothWheel: true, anchors: false, autoRaf: false });
    window.titanScroll = lenis;
    if (gsap && ST) { lenis.on('scroll', ST.update); gsap.ticker.add(time => lenis.raf(time * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = time => { lenis.raf(time); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  const header = document.querySelector('#header'), progress = document.querySelector('.reading-progress'); let scheduled = false;
  const update = () => { const scroll = window.scrollY, max = document.documentElement.scrollHeight - innerHeight; header.classList.toggle('scrolled', scroll > 40); progress.style.transform = `scaleX(${max > 0 ? scroll / max : 0})`; scheduled = false; };
  addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }, { passive: true }); addEventListener('resize', update); update();
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]'); if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); const hash = link.getAttribute('href'); if (location.hash !== hash) history.pushState(null, '', hash); scrollToSection(hash);
    if (link.classList.contains('skip-link')) { const main = document.querySelector('main'); main.tabIndex = -1; main.focus({ preventScroll: true }); }
  });
  addEventListener('popstate', () => scrollToSection(location.hash || '#inicio', true));
  addEventListener('hashchange', () => scrollToSection(location.hash || '#inicio', true));
}
