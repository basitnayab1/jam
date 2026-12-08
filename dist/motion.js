(() => {
  const header = document.querySelector('.site-header');
  const topButton = document.querySelector('.back-to-top');
  const hero = document.querySelector('.hero-backdrop');
  const scene = document.querySelector('.hero-visual');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)');
  let scrollFrame = 0;

  const updateScroll = () => {
    scrollFrame = 0;
    const y = Math.max(0,window.scrollY);
    const available = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    header?.classList.toggle('is-scrolled', y > 24);
    header?.style.setProperty('--page-progress', String(available > 0 ? Math.min(1,y/available) : 0));
    if(topButton)topButton.hidden = y < 550;
    if(hero && scene){
      const moving = !reduced.matches && finePointer.matches;
      hero.style.setProperty('--bg-shift', moving ? `${Math.min(y*.1,45)}px` : '0px');
      scene.style.setProperty('--scroll-lift', moving ? `${-Math.min(y*.035,22)}px` : '0px');
    }
  };
  const scheduleScroll = () => {if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll);};
  window.addEventListener('scroll',scheduleScroll,{passive:true});
  window.addEventListener('resize',scheduleScroll,{passive:true});
  window.addEventListener('load',scheduleScroll,{once:true});
  topButton?.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'}));
  updateScroll();

  const revealSelector = '.section-heading, .page-intro, .hero-copy, .plan, .video-card, .device-grid article, .steps article, .detail-grid article, .feature-row, .intro-note, .page-contact, .closing, .guide-player, .guide-transcript article, .order-steps article';
  const revealElements = [...document.querySelectorAll(revealSelector)];
  let observer;
  const setupReveals = () => {
    observer?.disconnect();
    if(reduced.matches || !('IntersectionObserver' in window)){
      document.documentElement.classList.remove('motion-enabled');
      revealElements.forEach(element=>element.classList.add('is-visible'));
      return;
    }
    observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});
    },{threshold:.08,rootMargin:'0px 0px -20px 0px'});
    revealElements.forEach(element=>{
      element.classList.add('reveal');
      const siblings=[...element.parentElement.children].filter(child=>child.matches(revealSelector));
      element.style.setProperty('--reveal-delay',`${Math.min(siblings.indexOf(element),3)*65}ms`);
      if(!element.classList.contains('is-visible'))observer.observe(element);
    });
    document.documentElement.classList.add('motion-enabled');
  };
  setupReveals();

  const cards=[...document.querySelectorAll('.plan, .video-card, .device-grid article, .detail-grid article, .intro-note, .message-example, .page-contact, .closing')];
  cards.forEach(card=>{
    card.classList.add('depth-card');
    let frame=0;
    const reset=()=>{
      cancelAnimationFrame(frame);frame=0;
      card.classList.remove('is-tilting');
      card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');
    };
    card.addEventListener('pointermove',event=>{
      if(reduced.matches || !finePointer.matches || event.pointerType==='touch')return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const bounds=card.getBoundingClientRect();
        const x=Math.max(0,Math.min(1,(event.clientX-bounds.left)/bounds.width));
        const y=Math.max(0,Math.min(1,(event.clientY-bounds.top)/bounds.height));
        card.style.setProperty('--tilt-x',`${(0.5-y)*5}deg`);
        card.style.setProperty('--tilt-y',`${(x-0.5)*6}deg`);
        card.style.setProperty('--spot-x',`${x*100}%`);card.style.setProperty('--spot-y',`${y*100}%`);
        card.classList.add('is-tilting');
      });
    },{passive:true});
    card.addEventListener('pointerleave',reset);
    finePointer.addEventListener('change',reset);
    reduced.addEventListener('change',reset);
  });
  if(hero && scene){
    let sceneFrame=0;
    const resetScene=()=>{cancelAnimationFrame(sceneFrame);scene.style.setProperty('--scene-x','0deg');scene.style.setProperty('--scene-y','0deg');};
    hero.addEventListener('pointermove',event=>{
      if(reduced.matches || !finePointer.matches || event.pointerType==='touch')return;
      cancelAnimationFrame(sceneFrame);
      sceneFrame=requestAnimationFrame(()=>{
        const bounds=hero.getBoundingClientRect();
        scene.style.setProperty('--scene-x',`${(0.5-(event.clientY-bounds.top)/bounds.height)*3}deg`);
        scene.style.setProperty('--scene-y',`${((event.clientX-bounds.left)/bounds.width-0.5)*5}deg`);
      });
    },{passive:true});
    hero.addEventListener('pointerleave',resetScene);finePointer.addEventListener('change',resetScene);reduced.addEventListener('change',resetScene);
  }
  reduced.addEventListener('change',()=>{setupReveals();scheduleScroll();});
  finePointer.addEventListener('change',scheduleScroll);

  document.addEventListener('click',event=>{
    const nav=document.querySelector('#navigation');
    const button=document.querySelector('.menu-toggle');
    if(nav?.classList.contains('open') && !header?.contains(event.target)){
      nav.classList.remove('open');button?.setAttribute('aria-expanded','false');button?.setAttribute('aria-label','Open navigation');
    }
  });
})();
