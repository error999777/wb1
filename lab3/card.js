const ticker = document.querySelector('.ticker');
const tickerGroup = ticker.querySelector('.ticker-group');
const tickerRepeat = tickerGroup.querySelector('.ticker-list').cloneNode(true);
tickerRepeat.classList.add('ticker-copy');
tickerRepeat.setAttribute('aria-hidden', 'true');
tickerGroup.append(tickerRepeat);

const secondGroup = tickerGroup.cloneNode(true);
secondGroup.classList.add('ticker-copy');
secondGroup.setAttribute('aria-hidden', 'true');
tickerGroup.after(secondGroup);

const tickerPause = ticker.querySelector('.ticker-pause');
tickerPause.addEventListener('click', () => {
  const paused = ticker.classList.toggle('is-paused');
  tickerPause.setAttribute('aria-pressed', String(paused));
  tickerPause.title = paused ? 'Продолжить прокрутку' : 'Пауза ленты';
});
ticker.classList.add('is-ready');

const scene = document.getElementById('document-scene');
const sceneToggle = document.querySelector('.scene-toggle');
const pitchLimit = 22;
const yawLimit = 52;
let pitch = 0;
let yaw = 0;
let drag = null;

function rotateScene(nextPitch, nextYaw) {
  pitch = Math.max(-pitchLimit, Math.min(pitchLimit, nextPitch));
  yaw = Math.max(-yawLimit, Math.min(yawLimit, nextYaw));
  const angle = Math.max(Math.abs(pitch) / pitchLimit, Math.abs(yaw) / yawLimit);
  // The front sheet moves closer to the camera in this diagonal pose.
  const forwardTilt = Math.max(0, -pitch / pitchLimit) * Math.max(0, yaw / yawLimit);
  scene.style.setProperty('--scene-pitch', `${pitch}deg`);
  scene.style.setProperty('--scene-yaw', `${yaw}deg`);
  scene.style.setProperty('--scene-zoom', 1 - angle * .18 - forwardTilt * .18);
}

scene.addEventListener('pointerdown', (event) => {
  if (drag || !event.isPrimary || event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, pitch, yaw };
  scene.setPointerCapture(event.pointerId);
});

scene.addEventListener('pointermove', (event) => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (event.pointerType === 'touch' && !scene.classList.contains('is-dragging') && Math.abs(dx) < Math.max(6, Math.abs(dy))) return;
  scene.classList.add('is-dragging');
  rotateScene(drag.pitch - dy * .22, drag.yaw + dx * .38);
});

function endSceneDrag(event) {
  if (drag?.id !== event.pointerId) return;
  drag = null;
  scene.classList.remove('is-dragging');
}

for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  scene.addEventListener(eventName, endSceneDrag);
}

const rotationKeys = {
  ArrowUp: [8, 0],
  ArrowDown: [-8, 0],
  ArrowLeft: [0, -10],
  ArrowRight: [0, 10],
};

scene.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'Home') {
    event.preventDefault();
    rotateScene(0, 0);
  } else if (Object.hasOwn(rotationKeys, event.key)) {
    event.preventDefault();
    const [pitchStep, yawStep] = rotationKeys[event.key];
    rotateScene(pitch + pitchStep, yaw + yawStep);
  }
});

sceneToggle.addEventListener('click', () => {
  const expanded = scene.classList.toggle('is-expanded');
  sceneToggle.setAttribute('aria-pressed', String(expanded));
  sceneToggle.title = expanded ? 'Собрать слои' : 'Разложить слои';
});
scene.tabIndex = 0;
sceneToggle.parentElement.hidden = false;

const invoice = document.querySelector('.invoice');
const quantity = invoice.elements.quantity;
const price = invoice.elements.price;
const total = invoice.querySelector('output');
const fields = [quantity, price].map((input) => ({
  input,
  hint: document.getElementById(`${input.id}-error`),
}));
const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function updateTotal() {
  for (const { input, hint } of fields) {
    hint.hidden = input.validity.valid;
    if (hint.hidden) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    } else {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', hint.id);
    }
  }

  if (!quantity.validity.valid || !price.validity.valid) {
    total.value = 'Нет суммы';
    return;
  }

  const kopecks = Math.round(price.valueAsNumber * 100);
  total.value = rubles.format(quantity.valueAsNumber * kopecks / 100);
}

invoice.addEventListener('input', updateTotal);
invoice.addEventListener('submit', (event) => event.preventDefault());
updateTotal();
