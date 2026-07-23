const SAVE_KEY = 'pet-sim-save';
const TICK_INTERVAL = 30000;

let pet = null;
let tickTimer = null;
let selectedType = null;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function showScreen(id) {
  $$('.screen').forEach((s) => s.classList.remove('active'));
  $(`#${id}`).classList.add('active');
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function getStatClass(value) {
  if (value > 60) return 'good';
  if (value > 30) return 'mid';
  return 'low';
}

function updateUI() {
  if (!pet) return;

  const petData = PET_TYPES[pet.type];

  $('#display-name').textContent = pet.name;
  $('#pet-type-badge').textContent = petData.emoji;
  $('#pet-stage').textContent = pet.getStage().name;
  $('#pet-level').textContent = `Lv.${pet.level}`;

  const sprite = $('#pet-sprite');
  sprite.textContent = pet.getSprite();
  sprite.className = 'pet-sprite';
  if (pet.isSleeping) sprite.classList.add('sleeping');
  else if (pet.stats.health < 30) sprite.classList.add('sick');
  else if (pet.stats.happiness > 70) sprite.classList.add('happy');

  const mood = $('#pet-mood');
  mood.textContent = pet.getMood();
  mood.classList.add('show');

  $('#status-message').textContent = pet.getStatusMessage();

  for (const stat of ['hunger', 'happiness', 'energy', 'hygiene', 'health']) {
    const value = Math.round(pet.stats[stat]);
    const bar = $(`#bar-${stat}`);
    bar.style.width = `${value}%`;
    bar.className = `stat-fill ${getStatClass(value)}`;
    $(`#val-${stat}`).textContent = value;
  }

  const xpPercent = (pet.xp / pet.xpToNext) * 100;
  $('#bar-xp').style.width = `${xpPercent}%`;
  $('#xp-text').textContent = `${pet.xp} / ${pet.xpToNext} XP`;

  $$('.action-btn[data-action]').forEach((btn) => {
    const action = btn.dataset.action;
    if (action === 'reset') return;
    btn.disabled = !pet.canPerformAction(action);
  });
}

function saveGame() {
  if (!pet) return;
  localStorage.setItem(SAVE_KEY, JSON.stringify(pet.toJSON()));
}

function loadGame() {
  const data = localStorage.getItem(SAVE_KEY);
  if (!data) return null;

  try {
    const parsed = JSON.parse(data);
    const loadedPet = Pet.fromJSON(parsed);

    const elapsed = (Date.now() - loadedPet.lastUpdate) / 60000;
    if (elapsed > 0) {
      loadedPet.update(Math.min(elapsed, 120));
    }

    return loadedPet;
  } catch {
    localStorage.removeItem(SAVE_KEY);
    return null;
  }
}

function startGame(type, name) {
  pet = new Pet(type, name);
  showScreen('screen-game');
  updateUI();
  saveGame();
  startTick();
}

function startTick() {
  if (tickTimer) clearInterval(tickTimer);
  tickTimer = setInterval(() => {
    if (!pet) return;
    pet.update(0.5);
    if (!pet.isAlive()) {
      showToast(`${pet.name} đã qua đời... Hãy nuôi thú mới!`);
      setTimeout(resetGame, 2000);
      return;
    }
    updateUI();
    saveGame();
  }, TICK_INTERVAL);
}

function handleAction(actionName) {
  if (!pet) return;

  if (actionName === 'reset') {
    if (confirm('Bạn có chắc muốn bắt đầu lại? Tiến trình sẽ bị xóa!')) {
      resetGame();
    }
    return;
  }

  const result = pet.performAction(actionName);
  if (!result) {
    showToast('Chưa thể thực hiện hành động này!');
    return;
  }

  if (result.leveledUp) {
    showToast(`🎉 ${pet.name} lên cấp ${pet.level}!`);
    $('#pet-sprite').classList.add('bounce');
  } else {
    showToast(result.message);
    if (actionName === 'play') $('#pet-sprite').classList.add('bounce');
  }

  updateUI();
  saveGame();
}

function resetGame() {
  if (tickTimer) clearInterval(tickTimer);
  localStorage.removeItem(SAVE_KEY);
  pet = null;
  selectedType = null;
  $('#pet-name-input').value = '';
  $$('.pet-choice').forEach((c) => c.classList.remove('selected'));
  $('#btn-start').disabled = true;
  showScreen('screen-select');
}

function initSelectScreen() {
  $$('.pet-choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.pet-choice').forEach((c) => c.classList.remove('selected'));
      btn.classList.add('selected');
      selectedType = btn.dataset.pet;
      checkStartReady();
    });
  });

  $('#pet-name-input').addEventListener('input', checkStartReady);

  $('#btn-start').addEventListener('click', () => {
    const name = $('#pet-name-input').value.trim() || PET_TYPES[selectedType].name;
    startGame(selectedType, name);
  });
}

function checkStartReady() {
  $('#btn-start').disabled = !selectedType;
}

function initGameScreen() {
  $$('.action-btn').forEach((btn) => {
    btn.addEventListener('click', () => handleAction(btn.dataset.action));
  });

  $('#pet-sprite').addEventListener('click', () => {
    if (!pet) return;
    $('#pet-sprite').classList.add('bounce');
    setTimeout(() => $('#pet-sprite').classList.remove('bounce'), 500);
    showToast(`${pet.name} nói: "Chào bạn! 💕"`);
  });
}

function init() {
  initSelectScreen();
  initGameScreen();

  const saved = loadGame();
  if (saved && saved.isAlive()) {
    pet = saved;
    const awayMinutes = Math.round((Date.now() - saved.lastUpdate) / 60000);
    showScreen('screen-game');
    updateUI();
    startTick();
    if (awayMinutes > 1) {
      showToast(`Chào mừng trở lại! Bạn vắng ${awayMinutes} phút.`);
    }
  }
}

document.addEventListener('DOMContentLoaded', init);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && pet) {
    const elapsed = (Date.now() - pet.lastUpdate) / 60000;
    if (elapsed > 0.5) {
      pet.update(Math.min(elapsed, 120));
      updateUI();
      saveGame();
    }
  }
});

window.addEventListener('beforeunload', saveGame);
