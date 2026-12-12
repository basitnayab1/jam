(() => {
 const section=document.querySelector('[data-cinema]');
 if(!section)return;
 const movies=[{"id":"dune","title":"Dune: Part Two","year":"2024","genre":"Science fiction · Adventure","description":"Paul Atreides joins the Fremen on a journey across Arrakis, torn between love and the fate of the universe.","wide":"dune"},{"id":"interstellar","title":"Interstellar","year":"2014","genre":"Science fiction · Drama","description":"A team of explorers travels beyond our galaxy in search of a future for humanity.","wide":"interstellar-wide"},{"id":"inception","title":"Inception","year":"2010","genre":"Science fiction · Thriller","description":"A skilled dream thief takes on an impossible assignment: planting an idea deep inside a mind.","wide":"inception-wide"},{"id":"barbie","title":"Barbie","year":"2023","genre":"Comedy · Fantasy","description":"Barbie and Ken leave their perfect world behind and discover life in the real world.","wide":"barbie"},{"id":"oppenheimer","title":"Oppenheimer","year":"2023","genre":"Drama · History","description":"The story of physicist J. Robert Oppenheimer and the development of the atomic bomb.","wide":"oppenheimer"},{"id":"batman","title":"The Batman","year":"2022","genre":"Crime · Thriller","description":"A masked detective follows a trail of clues through the corruption of Gotham City.","wide":"batman"},{"id":"spiderverse","title":"Spider-Man: Across the Spider-Verse","year":"2023","genre":"Animation · Adventure","description":"Miles Morales crosses the multiverse and discovers what it means to be a hero.","wide":"spiderverse"},{"id":"avatar","title":"Avatar: The Way of Water","year":"2022","genre":"Science fiction · Adventure","description":"The Sully family journeys to the oceans of Pandora to protect their home and one another.","wide":"avatar"}];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const feature=section.querySelector('.cinema-feature');
 const motion=section.querySelector('.cinema-motion');
 const backdrop=section.querySelector('.cinema-backdrop');
 const enquiry=section.querySelector('[data-movie-enquiry]');
 let current=0, paused=false, timer, inView=false, ring=null;
 const particles=mountParticles(section,reduced,()=>paused);
 const render=(index,manual=false,fromRing=false)=>{
  current=(index+movies.length)%movies.length;
  const movie=movies[current];
  section.querySelector('[data-movie-title]').textContent=movie.title;
  section.querySelector('[data-movie-meta]').textContent=`${movie.year} · ${movie.genre}`;
  section.querySelector('[data-movie-description]').textContent=movie.description;
  backdrop.src=`assets/movies/${movie.wide}.webp`;
  backdrop.alt=`${movie.title} film artwork`;
  const count=`${String(current+1).padStart(2,'0')} / ${String(movies.length).padStart(2,'0')}`;
  section.querySelector('[data-cinema-count]').textContent=count;
  section.querySelector('.cinema-kicker span').textContent=count;
  enquiry.href='https://wa.me/447754271228?text='+encodeURIComponent(`Hi, can you confirm whether ${movie.title} is available in your TV packages?`);
  enquiry.dataset.chat=`Hi, can you confirm whether ${movie.title} is available in your TV packages?`;
  section.querySelectorAll('[data-movie]').forEach(card=>card.setAttribute('aria-pressed',String(card.dataset.movie===movie.id)));
  section.querySelectorAll('.deck-card').forEach((card,i)=>{let slot=(i-current+movies.length)%movies.length;if(slot>movies.length/2)slot-=movies.length;card.style.setProperty('--slot',slot);card.style.setProperty('--distance',Math.abs(slot));card.style.zIndex=String(10-Math.abs(slot));card.classList.toggle('is-active',slot===0);card.classList.toggle('is-outside',Math.abs(slot)>2);card.tabIndex=Math.abs(slot)>2?-1:0;});
  if(ring&&!fromRing)ring.select(current);
  if(manual)section.querySelector('.cinema-announcement').textContent=`Featured movie: ${movie.title}, ${movie.year}.`;
 };
 const schedule=()=>{
  clearInterval(timer);
  if(ring){ring.refresh();return;}
  if(paused||reduced.matches||document.hidden||!inView)return;
  timer=setInterval(()=>{if(!feature.matches(':hover')&&!section.matches(':focus-within'))render(current+1);},7000);
 };
 section.querySelectorAll('[data-movie]').forEach(card=>card.addEventListener('click',()=>{
  render(movies.findIndex(movie=>movie.id===card.dataset.movie),true);feature.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});schedule();
 }));
 section.querySelector('[data-cinema-prev]').addEventListener('click',()=>{render(current-1,true);schedule();});
 section.querySelector('[data-cinema-next]').addEventListener('click',()=>{render(current+1,true);schedule();});
 motion.addEventListener('click',()=>{paused=!paused;section.classList.toggle('is-paused',paused);motion.setAttribute('aria-pressed',String(paused));particles?.refresh();motion.textContent=paused?'▶ Resume rotation':'Ⅱ Pause rotation';schedule();});
 const shelf=section.querySelector('.cinema-shelf');
 for(const [selector,direction] of [['[data-shelf-prev]',-1],['[data-shelf-next]',1]])section.querySelector(selector).addEventListener('click',()=>shelf.scrollBy({left:direction*shelf.clientWidth*.8,behavior:reduced.matches?'instant':'smooth'}));
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule();},{threshold:.08}).observe(section);
 else{inView=true;schedule();}
 document.addEventListener('visibilitychange',()=>{schedule();particles?.refresh();});reduced.addEventListener('change',()=>{schedule();particles?.refresh();});render(0);
 let loading=false;
 const loadRing=async()=>{
  if(loading||ring)return;loading=true;
  try{
   const {createMovieRing}=await import('./cinema-ring.js?v='+document.querySelector('script[src*="cinema.js"]').src.split('v=')[1]);
   ring=createMovieRing({host:section.querySelector('.cinema-deck'),movies,reduced,isPaused:()=>paused,onSelect:(index,manual)=>render(index,manual,true)});
   ring.select(current,true);schedule();
  }catch(error){console.warn('Movie ring unavailable; poster controls remain available.',error);}
 };
 if('IntersectionObserver' in window){const warm=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){loadRing();warm.disconnect();}},{rootMargin:'350px'});warm.observe(feature);}else loadRing();
