(() => {
 const section=document.querySelector('[data-cinema]');
 if(!section)return;
 const movies=__MOVIES__;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const feature=section.querySelector('.cinema-feature');
 const motion=section.querySelector('.cinema-motion');
 const backdrop=section.querySelector('.cinema-backdrop');
 const enquiry=section.querySelector('[data-movie-enquiry]');
 let current=0, paused=false, timer, inView=false;
 const render=(index,manual=false)=>{
  current=(index+movies.length)%movies.length;
  const movie=movies[current];
  section.querySelector('[data-movie-title]').textContent=movie.title;
  section.querySelector('[data-movie-meta]').textContent=`${movie.year} · ${movie.genre}`;
  section.querySelector('[data-movie-description]').textContent=movie.description;
  backdrop.src=`assets/movies/${movie.wide}.jpg`;
  backdrop.alt=`${movie.title} film artwork`;
  const count=`${String(current+1).padStart(2,'0')} / ${String(movies.length).padStart(2,'0')}`;
  section.querySelector('[data-cinema-count]').textContent=count;
  section.querySelector('.cinema-kicker span').textContent=count;
  enquiry.href='https://wa.me/447754271228?text='+encodeURIComponent(`Hi, can you confirm whether ${movie.title} is available in your TV packages?`);
  enquiry.dataset.chat=`Hi, can you confirm whether ${movie.title} is available in your TV packages?`;
  section.querySelectorAll('[data-movie]').forEach(card=>card.setAttribute('aria-pressed',String(card.dataset.movie===movie.id)));
  section.querySelectorAll('.deck-card').forEach((card,i)=>{let slot=(i-current+movies.length)%movies.length;if(slot>movies.length/2)slot-=movies.length;card.style.setProperty('--slot',slot);card.style.setProperty('--distance',Math.abs(slot));card.style.zIndex=String(10-Math.abs(slot));card.classList.toggle('is-active',slot===0);card.classList.toggle('is-outside',Math.abs(slot)>2);card.tabIndex=Math.abs(slot)>2?-1:0;});
  if(manual)section.querySelector('.cinema-announcement').textContent=`Featured movie: ${movie.title}, ${movie.year}.`;
 };
 const schedule=()=>{
  clearInterval(timer);
  if(paused||reduced.matches||document.hidden||!inView)return;
  timer=setInterval(()=>{if(!feature.matches(':hover')&&!section.matches(':focus-within'))render(current+1);},7000);
 };
 section.querySelectorAll('[data-movie]').forEach(card=>card.addEventListener('click',()=>{
  render(movies.findIndex(movie=>movie.id===card.dataset.movie),true);feature.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});schedule();
 }));
 section.querySelector('[data-cinema-prev]').addEventListener('click',()=>{render(current-1,true);schedule();});
 section.querySelector('[data-cinema-next]').addEventListener('click',()=>{render(current+1,true);schedule();});
 motion.addEventListener('click',()=>{paused=!paused;section.classList.toggle('is-paused',paused);motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'▶ Resume rotation':'Ⅱ Pause rotation';schedule();});
 const shelf=section.querySelector('.cinema-shelf');
 for(const [selector,direction] of [['[data-shelf-prev]',-1],['[data-shelf-next]',1]])section.querySelector(selector).addEventListener('click',()=>shelf.scrollBy({left:direction*shelf.clientWidth*.8,behavior:reduced.matches?'instant':'smooth'}));
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule();},{threshold:.08}).observe(section);
 else{inView=true;schedule();}
 document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',schedule);render(0);
})();
