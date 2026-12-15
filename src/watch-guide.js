// A timestamp link also works as a normal URL when JavaScript is unavailable.
const watchVideo = document.querySelector('[data-watch-video]');
if (watchVideo) {
  const status = document.querySelector('[data-watch-status]');
  function readTime(value) {
    return /^\d{1,5}$/.test(value || '') ? Number(value) : null;
  }
  function seek(seconds) {
    if (seconds === null || !Number.isFinite(watchVideo.duration) || watchVideo.duration <= 0) return false;
    watchVideo.currentTime = Math.min(seconds, Math.max(0, watchVideo.duration - 0.1));
    return true;
  }
  const initial = readTime(new URL(window.location.href).searchParams.get('t'));
  if (watchVideo.readyState >= 1) seek(initial);
  else watchVideo.addEventListener('loadedmetadata', () => seek(initial), {once: true});
  document.querySelectorAll('[data-watch-time]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (!seek(readTime(link.dataset.watchTime))) return;
      event.preventDefault();
      watchVideo.play().catch(() => {});
      if (status) status.textContent = `Playing from ${link.textContent.trim()}.`;
    });
  });
}
