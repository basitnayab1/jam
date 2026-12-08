(() => {
  const header = document.querySelector('.site-header');
  const topButton = document.querySelector('.back-to-top');
  const hero = document.querySelector('.hero-backdrop');
  const scene = document.querySelector('.hero-visual');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)');
  let scrollFrame = 0;
  let updateStack = () => {};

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
    updateStack();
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

  // Keep feature sections in natural document order, pinning only while the
  // following section slides over them. Tall sheets scroll completely first.
  const stack = document.querySelector('[data-section-stack]');
  if(stack){
    const stackMedia=window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
    const sheets=[...stack.querySelectorAll('[data-stack-sheet]')];
    let rows=[];
    const configureStack=()=>{
      stack.classList.toggle('stack-enabled',stackMedia.matches);
      const headerHeight=header?.offsetHeight || 100;
      rows=sheets.map((sheet,index)=>{
        const surface=sheet.querySelector('.stack-sheet-surface');
        const top=Math.min(headerHeight+16+index*12,window.innerHeight-surface.offsetHeight-24);
        sheet.style.setProperty('--stack-top',`${top}px`);
        surface.style.setProperty('--stack-scale','1');
        surface.style.setProperty('--stack-shade','0');
        surface.style.setProperty('--stack-rotation','0deg');
        return {sheet,surface,top};
      });
      scheduleScroll();
    };
    updateStack=()=>{
      if(!stackMedia.matches)return;
      const bounds=stack.getBoundingClientRect();
      if(bounds.top>window.innerHeight || bounds.bottom<0)return;
      const positions=rows.map(row=>row.sheet.getBoundingClientRect().top);
      const amounts=rows.map((row,index)=>{
        if(index===rows.length-1 || positions[index]>row.top+1)return 0;
        return Math.max(0,Math.min(1,(window.innerHeight-positions[index+1])/(window.innerHeight-row.top)));
      });
      rows.forEach((row,index)=>{
        const amount=amounts[index];
        row.surface.style.setProperty('--stack-scale',String(1-amount*.035));
        row.surface.style.setProperty('--stack-shade',String(amount*.16));
        row.surface.style.setProperty('--stack-rotation',`${-amount*.8}deg`);
      });
    };
    configureStack();
    window.addEventListener('resize',configureStack,{passive:true});
    window.addEventListener('load',configureStack,{once:true});
    stackMedia.addEventListener('change',configureStack);
    document.fonts?.ready.then(configureStack);
    if('ResizeObserver' in window){
      const sizeObserver=new ResizeObserver(configureStack);
      rows.forEach(row=>sizeObserver.observe(row.surface));
      if(header)sizeObserver.observe(header);
    }
  }

  document.addEventListener('click',event=>{
    const nav=document.querySelector('#navigation');
    const button=document.querySelector('.menu-toggle');
    if(nav?.classList.contains('open') && !header?.contains(event.target)){
      nav.classList.remove('open');button?.setAttribute('aria-expanded','false');button?.setAttribute('aria-label','Open navigation');
    }
  });
})();
