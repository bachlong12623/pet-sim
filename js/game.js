const SAVE_KEY = 'pet-sim-save';
const TICK_INTERVAL = 30000;
const SAVE_VERSION = 2;

let pet = null;
let tickTimer = null;
let selectedType = null;
let activeCategory = 'care';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function showScreen(id) {
  $$('.screen').forEach((s) => s.classList.remove('active'));
  $(`#${id}`).classList.add('active');
}

function showToast(message, duration = 2500) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

function getStatClass(value) {
  if (value > 60) return 'good';
  if (value > 30) return 'mid';
  return 'low';
}

function renderPetChoices() {
  const container = $('#pet-choices');
  container.innerHTML = Object.entries(PET_TYPES).map(([key, data]) => `
    <button class="pet-choice" data-pet="${key}">
      <span class="pet-emoji">${data.emoji}</span>
      <span class="pet-name">${data.name}</span>
    </button>
  `).join('');
}

function renderActionTabs() {
  const tabs = $('#action-tabs');
  tabs.innerHTML = Object.entries(ACTION_CATEGORIES).map(([key, cat]) => `
    <button class="action-tab ${key === activeCategory ? 'active' : ''}" data-category="${key}">
      <span>${cat.icon}</span>
      <span>${cat.label}</span>
    </button>
  `).join('');

  tabs.querySelectorAll('.action-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCategory = tab.dataset.category;
      renderActionTabs();
      renderActionButtons();
    });
  });
}

function renderActionButtons() {
  const panel = $('#action-buttons');
  const actions = Object.entries(ACTIONS).filter(([, a]) => a.category === activeCategory);

  panel.innerHTML = actions.map(([key, action]) => {
    const locked = pet && action.minStage && !pet.hasMinStage(action.minStage);
    const stage = locked ? STAGES.find((s) => s.key === action.minStage) : null;
    return `
      <button class="action-btn ${locked ? 'locked' : ''}" data-action="${key}" title="${locked ? `Cần: ${stage?.name}` : action.label}">
        <span class="action-icon">${action.icon}</span>
        <span class="action-label">${action.label}</span>
        ${locked ? '<span class="lock-badge">🔒</span>' : ''}
      </button>
    `;
  }).join('') + `
    <button class="action-btn action-btn-danger" data-action="reset" title="Bắt đầu lại">
      <span class="action-icon">🔄</span>
      <span class="action-label">Mới</span>
    </button>
  `;

  panel.querySelectorAll('.action-btn').forEach((btn) => {
    btn.addEventListener('click', () => handleAction(btn.dataset.action));
  });

  updateActionStates();
}

function updateActionStates() {
  if (!pet) return;
  $$('.action-btn[data-action]').forEach((btn) => {
    const action = btn.dataset.action;
    if (action === 'reset') return;
    const locked = ACTIONS[action]?.minStage && !pet.hasMinStage(ACTIONS[action].minStage);
    btn.disabled = locked || !pet.canPerformAction(action);
  });
}

function renderEvolutionBar() {
  if (!pet) return;
  const container = $('#evolution-bar');
  const currentStage = pet.getStage();
  const nextStage = pet.getNextStage();

  container.innerHTML = STAGES.map((stage) => {
    const reached = pet.level >= stage.minLevel;
    const isCurrent = stage.key === currentStage.key;
    const petData = PET_TYPES[pet.type];
    return `
      <div class="evo-step ${reached ? 'reached' : ''} ${isCurrent ? 'current' : ''}" title="${stage.name} (Lv.${stage.minLevel})">
        <span class="evo-emoji">${reached ? (petData[stage.key] || '🥚') : '❓'}</span>
        <span class="evo-label">${stage.name}</span>
      </div>
    `;
  }).join('');

  if (nextStage) {
    const levelsLeft = nextStage.minLevel - pet.level;
    $('#evo-progress-text').textContent = levelsLeft > 0
      ? `Còn ${levelsLeft} cấp để tiến hóa → ${nextStage.name}`
      : `Sắp tiến hóa thành ${nextStage.name}!`;
  } else {
    $('#evo-progress-text').textContent = '🏆 Đã đạt giai đoạn Huyền thoại!';
  }
}

function spawnParticles(emojis) {
  const container = $('#pet-container');
  emojis.forEach((emoji, i) => {
    const el = document.createElement('span');
    el.className = 'particle';
    el.textContent = emoji;
    el.style.left = `${30 + Math.random() * 40}%`;
    el.style.animationDelay = `${i * 0.15}s`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  });
}

