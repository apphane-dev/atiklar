const motion = document.querySelector('.motion');
const scene = motion.closest('.scene');
scene.classList.remove('paused');
motion.hidden = false;
motion.addEventListener('click', () => {
  const paused = scene.classList.toggle('paused');
  motion.title = paused ? 'Play animation' : 'Pause animation';
  motion.setAttribute('aria-label', motion.title);
});

if (parent !== window) {
  new ResizeObserver(([entry]) => {
    parent.postMessage({ type: 'atiklar:resize', height: Math.ceil(entry.contentRect.height) }, '*');
  }).observe(document.body);
}
