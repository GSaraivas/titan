import { getBarbellState } from './barbell-state.js';

export function initAnimations({ reducedMotion }) {
  const gsap = window.gsap, ST = window.ScrollTrigger;
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4;
  const revealElements = document.querySelectorAll('.reveal');
  if (gsap && ST && !reducedMotion) {
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hero .eyebrow', { y: 15, opacity: 0, duration: .6 })
      .from('.hero h1>span', { yPercent: 80, opacity: 0, stagger: .12, duration: 1, clipPath: 'inset(0 0 100% 0)' }, '-.35')
      .from('.hero-description,.hero-actions,.hero-proof', { y: 25, opacity: 0, stagger: .12, duration: .8 }, '-.6');
    revealElements.forEach(element => gsap.from(element, { y: 45, opacity: 0, duration: .85, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 90%', once: true } }));
    document.querySelectorAll('.image-frame,.gallery-item').forEach(frame => {
      const glass = document.createElement('span'); glass.className = 'glass-reveal'; glass.setAttribute('aria-hidden', 'true'); frame.append(glass);
      gsap.to(glass, { yPercent: -105, duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: frame, start: 'top 92%', once: true } });
    });
    gsap.matchMedia().add('(min-width:960px)', () => {
      const track = document.querySelector('.modality-track');
      const distance = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, { x: () => -distance(), ease: 'none', scrollTrigger: { id: 'modalities-scroll', trigger: '.modalities', start: 'top 80px', end: () => `+=${distance()}`, scrub: 1, pin: true, invalidateOnRefresh: true, anticipatePin: 1 } });
      document.querySelectorAll('.parallax-image').forEach(img => gsap.fromTo(img, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } }));
      const controller = new AbortController(), cards = [...track.querySelectorAll('a')];
      cards.forEach((card, index) => card.addEventListener('focus', () => {
        if (!card.matches(':focus-visible')) return;
        const trigger = ST.getById('modalities-scroll'); if (!trigger) return;
        const position = trigger.start + (trigger.end - trigger.start) * index / (cards.length - 1);
        if (window.titanScroll) window.titanScroll.scrollTo(position, { immediate: true }); else window.scrollTo({ top: position, behavior: 'instant' });
      }, { signal: controller.signal }));
      return () => controller.abort();
    });
  }
  if (!gsap || !ST || reducedMotion) document.querySelector('.modality-viewport').classList.add('native-scroller');
  const counters = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return; const el = entry.target, target = Number(el.dataset.count);
    if (gsap && !reducedMotion) { const value = { number: 0 }; gsap.to(value, { number: target, duration: 1.6, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(value.number).toLocaleString('pt-BR') }); }
    else el.textContent = target.toLocaleString('pt-BR'); counters.unobserve(el);
  }), { threshold: .6 });
  document.querySelectorAll('[data-count]').forEach(el => counters.observe(el));
  const words = ['O INÍCIO.', 'DISCIPLINA.', 'FORÇA.', 'RESISTÊNCIA.', 'EVOLUÇÃO.'];
  const captions = ['Barra livre, sem anilhas.<br>Prepare-se para o primeiro movimento.', 'A motivação te faz começar.<br>A disciplina te faz continuar.', 'A força é construída.<br>Um movimento de cada vez.', 'Vá no seu ritmo.<br>Continue encontrando novos caminhos.', 'Não existe uma linha de chegada.<br>Existe a sua próxima versão.'];
  let current = -1;
  const updateStory = progress => {
    const state = getBarbellState(progress);
    const index = state.completedPairs;
    if (index !== current) { current = index; document.querySelector('#story-title').textContent = words[index]; document.querySelector('.story-outline').textContent = words[index]; document.querySelector('#story-caption').innerHTML = captions[index]; document.querySelector('#story-index').textContent = `0${index + 1} / 05`; document.querySelectorAll('.story-steps span').forEach((el, i) => el.classList.toggle('current', i === index)); if (gsap && !reducedMotion) gsap.fromTo('#story-title', { opacity: .1, y: 25 }, { opacity: 1, y: 0, duration: .35, overwrite: true }); }
    window.titanStoryProgress = progress;
    document.querySelector('#story-weight-value').textContent = state.weight;
    document.querySelector('#story-total-weight').textContent = state.totalWeight;
    document.querySelector('.story-load-progress>span').style.transform = `scaleX(${state.progress})`;
    document.querySelector('#story-load-meter').setAttribute('aria-valuenow', String(state.weight));
    document.querySelector('#story-load-meter').setAttribute('aria-valuetext', `${state.weight} quilogramas em anilhas; barra de ${state.barWeight} quilogramas; total ${state.totalWeight} quilogramas, carga ilustrativa`);
  };
  if (gsap && ST && !reducedMotion) {
    const narrative = { progress: 0 };
    gsap.matchMedia().add({ tall: '(min-height:600px)', short: '(max-height:599px)' }, context => {
      const pinned = context.conditions.tall;
      gsap.timeline({ scrollTrigger: { id: 'titan-story', trigger: '.story', start: pinned ? 'top top' : 'top 75%', end: pinned ? () => `+=${innerHeight * (innerWidth > 639 ? 3 : 2.2)}` : 'bottom 25%', pin: pinned ? '.story-stage' : false, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } })
        .to(narrative, { progress: 1, duration: 1, ease: 'none', onUpdate: () => updateStory(narrative.progress) });
    });
  }
  else if (!reducedMotion) { addEventListener('scroll', () => { const r = document.querySelector('.story').getBoundingClientRect(); updateStory(Math.max(0, Math.min(1, (innerHeight - r.top) / (r.height + innerHeight)))); }, { passive: true }); }
  updateStory(reducedMotion ? 1 : 0);
  if (reducedMotion || lowPower || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const cursor = document.querySelector('.cursor');
  document.addEventListener('pointermove', event => { cursor.style.opacity = '1'; cursor.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0) translate(-50%,-50%)`; }, { passive: true });
  document.addEventListener('pointerover', event => cursor.classList.toggle('hover', !!event.target.closest('a,button,summary')));
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) cursor.style.opacity = '0'; });
  document.querySelectorAll('.magnetic').forEach(button => { button.addEventListener('pointermove', event => { const r = button.getBoundingClientRect(); button.style.transform = `translate(${(event.clientX - r.left - r.width / 2) * .1}px,${(event.clientY - r.top - r.height / 2) * .15}px)`; }); button.addEventListener('pointerleave', () => button.style.transform = ''); });
  document.querySelectorAll('.tilt').forEach(card => { card.addEventListener('pointermove', event => { const r = card.getBoundingClientRect(); card.style.transform = `perspective(1000px) rotateX(${-(event.clientY - r.top - r.height / 2) / 100}deg) rotateY(${(event.clientX - r.left - r.width / 2) / 100}deg)`; }); card.addEventListener('pointerleave', () => card.style.transform = ''); });
}