function showEvolutionModal(prevStage, newStage) {
  const petData = PET_TYPES[pet.type];
  const stageInfo = STAGES.find((s) => s.key === newStage);
  const modal = $('#evolution-modal');
  $('#evo-modal-title').textContent = '✨ Tiến hóa thành công!';
  $('#evo-modal-from').textContent = STAGES.find((s) => s.key === prevStage)?.name || '';
  $('#evo-modal-to').textContent = stageInfo?.name || '';
  $('#evo-modal-sprite').textContent = petData[newStage] || petData.emoji;
  modal.classList.add('show');
}

function closeEvolutionModal() {
  $('#evolution-modal').classList.remove('show');
}

function updateUI() {
  if (!pet) return;

  const petData = PET_TYPES[pet.type];
  const stage = pet.getStage();

  $('#display-name').textContent = pet.name;
  $('#pet-type-badge').textContent = petData.emoji;
  $('#pet-stage').textContent = stage.name;
  $('#pet-level').textContent = `Lv.${pet.level}`;

  const sprite = $('#pet-sprite');
  sprite.textContent = pet.getSprite();
  sprite.className = 'pet-sprite';
  sprite.style.fontSize = `${5 * stage.size}rem`;
  if (pet.isSleeping) sprite.classList.add('sleeping');
  else if (pet.stats.health < 30) sprite.classList.add('sick');
  else if (pet.stats.happiness > 70) sprite.classList.add('happy');
  if (stage.key === 'elite') sprite.classList.add('elite-glow');

  const mood = $('#pet-mood');
  mood.textContent = pet.getMood();
  mood.classList.add('show');

  $('#status-message').textContent = pet.getStatusMessage();
  $('#pet-area').style.background = `linear-gradient(180deg, ${stage.color}33 0%, white 100%)`;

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

  renderEvolutionBar();
  updateActionStates();
}

function saveGame() {
  if (!pet) return;
  localStorage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, pet: pet.toJSON() }));
}

function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    const data = parsed.pet || parsed;
    const loadedPet = Pet.fromJSON(data);

    const elapsed = (Date.now() - loadedPet.lastUpdate) / 60000;
    if (elapsed > 0) loadedPet.update(Math.min(elapsed, 120));

    return loadedPet;
  } catch {
    localStorage.removeItem(SAVE_KEY);
    return null;
  }
}

function startGame(type, name) {
  pet = new Pet(type, name);
  activeCategory = 'care';
  showScreen('screen-game');
  renderActionTabs();
  renderActionButtons();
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
    if (confirm('Bạn có chắc muốn bắt đầu lại? Tiến trình sẽ bị xóa!')) resetGame();
    return;
  }

  const result = pet.performAction(actionName);
  if (!result) {
    showToast(pet.getActionBlockReason(actionName));
    return;
  }

  spawnParticles(result.particles);

  if (result.evolved) {
    setTimeout(() => showEvolutionModal(result.prevStage, result.newStage), 300);
    showToast(`🌟 ${pet.name} tiến hóa thành ${STAGES.find((s) => s.key === result.newStage)?.name}!`, 4000);
    $('#pet-sprite').classList.add('evolve-flash');
    setTimeout(() => $('#pet-sprite').classList.remove('evolve-flash'), 1000);
  } else if (result.leveledUp) {
    showToast(`🎉 ${pet.name} lên cấp ${pet.level}!`);
    $('#pet-sprite').classList.add('bounce');
  } else {
    showToast(result.message);
    if (['play', 'train', 'walk', 'sing'].includes(actionName)) {
      $('#pet-sprite').classList.add('bounce');
    }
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
  renderPetChoices();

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
  $('#pet-sprite').addEventListener('click', () => {
    if (!pet) return;
    const result = pet.petTouch();
    spawnParticles(result.particles);
    $('#pet-sprite').classList.add('bounce');
    setTimeout(() => $('#pet-sprite').classList.remove('bounce'), 500);
    showToast(result.message);
    updateUI();
    saveGame();
  });

  $('#evo-modal-close').addEventListener('click', closeEvolutionModal);
  $('#evolution-modal').addEventListener('click', (e) => {
    if (e.target === $('#evolution-modal')) closeEvolutionModal();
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
    renderActionTabs();
    renderActionButtons();
    updateUI();
    startTick();
    if (awayMinutes > 1) showToast(`Chào mừng trở lại! Bạn vắng ${awayMinutes} phút.`);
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
