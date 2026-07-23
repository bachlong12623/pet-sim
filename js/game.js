const SAVE_KEY = 'pet-sim-save';
const SOUND_KEY = 'pet-sim-sound';
const TICK_INTERVAL = 30000;
const SAVE_VERSION = 2;

let pet = null;
let tickTimer = null;
let selectedType = null;
let activeCategory = 'care';
let soundOn = localStorage.getItem(SOUND_KEY) !== 'off';
let audioCtx = null;

const TONES = {
  action:  [523, 659],
  levelUp: [523, 659, 784],
  evolve:  [523, 659, 784, 1047],
  touch:   [440, 554],
  blocked: [220],
};

function playTone(freqs) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    freqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = now + i * 0.09;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  } catch {
    /* audio not available */
  }
}

function updateSoundButton() {
  const btn = $('#btn-sound');
  if (!btn) return;
  btn.textContent = soundOn ? '🔊' : '🔇';
  btn.setAttribute('aria-label', soundOn ? 'Tắt âm thanh' : 'Bật âm thanh');
}

function toggleSound() {
  soundOn = !soundOn;
  localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
  updateSoundButton();
  if (soundOn) playTone(TONES.touch);
}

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
  sprite.style.fontSize = `${5 * stage.size}rem`;
  // Toggle thay vì reset className để không xóa các animation đang chạy (bounce, evolve-flash)
  sprite.classList.toggle('sleeping', pet.isSleeping);
  sprite.classList.toggle('sick', !pet.isSleeping && pet.stats.health < 30);
  sprite.classList.toggle('happy', !pet.isSleeping && pet.stats.health >= 30 && pet.stats.happiness > 70);
  sprite.classList.toggle('elite-glow', stage.key === 'elite');

  const mood = $('#pet-mood');
  mood.textContent = pet.getMood();
  mood.classList.add('show');

  $('#status-message').textContent = pet.getStatusMessage();
  const area = $('#pet-area');
  area.classList.toggle('night', pet.isSleeping);
  area.style.background = pet.isSleeping ? '' : `linear-gradient(180deg, ${stage.color}33 0%, white 100%)`;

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

let lastAwayMinutes = 0;

function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    const data = parsed.pet || parsed;
    const loadedPet = Pet.fromJSON(data);

    // Tính thời gian vắng mặt TRƯỚC khi update (update sẽ ghi đè lastUpdate)
    const elapsed = (Date.now() - loadedPet.lastUpdate) / 60000;
    lastAwayMinutes = Math.max(0, Math.round(elapsed));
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
    playTone(TONES.blocked);
    showToast(pet.getActionBlockReason(actionName));
    return;
  }

  updateUI();
  saveGame();
  spawnParticles(result.particles);

  const sprite = $('#pet-sprite');
  if (result.evolved) {
    playTone(TONES.evolve);
    setTimeout(() => showEvolutionModal(result.prevStage, result.newStage), 300);
    showToast(`🌟 ${pet.name} tiến hóa thành ${STAGES.find((s) => s.key === result.newStage)?.name}!`, 4000);
    sprite.classList.add('evolve-flash');
    setTimeout(() => sprite.classList.remove('evolve-flash'), 1000);
  } else if (result.leveledUp) {
    playTone(TONES.levelUp);
    showToast(`🎉 ${pet.name} lên cấp ${pet.level}!`);
    sprite.classList.add('bounce');
    setTimeout(() => sprite.classList.remove('bounce'), 600);
  } else {
    playTone(TONES.action);
    showToast(result.message);
    if (['play', 'train', 'walk', 'sing'].includes(actionName)) {
      sprite.classList.add('bounce');
      setTimeout(() => sprite.classList.remove('bounce'), 600);
    }
  }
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
    updateUI();
    saveGame();
    spawnParticles(result.particles);
    if (!pet.isSleeping) playTone(TONES.touch);
    $('#pet-sprite').classList.add('bounce');
    setTimeout(() => $('#pet-sprite').classList.remove('bounce'), 500);
    showToast(result.message);
  });

  $('#btn-sound').addEventListener('click', toggleSound);
  updateSoundButton();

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
    showScreen('screen-game');
    renderActionTabs();
    renderActionButtons();
    updateUI();
    startTick();
    if (lastAwayMinutes > 1) {
      const hours = Math.floor(lastAwayMinutes / 60);
      const text = hours >= 1
        ? `Chào mừng trở lại! ${pet.name} đã nhớ bạn suốt ${hours} giờ! 💕`
        : `Chào mừng trở lại! Bạn vắng ${lastAwayMinutes} phút.`;
      showToast(text, 3500);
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

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* offline cache không khả dụng — game vẫn chạy bình thường */
    });
  });
}
