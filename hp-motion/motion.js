(() => {
  const $ = selector => document.querySelector(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover:hover) and (pointer:fine)');
  const steps = $('.hp-steps');
  const art = $('.hp-refresh-hero-art');
  const camera = $('.hp-camera') || $('.page-hero-image');
  const landscape = $('.hp-landscape');
  const type = $('.hp-type');
  const scene = $('.hp-site');
  const hero = $('.hp-refresh-hero') || $('.page-hero');
  const limit = n => Math.min(1,Math.max(0,n));

  if (steps) {
    const views = [...camera.children];
    const buttons = [...steps.querySelectorAll('button')];
    const finish = () => {
      art.classList.remove('hp-opening');
      const entering = camera.querySelector('.hp-enter');
      if (!entering) return;
      for (const view of views) view.classList.toggle('hp-current', view === entering);
      entering.classList.remove('hp-enter');
    };
    if (reduced.matches || scrollY > 50 || !camera.getAnimations({subtree:true}).length) finish();
    camera.addEventListener('animationend', e => {
      if (e.animationName==='hp-wipe' && (e.target.matches('.hp-enter') || art.classList.contains('hp-opening'))) finish();
    });
    reduced.addEventListener('change', finish);
    steps.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      finish();
      const index = buttons.indexOf(button);
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      steps.style.setProperty('--step',index*100+'%');
      views[index].classList.add('hp-enter');
      if (reduced.matches) finish();
    });
  }

  // Only animate when a section enters. Nothing waits hidden for JS, including CMS fallbacks.
  const cards = '.service-card,.project-card,.portfolio-card,.gallery-tile,.review-card';
  const reveal = [cards,'.section-heading','.intro-copy > *','.difference-copy > h2','.value-list > div',
    '.process-grid > div','.intro-image','.difference-visual','.quote-grid','.footer-cta-inner',
    '.story-photo','.wide-photo','.process-photo','.feature-image','.resource-grid > *','.mission-cards > *',
    '.capability-grid > *','.values-grid > *','.application-grid > *','.timeline > article',
    '.project-detail-cover','.project-detail-story','.building-type-grid > *','.portfolio-intro'].join(',');
  if ('IntersectionObserver' in window) {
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
        const clear = e => {
          if (e.target!==el) return;
          el.classList.remove('hp-arrive');
          el.removeEventListener('animationend',clear);
        };
        if (!el.querySelector('.hp-build')) el.addEventListener('animationend',clear);
      }
    },{rootMargin:'0px 0px -2% 0px'});
    const observe = node => {
      if (node.nodeType!==1) return;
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
  let frame=0, dirty=true, measure=true;
  let extent, vh, heroTop, heroHeight, sceneTop, sceneHeight;
  let target, point, bounds;
  function reset() {
    if (!target) return;
    target.classList.remove('hp-tilt');
    for (const name of ['translate','--rx','--ry']) target.style.removeProperty(name);
    point=target=bounds=null;
  }
  function draw() {
    frame=0;
    if (reduced.matches) return;
    if (measure) {
      measure=false;
      vh=innerHeight;
      extent=Math.max(1,document.documentElement.scrollHeight-vh);
      if (hero) {
        heroTop=hero.getBoundingClientRect().top+scrollY;
        heroHeight=hero.offsetHeight;
      }
      if (scene) {
        sceneTop=scene.getBoundingClientRect().top+scrollY;
        sceneHeight=scene.offsetHeight;
      }
    }
    if (dirty) {
      dirty=false;
      progress.style.transform='scaleX('+limit(scrollY/extent)+')';
      if (camera && hero && scrollY <= heroTop+heroHeight+vh) {
        const q=limit((scrollY-heroTop)/heroHeight);
        camera.style.transform=`translate3d(0,${6*q}%,0) scale(${1+.135*q})`;
      }
      if (scene) {
        const p=limit((scrollY+vh-sceneTop)/(vh+sceneHeight));
        const r=limit((p-.05)/.42);
        const travel=82*Math.pow(1-r,2);
        type.style.transform=`translateX(${travel}%)`;
        landscape.style.transform=`scale(${1+.105*(1-r)+.055*limit((p-.55)*2.3)})`;
      }
    }
    if (point && target) {
      const dx=(point.clientX-bounds.left)/bounds.width-.5;
      const dy=(point.clientY-bounds.top)/bounds.height-.5;
      if (target.matches(cards)) {
        target.classList.add('hp-tilt');
        target.style.setProperty('--rx',(-dy*8)+'deg');
        target.style.setProperty('--ry',(dx*9)+'deg');
      } else target.style.translate=`${dx*10}px ${dy*7}px`;
    }
  }
  function queue() { if (!frame && !reduced.matches) frame=requestAnimationFrame(draw) }
  function resize() { dirty=measure=true; queue() }
  window.addEventListener('resize',resize);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(document.body);
  window.addEventListener('scroll',()=>{reset(); dirty=true; queue()},{passive:true});
  reduced.addEventListener('change',()=>{
    reset();
    for (const node of [camera,landscape,type]) node?.style.removeProperty('transform');
    resize();
  });
  document.addEventListener('pointermove',e=>{
    if (!mouse.matches || reduced.matches || e.pointerType!=='mouse') return;
    const el=e.target.closest(cards+',.btn,.nav-contact');
    if (el!==target) {
      reset();
      if (!el) return;
      target=el;
      bounds=el.getBoundingClientRect();
    }
    if (target) { point=e; queue() }
  },{passive:true});
  document.addEventListener('pointerleave',reset);
  window.addEventListener('blur',reset);
  draw();
})();
