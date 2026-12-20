const feedbackForm = document.getElementById('feedback-form');
const feedbackButton = feedbackForm.querySelector('button[type="submit"]');
const feedbackStatus = document.getElementById('feedback-status');
const feedbackText = document.getElementById('feedback-text');
const feedbackEndpoint = feedbackForm.dataset.endpoint;

if (feedbackEndpoint) {
  feedbackButton.disabled = false;
  feedbackStatus.textContent = '';
}

feedbackText.addEventListener('input', function () {
  feedbackText.setCustomValidity('');
});

feedbackForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  if (!feedbackEndpoint || feedbackButton.disabled) return;

  const message = feedbackText.value.trim();
  if (!message) {
    feedbackText.setCustomValidity('Напиши отзыв.');
    feedbackText.reportValidity();
    return;
  }

  const name = document.getElementById('feedback-name').value.trim();
  const email = document.getElementById('feedback-email').value.trim();
  const data = new FormData();
  if (name) data.append('fi-sender-fullName', name);
  if (email) data.append('fi-sender-email', email);
  data.append('fi-text-feedback', message);

  feedbackButton.disabled = true;
  feedbackButton.textContent = 'Отправка...';
  feedbackStatus.textContent = 'Отправляю отзыв.';
  feedbackStatus.dataset.error = 'false';

  try {
    const response = await fetch(feedbackEndpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data,
      signal: AbortSignal.timeout(15000)
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error('Ошибка отправки');

    feedbackForm.reset();
    feedbackStatus.textContent = 'Спасибо за отзыв!';
  } catch (error) {
    feedbackStatus.textContent = 'Не удалось подтвердить отправку. Попробуй ещё раз чуть позже.';
    feedbackStatus.dataset.error = 'true';
  } finally {
    feedbackButton.disabled = false;
    feedbackButton.textContent = 'Отправить отзыв';
  }
});
