document.querySelectorAll('[data-chat]').forEach(link => {
  link.href = 'https://wa.me/447754271228?text=' + encodeURIComponent(link.dataset.chat);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
});
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
toggle.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!expanded));
  toggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !expanded);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open navigation');
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open navigation'); toggle.focus();}
});
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => {item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', String(item === button));});
  document.querySelectorAll('[data-quality]').forEach(plan => {plan.hidden = button.dataset.filter !== 'all' && plan.dataset.quality !== button.dataset.filter;});
}));
document.querySelector('#year').textContent = new Date().getFullYear();

document.querySelectorAll('[data-scenic]').forEach(button => {
  const video = button.parentElement.querySelector('.scenic-video');
  const reset = () => {button.setAttribute('aria-pressed', 'false');button.setAttribute('aria-label', button.dataset.playLabel);button.textContent = '▶ Play scenery';};
  button.addEventListener('click', async () => {
    if (!video.paused) {video.pause();reset();return;}
    try {await video.play();button.setAttribute('aria-pressed', 'true');button.setAttribute('aria-label', 'Pause scenery');button.textContent = 'Ⅱ Pause scenery';}
    catch {reset();button.textContent = 'Retry scenery';}
  });
  video.addEventListener('pause', reset);
  document.addEventListener('visibilitychange', () => {if(document.hidden)video.pause();});
});
