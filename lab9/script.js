const runButton = document.getElementById('runTasks');
const postsButton = document.getElementById('loadPosts');
const ratesButton = document.getElementById('loadRates');

// Последовательное выполнение задач через await
function wait(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

async function loadData() {
  await wait(1000);
  return 'Готово';
}

async function processData() {
  await wait(1000);
  return 'Готово';
}

async function saveData() {
  await wait(1000);
  return 'Готово';
}

async function runTasks() {
  runButton.disabled = true;
  const first = document.getElementById('taskOne');
  const second = document.getElementById('taskTwo');
  const third = document.getElementById('taskThree');
  const status = document.getElementById('tasksStatus');

  status.textContent = '';
  second.textContent = 'Ожидает';
  third.textContent = 'Ожидает';

  first.textContent = 'Выполняется...';
  first.textContent = await loadData();

  second.textContent = 'Выполняется...';
  second.textContent = await processData();

  third.textContent = 'Выполняется...';
  third.textContent = await saveData();

  status.textContent = 'Все три задачи выполнены.';
  runButton.disabled = false;
}

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) {
    throw new Error('Ошибка HTTP ' + response.status);
  }
  return response.json();
}

function showList(list, values) {
  list.replaceChildren();
  values.forEach(function (value) {
    const item = document.createElement('li');
    item.textContent = value;
    list.appendChild(item);
  });
}

// Получение заголовков постов через fetch
async function loadPosts() {
  const status = document.getElementById('postsStatus');
  const list = document.getElementById('postList');
  postsButton.disabled = true;
  status.textContent = 'Загрузка...';

  try {
    const posts = await getJson('https://jsonplaceholder.typicode.com/posts');
    posts.forEach(function (post) {
      console.log(post.title);
    });
    showList(list, posts.slice(0, 5).map(function (post) {
      return post.title;
    }));
    status.textContent = 'Получено постов: ' + posts.length + '. Первые 5 показаны на странице, все заголовки выведены в консоль.';
  } catch (error) {
    list.replaceChildren();
    status.textContent = 'Не удалось загрузить посты. Попробуйте ещё раз.';
  } finally {
    postsButton.disabled = false;
  }
}

// Получение курса валют через fetch
async function loadRates() {
  const status = document.getElementById('ratesStatus');
  const list = document.getElementById('ratesList');
  ratesButton.disabled = true;
  status.textContent = 'Загрузка...';
  list.replaceChildren();

  try {
    const rates = await getJson('https://belarusbank.by/api/kursExchange?city=Минск');
    const rate = rates.find(function (item) {
      return Number(item.USD_in) > 0 && Number(item.EUR_in) > 0;
    });
    if (!rate) throw new Error('Нет курсов валют');

    showList(list, [
      '1 USD: покупка ' + rate.USD_in + ', продажа ' + rate.USD_out + ' BYN',
      '1 EUR: покупка ' + rate.EUR_in + ', продажа ' + rate.EUR_out + ' BYN',
      '100 RUB: покупка ' + rate.RUB_in + ', продажа ' + rate.RUB_out + ' BYN'
    ]);
    status.textContent = 'Беларусбанк, Минск. Дата курса ' + rate.kurs_date_time;
  } catch (error) {
    // При недоступности Беларусбанка используем официальные курсы НБРБ.
    status.textContent = 'Беларусбанк недоступен. Загрузка курсов НБРБ...';
    try {
      const rates = await getJson('https://api.nbrb.by/exrates/rates?periodicity=0');
      const selected = rates.filter(function (rate) {
        return ['USD', 'EUR', 'RUB'].includes(rate.Cur_Abbreviation);
      });
      if (selected.length !== 3) throw new Error('Нет курсов валют');

      showList(list, selected.map(function (rate) {
        return rate.Cur_Scale + ' ' + rate.Cur_Abbreviation + ' = ' + rate.Cur_OfficialRate + ' BYN';
      }));
      status.textContent = 'Беларусбанк недоступен. Курсы НБРБ на ' + selected[0].Date.slice(0, 10);
    } catch (error) {
      // Ещё один общедоступный API на случай сбоя обоих банков.
      status.textContent = 'Загрузка справочного курса...';
      try {
        const rates = await getJson('https://api.frankfurter.dev/v2/rates?base=BYN&quotes=USD,EUR,RUB');
        if (rates.length !== 3) throw new Error('Нет курсов валют');
        showList(list, rates.map(function (rate) {
          return '1 BYN = ' + rate.rate + ' ' + rate.quote + ' (' + rate.date + ')';
        }));
        status.textContent = 'Беларусбанк и НБРБ недоступны. Справочные курсы Frankfurter.';
      } catch (error) {
        status.textContent = 'Не удалось загрузить курс валют. Попробуйте ещё раз.';
      }
    }
  } finally {
    ratesButton.disabled = false;
  }
}

runButton.addEventListener('click', runTasks);
postsButton.addEventListener('click', loadPosts);
ratesButton.addEventListener('click', loadRates);

runTasks();
loadPosts();
loadRates();
