(() => {
  const $ = selector => document.querySelector(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover:hover) and (pointer:fine)');
  const steps = $('.hp-steps');
  const camera = $('.hp-camera') || $('.page-hero-image');
  const landscape = $('.hp-landscape');
  const type = $('.hp-type');
  const scene = $('.hp-site');
  const hero = $('.hp-refresh-hero') || $('.page-hero');
  const limit = n => Math.min(1,Math.max(0,n));

  if (steps) {
    const art = $('.hp-refresh-hero-art');
    const buttons = steps.querySelectorAll('button');
    const finish = () => {
      art.classList.remove('hp-opening');
      const entering = camera.querySelector('.hp-enter');
      if (!entering) return;
      camera.querySelector('.hp-current').classList.remove('hp-current');
      entering.classList.replace('hp-enter', 'hp-current');
    };
    if (reduced.matches || scrollY > 50 || !camera.getAnimations({subtree:true}).length) finish();
    camera.addEventListener('animationend', e => {
      if (e.animationName==='hp-wipe' && (e.target.matches('.hp-enter') || art.classList.contains('hp-opening'))) finish();
    });
    reduced.addEventListener('change', finish);
    buttons.forEach((button, index) => button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      finish();
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      steps.style.setProperty('--step',index*100+'%');
      camera.children[index].classList.add('hp-enter');
      if (reduced.matches) finish();
    }));
  }

  // Only animate when a section enters. Nothing waits hidden for JS, including CMS fallbacks.
  const cards = '.service-card,.project-card,.portfolio-card,.gallery-tile,.review-card';
  const reveal = [cards,'.section-heading','.intro-copy > *','.difference-copy > h2','.value-list > div',
    '.process-grid > div','.intro-image','.difference-visual','.quote-grid','.footer-cta-inner',
    '.story-photo','.wide-photo','.process-photo','.feature-image','.resource-grid > *','.mission-cards > *',
    '.capability-grid > *','.values-grid > *','.application-grid > *','.timeline > article',
    '.project-detail-cover','.project-detail-story','.building-type-grid > *','.portfolio-intro'].join(',');
  if ('IntersectionObserver' in window) {
    // The process diagrams use this class for their longer SVG traces.
    document.addEventListener('animationend', ({target}) => {
      if (target.matches('.hp-arrive') && !target.querySelector('.hp-build')) {
        target.classList.remove('hp-arrive');
      }
    });
    const observer = new IntersectionObserver(entries => {
      const counts = new Map();
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el=entry.target;
        observer.unobserve(el);
        if (reduced.matches || entry.boundingClientRect.bottom < 0) continue;
        const group=el.parentElement;
        const count=counts.get(group)||0;
        counts.set(group,count+1);
        const delay=group?.matches('.process-grid') ? 210 : 95;
        el.style.setProperty('--wait',Math.min(3,count)*delay+'ms');
        el.classList.add('hp-arrive');
      }
    },{rootMargin:'0px 0px -2% 0px'});
    const observe = node => {
      if (!(node instanceof Element)) return;
      if (node.matches(reveal)) observer.observe(node);
      node.querySelectorAll(reveal).forEach(el=>observer.observe(el));
    };
    observe(document.body);
    const cms = new MutationObserver(records=>{
      for (const record of records) record.addedNodes.forEach(observe);
    });
    document.querySelectorAll('#publicProjects,.project-grid,#galleryGrid,#reviewCards,#homeGallery,#projectDetail')
      .forEach(el=>cms.observe(el,{childList:true,subtree:true}));
  }

  const progress=document.createElement('div');
  progress.className='hp-progress';
  progress.setAttribute('aria-hidden','true');
  document.body.append(progress);
  // Measure on resize only. Scroll and pointer events share one frame.
  let frame = 0, scrollPending = true, sizePending = true;
  let extent, vh, heroTop, heroHeight, sceneTop, sceneHeight;
  let target, point, bounds;

  function measure() {
    vh = innerHeight;
    extent = Math.max(1, document.documentElement.scrollHeight - vh);
    if (hero) {
      heroTop = hero.getBoundingClientRect().top + scrollY;
      heroHeight = hero.offsetHeight;
    }
    if (scene) {
      sceneTop = scene.getBoundingClientRect().top + scrollY;
      sceneHeight = scene.offsetHeight;
    }
  }

  function scrollEffects() {
    progress.style.transform = `scaleX(${limit(scrollY / extent)})`;
    if (camera && hero && scrollY <= heroTop + heroHeight + vh) {
      const zoom = limit((scrollY - heroTop) / heroHeight);
      camera.style.transform = `translate3d(0,${6 * zoom}%,0) scale(${1 + .135 * zoom})`;
    }
    if (!scene) return;
    const travel = limit((scrollY + vh - sceneTop) / (vh + sceneHeight));
    const entry = 1 - limit((travel - .05) / .42);
    const exit = limit((travel - .55) * 2.3);
    type.style.transform = `translateX(${82 * entry ** 2}%)`;
    landscape.style.transform = `scale(${1 + .105 * entry + .055 * exit})`;
  }

  function resetPointer() {
    if (!target) return;
    target.classList.remove('hp-tilt');
    for (const name of ['translate','--rx','--ry']) target.style.removeProperty(name);
    point = target = bounds = null;
  }

  function pointerEffects() {
    const x = (point.clientX - bounds.left) / bounds.width - .5;
    const y = (point.clientY - bounds.top) / bounds.height - .5;
    if (target.matches(cards)) {
      target.classList.add('hp-tilt');
      target.style.setProperty('--rx', `${-8 * y}deg`);
      target.style.setProperty('--ry', `${9 * x}deg`);
    } else {
      target.style.translate = `${10 * x}px ${7 * y}px`;
    }
  }

  function draw() {
    frame = 0;
    if (reduced.matches) return;
    if (sizePending) measure();
    if (scrollPending) scrollEffects();
    if (point) pointerEffects();
    sizePending = scrollPending = false;
  }
  function queue() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(draw);
  }
  function resize() {
    sizePending = scrollPending = true;
    queue();
  }
  window.addEventListener('resize', resize);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(document.body);
  window.addEventListener('scroll', () => {
    resetPointer();
    scrollPending = true;
    queue();
  }, {passive:true});
  reduced.addEventListener('change', () => {
    resetPointer();
    for (const node of [camera, landscape, type]) node?.style.removeProperty('transform');
    resize();
  });
  document.addEventListener('pointermove', event => {
    if (!mouse.matches || reduced.matches || event.pointerType !== 'mouse') return;
    const el = event.target.closest(cards + ',.btn,.nav-contact');
    if (!el) return resetPointer();
    if (el !== target) {
      resetPointer();
      target = el;
      bounds = el.getBoundingClientRect();
    }
    point = event;
    queue();
  }, {passive:true});
  document.addEventListener('pointerleave', resetPointer);
  window.addEventListener('blur', resetPointer);
  draw();
})();
