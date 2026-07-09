const screens = [...document.querySelectorAll('.screen')];
const dots = [...document.querySelectorAll('[data-step-dot]')];
const nextButtons = document.querySelectorAll('[data-next]');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const dateGrid = document.getElementById('dateGrid');
const monthLabel = document.getElementById('monthLabel');
const prevMonth = document.getElementById('prevMonth');
const nextMonth = document.getElementById('nextMonth');
const dateNext = document.getElementById('dateNext');
const activityNext = document.getElementById('activityNext');
const foodNext = document.getElementById('foodNext');
const copyPlan = document.getElementById('copyPlan');
const restart = document.getElementById('restart');
const copyNotice = document.getElementById('copyNotice');
const activityMap = document.getElementById('activityMap');
const foodMap = document.getElementById('foodMap');

let step = 0;
let activeMonth = new Date();
activeMonth.setDate(1);

const state = {
  date: '',
  activity: null,
  food: null
};

function goTo(nextStep) {
  step = Math.max(0, Math.min(nextStep, screens.length - 1));
  screens.forEach((screen, index) => screen.classList.toggle('active', index === step));
  dots.forEach((dot, index) => dot.classList.toggle('active', index === Math.min(step, dots.length - 1)));

  if (step === 5) {
    document.getElementById('summaryDate').textContent = state.date || 'Not selected';
    document.getElementById('summaryActivity').textContent = state.activity?.value || 'Not selected';
    document.getElementById('summaryActivityArea').textContent = state.activity?.area || 'Not selected';
    document.getElementById('summaryFood').textContent = state.food?.value || 'Not selected';
    document.getElementById('summaryFoodArea').textContent = state.food?.area || 'Not selected';

    document.getElementById('summaryNote').textContent = `${state.activity?.note || ''} ${state.food?.note || ''} Remember to confirm trading hours or bookings before going.`.trim();

    activityMap.href = state.activity?.map || '#';
    foodMap.href = state.food?.map || '#';
  }
}

function formatDate(date) {
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function buildCalendar() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = activeMonth.getFullYear();
  const month = activeMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  monthLabel.textContent = activeMonth.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric'
  });

  dateGrid.innerHTML = '';

  for (let i = 0; i < firstDay; i++) {
    const spacer = document.createElement('span');
    dateGrid.appendChild(spacer);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = day;
    btn.disabled = date < today;

    if (state.date === formatDate(date)) {
      btn.classList.add('selected');
    }

    btn.addEventListener('click', () => {
      state.date = formatDate(date);
      dateNext.disabled = false;
      buildCalendar();
    });

    dateGrid.appendChild(btn);
  }
}

function setupChoiceGroup(groupId, stateKey, nextButton) {
  const group = document.getElementById(groupId);
  group.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-value]');
    if (!button) return;

    state[stateKey] = {
      value: button.dataset.value,
      area: button.dataset.area,
      note: button.dataset.note,
      map: button.dataset.map
    };

    group.querySelectorAll('button').forEach(btn => btn.classList.remove('selected'));
    button.classList.add('selected');
    nextButton.disabled = false;
  });
}

function moveNoButton() {
  const area = noBtn.closest('.playful-area');
  const bounds = area.getBoundingClientRect();
  const maxX = Math.max(0, bounds.width - noBtn.offsetWidth - 10);
  const maxY = Math.max(0, bounds.height - noBtn.offsetHeight - 10);
  noBtn.style.position = 'absolute';
  noBtn.style.left = `${Math.random() * maxX}px`;
  noBtn.style.top = `${Math.random() * maxY}px`;
}

yesBtn.addEventListener('click', () => goTo(1));
noBtn.addEventListener('mouseenter', moveNoButton);
noBtn.addEventListener('touchstart', (event) => {
  event.preventDefault();
  moveNoButton();
});
noBtn.addEventListener('click', moveNoButton);

nextButtons.forEach(button => button.addEventListener('click', () => goTo(step + 1)));

prevMonth.addEventListener('click', () => {
  activeMonth.setMonth(activeMonth.getMonth() - 1);
  buildCalendar();
});

nextMonth.addEventListener('click', () => {
  activeMonth.setMonth(activeMonth.getMonth() + 1);
  buildCalendar();
});

setupChoiceGroup('activityChoices', 'activity', activityNext);
setupChoiceGroup('foodChoices', 'food', foodNext);

copyPlan.addEventListener('click', async () => {
  const message = [
    `Our Orlando/Soweto date plan`,
    `Date: ${state.date}`,
    `Activity: ${state.activity?.value} (${state.activity?.area})`,
    `Food: ${state.food?.value} (${state.food?.area})`,
    `Activity map: ${state.activity?.map}`,
    `Food map: ${state.food?.map}`,
    `Note: Confirm trading hours or bookings before going.`
  ].join('\n');

  try {
    await navigator.clipboard.writeText(message);
    copyNotice.textContent = 'Copied. Now send it before they change their mind.';
  } catch {
    copyNotice.textContent = message;
  }
});

restart.addEventListener('click', () => {
  state.date = '';
  state.activity = null;
  state.food = null;
  dateNext.disabled = true;
  activityNext.disabled = true;
  foodNext.disabled = true;
  copyNotice.textContent = '';
  document.querySelectorAll('.selected').forEach(item => item.classList.remove('selected'));
  buildCalendar();
  goTo(0);
});

buildCalendar();
goTo(0);
