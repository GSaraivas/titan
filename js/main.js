import { config, currency } from './config.js';
import { initScroll, scrollToSection } from './scroll.js';
import { initAnimations } from './animations.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const icons = () => window.lucide?.createIcons({ attrs: { 'aria-hidden': 'true' } });
// Treat configured commercial copy as text, even when markup is used for layout.
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function renderConfig() {
  const [brandName, ...tagline] = config.name.split(' ');
  $$('.brand>span').forEach(el => { el.firstChild.textContent = brandName; $('small', el).textContent = tagline.join(' '); });
  $$('[data-gym-name]').forEach(el => el.textContent = config.name);
  $('.header .brand').setAttribute('aria-label', `${config.name}, início`);
  document.title = `${config.name} — Treine além do limite`;
  $('#year').textContent = new Date().getFullYear();
  $('#contact-address').textContent = config.address;
  $$('[data-hours]').forEach(el => el.textContent = config.hours.join(' · '));
  $('#plan-grid').innerHTML = config.plans.map((plan, i) => {
    const [integer, decimal] = plan.price.toFixed(2).split('.');
    return `<article class="plan ${plan.recommended ? 'recommended' : ''}">${plan.recommended ? '<span class="recommend-label">ESCOLHA RECOMENDADA / DEMO</span>' : ''}<span class="plan-tag">0${i + 1} / YOUR NEXT LEVEL</span><h3>${escapeHTML(plan.name)}</h3><p class="plan-tagline">${escapeHTML(plan.tagline)}</p><div class="plan-price"><small>R$</small><strong>${integer}<span>,${decimal}</span></strong><span>/mês</span></div><p class="plan-detail">VALOR ILUSTRATIVO · PLANO MENSAL</p><ul>${plan.benefits.map(item => `<li>${icon('check')}${escapeHTML(item)}</li>`).join('')}</ul><button class="button" data-whatsapp="plano" data-plan="${escapeHTML(plan.id)}">Quero ser ${escapeHTML(plan.name.replace('TITAN ', ''))} ${icon('arrow-up-right')}</button></article>`;
  }).join('');
  const features = ['Musculação completa', 'Orientação no salão', 'Modalidades em grupo', 'App e reavaliação periódica', '2 sessões de personal/mês'];
  $('#comparison').innerHTML = `<table><caption>Benefícios e preços ilustrativos da TITAN</caption><thead><tr><th scope="col">Benefício</th>${config.plans.map(p => `<th scope="col">${escapeHTML(p.name)}<br>${currency(p.price)}/mês</th>`).join('')}</tr></thead><tbody>${features.map((name, i) => `<tr><th scope="row">${name}</th>${config.plans.map(p => `<td>${p.features[i] ? 'Incluído' : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  $('#socials').innerHTML = Object.entries(config.socials).map(([name, url]) => {
    let valid = false;
    try { valid = new URL(url).protocol === 'https:'; } catch { }
    return valid ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(name)} da Titan">${icon(name)}</a>` : `<button data-social="${escapeHTML(name)}" aria-label="${escapeHTML(name)}: perfil demonstrativo">${icon(name)}</button>`;
  }).join('');
}

function openDialog(dialog) {
  if (!dialog.open) dialog.showModal();
  document.documentElement.style.overflow = 'hidden';
  window.titanScroll?.stop();
}
function closeDialog(dialog) { dialog.close(); }
function initDialogs() {
  $$('dialog').forEach(dialog => {
    $('.dialog-close', dialog)?.addEventListener('click', () => closeDialog(dialog));
    dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeDialog(dialog); } });
    dialog.addEventListener('close', () => { document.documentElement.style.overflow = ''; window.titanScroll?.start(); });
  });
  $('#compare-open').addEventListener('click', () => openDialog($('#compare-dialog')));
  $('#privacy-open').addEventListener('click', () => openDialog($('#privacy-dialog')));
  $$('[data-gallery]').forEach(button => button.addEventListener('click', () => {
    const source = $('img', button); $('#gallery-image').src = source.currentSrc || source.src; $('#gallery-image').alt = source.alt; $('#gallery-caption').textContent = button.dataset.gallery; openDialog($('#gallery-dialog'));
  }));
}

function initContact() {
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-whatsapp],[data-social]'); if (!button) return;
    const plan = config.plans.find(p => p.id === button.dataset.plan);
    let message = (config.messages[button.dataset.whatsapp] || config.messages.matricula)
      .replaceAll('{academia}', config.name).replaceAll('{plano}', plan?.name || '').replaceAll('{valor}', plan ? currency(plan.price) : '');
    if (button.dataset.social) {
      message = `Quero conhecer o perfil da ${config.name} no ${button.dataset.social}.`;
      $('#contact-status').textContent = 'Este perfil ainda não foi configurado. As redes sociais fazem parte da demonstração.';
    } else {
      // Empty or malformed numbers never generate a real WhatsApp destination.
      const phone = String(config.whatsapp).trim();
      if (/^[1-9]\d{9,14}$/.test(phone)) {
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer'); return;
      }
      $('#contact-status').textContent = 'Este site é um projeto demonstrativo. O WhatsApp da academia ainda não foi configurado.';
    }
    $('#message-preview').value = message; $('#copy-status').textContent = ''; $('#copy-message').firstChild.textContent = 'Copiar mensagem '; openDialog($('#contact-dialog'));
  });
  $('#copy-message').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#message-preview').value); $('#copy-status').textContent = 'Mensagem copiada.'; }
    catch { $('#message-preview').focus(); $('#message-preview').select(); $('#copy-status').textContent = 'Selecione e copie a mensagem com Ctrl+C ou o menu do dispositivo.'; }
  });
}

