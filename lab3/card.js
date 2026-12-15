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
sceneToggle.addEventListener('click', () => {
  const expanded = scene.classList.toggle('is-expanded');
  sceneToggle.setAttribute('aria-pressed', String(expanded));
});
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