function mountParticles(host, reduced, isPaused, color = "196,244,92", spacing = 26, size = 2.4, radius = 120) {
  const canvas = host.querySelector(".cinema-particles"), ctx = canvas.getContext("2d");
  if(!ctx)return;
  const still = reduced;
  let W = 0, H = 0, dots = [], visible = false, raf = 0, last = 0, angle = 0, energy = 0;
  const mouse = { x: -9999, y: -9999, on: false };
  const ease = (t) => { const c = Math.min(Math.max(t, 0), 1); return c * c * (3 - 2 * c); };
  function build() {
    const r = canvas.getBoundingClientRect(); W = r.width; H = r.height;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    for (let y = spacing / 2; y < H; y += spacing) for (let x = spacing / 2; x < W; x += spacing)
      dots.push({ x, y, ph: Math.random() * Math.PI * 2, inc: Math.random() * Math.PI, asc: Math.random() * Math.PI * 2, sp: 0.7 + Math.random() * 0.6 });
    draw(0);
  }
  function draw(fade) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = `rgba(${color},0.22)`; ctx.beginPath();
    const near = [];
    for (const d of dots) {
      if (fade > 0 && Math.abs(d.x - mouse.x) < radius && Math.abs(d.y - mouse.y) < radius) { near.push(d); continue; }
      ctx.moveTo(d.x + size / 2, d.y); ctx.arc(d.x, d.y, size / 2, 0, Math.PI * 2);
    }
    ctx.fill();
    for (const d of near) {
      const k = ease(1 - Math.hypot(d.x - mouse.x, d.y - mouse.y) / radius) * fade;
      const th = angle * d.sp + d.ph, orbit = k * spacing * 0.6;
      const lx = Math.cos(th), ly = Math.sin(th) * Math.cos(d.inc);
      const depth = 0.75 + 0.25 * ((Math.sin(th) * Math.sin(d.inc) + 1) / 2);
      const x = d.x + (lx * Math.cos(d.asc) - ly * Math.sin(d.asc)) * orbit;
      const y = d.y + (lx * Math.sin(d.asc) + ly * Math.cos(d.asc)) * orbit;
      ctx.fillStyle = `rgba(${color},${((0.22 + 0.7 * k) * depth).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, (size / 2) * (1 + 0.9 * k) * depth, 0, Math.PI * 2); ctx.fill();
    }
  }
  function loop(ts) {
    const dt = Math.min((ts - (last || ts)) / 1000, 0.05); last = ts;
    angle += dt * 1.5;
    energy = mouse.on ? 1 : Math.max(0, energy - dt * 1.6);
    draw(ease(energy));
    raf = visible && !document.hidden && !isPaused() && !still.matches && (mouse.on || energy > 0) ? requestAnimationFrame(loop) : 0;
  }
  const kick = () => { if (!raf && visible && !still.matches && !isPaused()) { last = 0; raf = requestAnimationFrame(loop); } };
  new ResizeObserver(build).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) mouse.on = false; }).observe(canvas);
  {
    host.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || still.matches || isPaused()) return;
      const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true; kick();
    }, { passive: true });
    host.addEventListener("pointerleave", () => { mouse.on = false; kick(); });
  }
  return {refresh:()=>{if(isPaused()||still.matches){cancelAnimationFrame(raf);raf=0;draw(0);}else kick();}};
}

})();
