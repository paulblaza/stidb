
// ------------------- Animated Counters -------------------
function animateCounter(id, target, duration = 1500) {
  const el = document.querySelector(id);
  let start = 0;
  const stepTime = Math.abs(Math.floor(duration / target));
  const timer = setInterval(() => {
    start += Math.ceil(target / 100);
    if (start >= target) {
      start = target;
      clearInterval(timer);
    }
    el.textContent = start.toLocaleString();
  }, stepTime);
}

// Animate each dashboard stat on load
window.addEventListener('load', () => {
  animateCounter('.card.accent .stat-value', 1245);
  animateCounter('.card.success .stat-value', 78);
  animateCounter('.card.warning .stat-value', 12);
  animateCounter('.card.danger .stat-value', 5);
});

