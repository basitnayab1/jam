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
  const sync = () => {
    button.setAttribute('aria-pressed', String(!video.paused));
    button.setAttribute('aria-label', video.paused ? button.dataset.playLabel : 'Pause scenery');
    button.textContent = video.paused ? '▶ Play scenery' : 'Ⅱ Pause scenery';
  };
  button.addEventListener('click', async () => {
    if (!video.paused) {video.pause();return;}
    try {await video.play();} catch {sync();}
  });
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  sync();
});

document.querySelectorAll('.video-card').forEach(card => {
  const video = card.querySelector('video');
  const toolbar = card.querySelector('.video-toolbar');
  const button = card.querySelector('[data-guide-toggle]');
  const status = card.querySelector('[data-guide-status]');
  if (!video || !toolbar || !button || !status) return;
  const sync = () => {
    const playing = !video.paused;
    button.textContent = playing ? 'Ⅱ Pause' : '▶ Play';
    button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${button.dataset.guideLabel}`);
    button.setAttribute('aria-pressed', String(playing));
    status.textContent = `${playing ? 'Playing silently' : 'Paused'} · 24 sec`;
  };
  button.addEventListener('click', async () => {
    if (!video.paused) {video.pause();return;}
    try {await video.play();} catch {sync();}
  });
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  video.controls = false;
  toolbar.hidden = false;
  sync();
});

const videos = document.querySelectorAll('video[autoplay]');
const resumeOnReturn = new Set();
videos.forEach(video => {
  video.muted = true;
  video.play().catch(() => {});
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    videos.forEach(video => {if (!video.paused) {resumeOnReturn.add(video);video.pause();}});
  } else {
    resumeOnReturn.forEach(video => {video.play().catch(() => {});});
    resumeOnReturn.clear();
  }
});
