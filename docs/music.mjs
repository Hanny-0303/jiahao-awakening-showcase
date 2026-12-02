const toggle = document.querySelector('#music-toggle');
const audio = new Audio('assets/awakening.wav');
audio.loop = true;
audio.preload = 'none';
audio.volume = 0.32;

let enabled = true;
try { enabled = localStorage.getItem('awakening-music') !== 'off'; } catch {}

function updateLabel() {
  const playing = !audio.paused;
  toggle.textContent = playing ? '音乐开' : '音乐关';
  toggle.setAttribute('aria-pressed', String(playing));
  toggle.setAttribute('aria-label', playing ? '关闭背景音乐' : '开启背景音乐');
}

function play() {
  audio.play().then(updateLabel).catch(updateLabel);
}

function unlock(event) {
  if (!enabled || toggle.contains(event.target)) return;
  document.removeEventListener('click', unlock);
  play();
}

toggle.addEventListener('click', () => {
  document.removeEventListener('click', unlock);
  enabled = audio.paused;
  try { localStorage.setItem('awakening-music', enabled ? 'on' : 'off'); } catch {}
  if (enabled) play();
  else { audio.pause(); updateLabel(); }
});
document.addEventListener('click', unlock);
updateLabel();