function initNavigation() {
  const toggle = $('.menu-toggle'), nav = $('#navigation');
  const setOpen = open => { toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); nav.classList.toggle('open', open); document.body.classList.toggle('menu-open', open); if (open) { window.titanScroll?.stop(); requestAnimationFrame(() => $('a', nav).focus()); } else { window.titanScroll?.start(); } };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach(link => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', event => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    if (event.key === 'Escape') { setOpen(false); toggle.focus(); }
    if (event.key === 'Tab') {
      const focusable = [$('.brand'), ...$$('a', nav), $('.header-cta'), toggle];
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { last.focus(); event.preventDefault(); }
      else if (!event.shiftKey && document.activeElement === last) { first.focus(); event.preventDefault(); }
    }
  });
  matchMedia('(min-width: 1200px)').addEventListener('change', event => { if (event.matches) setOpen(false); });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) { $$('a', nav).forEach(link => { const active = link.hash === `#${entry.target.id}`; link.classList.toggle('active', active); if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); }); } });
  }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
  $$('main section[id]').forEach(section => observer.observe(section));
}

function initTestimonials() {
  let index = 0;
  const render = () => {
    const t = config.testimonials[index], content = $('#testimonial-content');
    content.innerHTML = `<blockquote class="testimonial-quote">${escapeHTML(t.quote)}</blockquote><div class="testimonial-person"><span class="avatar">${escapeHTML(t.initials)}</span><div><strong>${escapeHTML(t.name)}</strong><small>${escapeHTML(t.detail)}</small></div></div>`;
    content.classList.remove('testimonial-content-enter'); void content.offsetWidth; content.classList.add('testimonial-content-enter');
    $('#testimonial-page').textContent = `${String(index + 1).padStart(2, '0')} / ${String(config.testimonials.length).padStart(2, '0')}`;
  };
  const step = dir => { index = (index + dir + config.testimonials.length) % config.testimonials.length; render(); };
  $('#testimonial-prev').addEventListener('click', () => step(-1)); $('#testimonial-next').addEventListener('click', () => step(1));
  $('.testimonial-carousel').addEventListener('keydown', event => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) { event.preventDefault(); if (event.key === 'Home') { index = 0; render(); } else if (event.key === 'End') { index = config.testimonials.length - 1; render(); } else step(event.key === 'ArrowLeft' ? -1 : 1); } });
  render();
}

async function preload() {
  const hero = $('#hero-image');
  const imageReady = hero.complete ? Promise.resolve() : new Promise(resolve => { hero.addEventListener('load', resolve, { once: true }); hero.addEventListener('error', resolve, { once: true }); });
  const jobs = [imageReady, document.fonts?.ready || Promise.resolve()];
  let completed = 0;
  const finish = () => { completed++; const progress = Math.round(completed / jobs.length * 100); $('#load-count').textContent = `${progress}%`; $('#load-fill').style.width = `${progress}%`; };
  // Resource readiness only: no fake counter, minimum delay or ornamental waiting.
  await Promise.allSettled(jobs.map(p => Promise.resolve(p).finally(finish)));
  $('#preloader').classList.add('loaded');
  $('#preloader').addEventListener('transitionend', () => $('#preloader').remove(), { once: true });
  if (reducedMotion) $('#preloader').remove();
}

function initImageFallbacks() {
  $$('img:not([src$=".svg"])').forEach(img => {
    img.addEventListener('error', () => {
      if (img.dataset.fallback) return; img.dataset.fallback = 'true'; img.src = 'assets/images/atmosphere.svg'; img.classList.add('image-fallback');
    }, { once: true });
    if (img.complete && !img.naturalWidth) img.dispatchEvent(new Event('error'));
  });
}

renderConfig(); initNavigation(); initDialogs(); initContact(); initTestimonials(); initImageFallbacks();
// Deferred UMD libraries are optional enhancements; native navigation remains functional.
const essentialReady = preload();
async function boot() {
  await essentialReady; icons(); initScroll({ reducedMotion }); initAnimations({ reducedMotion });
  if (!reducedMotion) { import('./scene3d.js').then(m => m.initScenes(config)).catch(() => { }); }
  requestAnimationFrame(() => {
    window.ScrollTrigger?.refresh();
    if (location.hash) scrollToSection(location.hash, true);
  });
}
if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot, { once: true });
