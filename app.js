const form = document.querySelector('form');

if (form) {
  const fields = form.elements;
  const params = new URLSearchParams(location.search);
  const result = form.nextElementSibling;

  function updatePrice() {
    const rate = Number(fields.room.selectedOptions[0].dataset.price);
    const sum = rate * fields.hours.valueAsNumber;
    form.querySelector('output').textContent = fields.hours.validity.valid
      ? 'Итого ' + sum.toLocaleString('ru-RU') + ' ₽'
      : 'Укажите от 1 до 12 часов';
  }

  if (fields.room) {
    if (/^[012]$/.test(params.get('room'))) fields.room.value = params.get('room');
    if (params.has('hours')) fields.hours.value = params.get('hours');
    updatePrice();
  }

  if (fields.date) {
    const now = new Date();
    now.setMinutes(now.getMinutes() + now.getTimezoneOffset() + 300);
    fields.date.min = now.toISOString().slice(0, 10);
  }

  form.addEventListener('input', () => {
    for (const field of fields) field.setCustomValidity('');
    if (fields.room) updatePrice();
    if (result) result.hidden = true;
  });

  form.addEventListener('submit', event => {
    if (form.id === 'price') return;
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.client.trim().length < 2) fields.client.setCustomValidity('Введите имя');

    let summary;
    if (form.id === 'book') {
      const phone = data.phone.replace(/[ ()-]/g, '');
      if (!/^(\+7|8)\d{10}$/.test(phone)) {
        fields.phone.setCustomValidity('Введите номер с +7 или 8 и десять цифр');
      }
      const start = Date.parse(data.date + 'T' + data.start + '+05:00');
      const closing = Date.parse(data.date + 'T21:00+05:00');
      if (start <= Date.now()) fields.start.setCustomValidity('Выберите будущее время');
      if (start + data.hours * 3600000 > closing) {
        fields.start.setCustomValidity('Съёмка должна закончиться до 21:00 включительно');
      }
      summary = [fields.room.selectedOptions[0].text, data.date, data.start,
        'Часов — ' + data.hours, data.client, data.phone, form.querySelector('output').textContent];
    } else {
      if (data.question.trim().length < 5) fields.question.setCustomValidity('Уточните вопрос');
      summary = [data.client, data.email, data.question];
    }
    if (!form.reportValidity()) return;
    result.textContent = ['Данные проверены. Учебная форма, без отправки.', ...summary].join('\n');
    result.hidden = false;
    result.scrollIntoView({block: 'nearest'});
  });
}
