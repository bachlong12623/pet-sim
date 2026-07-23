const PET_TYPES = {
  cat:    { name: 'Mèo',     emoji: '🐱', egg: '🥚', hatch: '🐣', baby: '🐱', teen: '😺', adult: '😸', elite: '🦁' },
  dog:    { name: 'Chó',     emoji: '🐶', egg: '🥚', hatch: '🐣', baby: '🐶', teen: '🐕', adult: '🦮', elite: '🐺' },
  bunny:  { name: 'Thỏ',     emoji: '🐰', egg: '🥚', hatch: '🐣', baby: '🐰', teen: '🐇', adult: '🐰', elite: '🐇' },
  dragon: { name: 'Rồng',    emoji: '🐉', egg: '🥚', hatch: '💫', baby: '🐲', teen: '🐉', adult: '🔥', elite: '👑' },
  penguin:{ name: 'Cánh cụt',emoji: '🐧', egg: '🥚', hatch: '🐣', baby: '🐧', teen: '🐧', adult: '🐧', elite: '❄️' },
  owl:    { name: 'Cú',      emoji: '🦉', egg: '🥚', hatch: '🐣', baby: '🐥', teen: '🦉', adult: '🦉', elite: '🌙' },
  fox:    { name: 'Cáo',     emoji: '🦊', egg: '🥚', hatch: '🐣', baby: '🦊', teen: '🦊', adult: '🦊', elite: '🔥' },
  bear:   { name: 'Gấu',     emoji: '🐻', egg: '🥚', hatch: '🐣', baby: '🐻', teen: '🐻', adult: '🐻', elite: '🧸' },
  unicorn:{ name: 'Kỳ lân',  emoji: '🦄', egg: '🥚', hatch: '✨', baby: '🦄', teen: '🦄', adult: '🦄', elite: '🌈' },
  turtle: { name: 'Rùa',     emoji: '🐢', egg: '🥚', hatch: '🐣', baby: '🐢', teen: '🐢', adult: '🐢', elite: '🏆' },
  hamster:{ name: 'Hamster', emoji: '🐹', egg: '🥚', hatch: '🐣', baby: '🐹', teen: '🐹', adult: '🐹', elite: '⭐' },
  panda:  { name: 'Gấu trúc',emoji: '🐼', egg: '🥚', hatch: '🐣', baby: '🐼', teen: '🐼', adult: '🐼', elite: '🎋' },
  phoenix:{ name: 'Phượng hoàng', emoji: '🔥', egg: '🥚', hatch: '💫', baby: '🐣', teen: '🦅', adult: '🔥', elite: '🌟' },
  fish:   { name: 'Cá',      emoji: '🐠', egg: '🥚', hatch: '💧', baby: '🐟', teen: '🐠', adult: '🐡', elite: '🐬' },
};

const STAGES = [
  { name: 'Trứng',        minLevel: 1,  key: 'egg',   size: 0.7,  color: '#dfe6e9' },
  { name: 'Đang nở',      minLevel: 2,  key: 'hatch', size: 0.85, color: '#ffeaa7' },
  { name: 'Sơ sinh',      minLevel: 4,  key: 'baby',  size: 1.0,  color: '#fab1a0' },
  { name: 'Trẻ',          minLevel: 7,  key: 'teen',  size: 1.15, color: '#81ecec' },
  { name: 'Trưởng thành', minLevel: 12, key: 'adult', size: 1.3,  color: '#a29bfe' },
  { name: 'Huyền thoại',  minLevel: 18, key: 'elite', size: 1.5,  color: '#fdcb6e' },
];

const ACTION_CATEGORIES = {
  care:    { label: 'Chăm sóc', icon: '💚' },
  play:    { label: 'Vui chơi', icon: '🎮' },
  special: { label: 'Đặc biệt', icon: '✨' },
};

const ACTIONS = {
  feed: {
    category: 'care', icon: '🍖', label: 'Cho ăn',
    effects: { hunger: 30, happiness: 5 },
    xp: 10, cooldown: 3000,
    messages: ['Ngon quá! 😋', 'Ăn ngon miệng!', 'Yummy! 🍖'],
    particles: ['🍖', '😋', '✨'],
  },
  treat: {
    category: 'care', icon: '🍰', label: 'Bánh ngọt',
    effects: { hunger: 15, happiness: 25 },
    xp: 18, cooldown: 8000,
    messages: ['Bánh ngon tuyệt! 🍰', 'Yummy yummy!', 'Ngọt ngào quá!'],
    particles: ['🍰', '🎂', '💕'],
    minStage: 'baby',
  },
  bath: {
    category: 'care', icon: '🛁', label: 'Tắm',
    effects: { hygiene: 35, happiness: 10 },
    xp: 12, cooldown: 5000,
    messages: ['Sạch sẽ rồi! ✨', 'Thơm tho!', '🛁 Sạch bóng!'],
    particles: ['🫧', '💧', '✨'],
  },
  heal: {
    category: 'care', icon: '💊', label: 'Chữa',
    effects: { health: 30, happiness: -5 },
    xp: 5, cooldown: 6000,
    messages: ['Khỏe rồi! 💊', 'Cảm ơn bạn!', 'Đỡ hơn nhiều!'],
    particles: ['💊', '❤️', '✨'],
    requiresLowHealth: true,
  },
  sleep: {
    category: 'care', icon: '😴', label: 'Ngủ',
    effects: { energy: 40, happiness: 5 },
    xp: 8, cooldown: 8000,
    messages: ['Zzz... 😴', 'Ngủ ngon...', '💤...'],
    particles: ['💤', '🌙', '⭐'],
    sleeping: true,
  },
  play: {
    category: 'play', icon: '🎾', label: 'Chơi',
    effects: { happiness: 25, energy: -15, hunger: -5 },
    xp: 15, cooldown: 4000,
    messages: ['Vui quá! 🎾', 'Chơi thật vui!', 'Yeah! 🎉'],
    particles: ['🎾', '🎉', '⭐'],
    minStage: 'baby',
  },
  walk: {
    category: 'play', icon: '🚶', label: 'Đi dạo',
    effects: { happiness: 18, energy: -12, hygiene: -8, hunger: -8 },
    xp: 20, cooldown: 7000,
    messages: ['Không khí trong lành! 🌳', 'Đi dạo vui quá!', 'Thích quá! 🌸'],
    particles: ['🌳', '🌸', '🦋'],
    minStage: 'teen',
  },
  train: {
    category: 'play', icon: '🏋️', label: 'Luyện tập',
    effects: { happiness: 12, energy: -25, hunger: -10, health: 5 },
    xp: 30, cooldown: 10000,
    messages: ['Mạnh hơn rồi! 💪', 'Luyện tập thành công!', 'Yeah! 💪'],
    particles: ['💪', '🔥', '⭐'],
    minStage: 'teen',
  },
  sing: {
    category: 'play', icon: '🎵', label: 'Hát',
    effects: { happiness: 20, energy: -8 },
    xp: 14, cooldown: 5000,
    messages: ['La la la~ 🎵', 'Hát hay quá!', '♪♫♪'],
    particles: ['🎵', '🎶', '💕'],
    minStage: 'baby',
  },
  pet: {
    category: 'play', icon: '🤗', label: 'Vuốt ve',
    effects: { happiness: 12, energy: 3 },
    xp: 8, cooldown: 2000,
    messages: ['Purrr~ 💕', 'Thích được vuốt ve!', 'Hehe~ 😊'],
    particles: ['💕', '✨', '😊'],
  },
  photo: {
    category: 'special', icon: '📸', label: 'Chụp ảnh',
    effects: { happiness: 15 },
    xp: 10, cooldown: 6000,
    messages: ['Cheese! 📸', 'Ảnh đẹp quá!', 'Say cheese! ✨'],
    particles: ['📸', '✨', '⭐'],
    minStage: 'baby',
  },
  gift: {
    category: 'special', icon: '🎁', label: 'Tặng quà',
    effects: { happiness: 30, hunger: 10 },
    xp: 25, cooldown: 30000,
    messages: ['Quà tuyệt vời! 🎁', 'Cảm ơn bạn nhiều!', 'Yay! 🎉'],
    particles: ['🎁', '🎉', '💎'],
    minStage: 'teen',
  },
  magic: {
    category: 'special', icon: '🔮', label: 'Phép thuật',
    effects: { happiness: 20, health: 15, energy: 15, hygiene: 15 },
    xp: 35, cooldown: 45000,
    messages: ['Phép thuật thành công! ✨', 'Kỳ diệu quá!', 'Wow! 🔮'],
    particles: ['✨', '🔮', '🌟'],
    minStage: 'adult',
  },
  meditate: {
    category: 'special', icon: '🧘', label: 'Thiền',
    effects: { happiness: 10, energy: 20, health: 10 },
    xp: 15, cooldown: 12000,
    messages: ['Tĩnh lặng... 🧘', 'Cảm thấy bình yên', 'Om... ✨'],
    particles: ['🧘', '✨', '🕊️'],
    minStage: 'adult',
  },
};

const STAGE_ORDER = STAGES.map((s) => s.key);

const DECAY_RATES = {
  hunger: 2,
  happiness: 1.5,
  energy: 1,
  hygiene: 1.2,
};

const PET_GREETINGS = [
  'Chào bạn! 💕', 'Nhớ bạn lắm!', 'Hôm nay vui quá!',
  'Bạn là bạn tốt nhất!', 'Muốn chơi cùng không?', 'Yêu bạn nhiều! ❤️',
];

class Pet {
  constructor(type, name) {
    this.type = type;
    this.name = name || PET_TYPES[type].name;
    this.level = 1;
    this.xp = 0;
    this.xpToNext = 100;
    this.stats = { hunger: 80, happiness: 80, energy: 80, hygiene: 80, health: 100 };
    this.isSleeping = false;
    this.lastUpdate = Date.now();
    this.lastAction = {};
    this.totalPlayTime = 0;
    this.createdAt = Date.now();
    this.actionCount = 0;
    this.previousStageKey = 'egg';
  }

  getStage() {
    for (let i = STAGES.length - 1; i >= 0; i--) {
      if (this.level >= STAGES[i].minLevel) return STAGES[i];
    }
    return STAGES[0];
  }

  getNextStage() {
    const current = this.getStage();
    const idx = STAGES.findIndex((s) => s.key === current.key);
    return idx < STAGES.length - 1 ? STAGES[idx + 1] : null;
  }

  getStageIndex(key) {
    return STAGE_ORDER.indexOf(key);
  }

  hasMinStage(minStageKey) {
    if (!minStageKey) return true;
    return this.getStageIndex(this.getStage().key) >= this.getStageIndex(minStageKey);
  }

  getSprite() {
    const stage = this.getStage();
    const petData = PET_TYPES[this.type];
    if (this.isSleeping) return '😴';
    if (this.stats.health < 30) return '🤒';
    return petData[stage.key] || petData.emoji;
  }

  getMood() {
    if (this.isSleeping) return '💤';
    if (this.stats.health < 30) return '🤒';
    if (this.stats.hunger < 20) return '😫';
    if (this.stats.happiness < 20) return '😢';
    if (this.stats.energy < 20) return '😩';
    if (this.stats.hygiene < 20) return '🤢';
    if (this.stats.happiness > 80 && this.stats.hunger > 60) return '😄';
    return '🙂';
  }

  getStatusMessage() {
    const stage = this.getStage();
    if (this.isSleeping) return `${this.name} đang ngủ ngon...`;
    if (this.stats.health < 30) return `${this.name} đang bị ốm! Hãy chữa bệnh!`;
    if (this.stats.hunger < 20) return `${this.name} đói bụng rồi! Cho ăn đi!`;
    if (this.stats.happiness < 20) return `${this.name} buồn lắm... Chơi cùng đi!`;
    if (this.stats.energy < 20) return `${this.name} mệt quá... Cho ngủ đi!`;
    if (this.stats.hygiene < 20) return `${this.name} bẩn quá! Tắm cho bé đi!`;
    if (stage.key === 'elite') return `${this.name} — Huyền thoại sống! Bạn nuôi dưỡng tuyệt vời!`;
    if (this.stats.happiness > 80) return `${this.name} rất vui! Giai đoạn: ${stage.name}`;
    return `${this.name} đang chờ bạn chăm sóc! (${stage.name})`;
  }

  update(deltaMinutes) {
    if (this.isSleeping) {
      this.stats.energy = Math.min(100, this.stats.energy + DECAY_RATES.energy * 3 * deltaMinutes);
      if (this.stats.energy >= 90) this.isSleeping = false;
      this.lastUpdate = Date.now();
      return;
    }

    for (const [stat, rate] of Object.entries(DECAY_RATES)) {
      this.stats[stat] = Math.max(0, this.stats[stat] - rate * deltaMinutes);
    }

    if (this.stats.hunger < 15 || this.stats.hygiene < 15 || this.stats.happiness < 10) {
      this.stats.health = Math.max(0, this.stats.health - 1.5 * deltaMinutes);
    } else if (this.stats.hunger > 50 && this.stats.hygiene > 50 && this.stats.happiness > 50) {
      this.stats.health = Math.min(100, this.stats.health + 0.5 * deltaMinutes);
    }

    this.totalPlayTime += deltaMinutes * 60000;
    this.lastUpdate = Date.now();
  }

  canPerformAction(actionName) {
    const action = ACTIONS[actionName];
    if (!action) return false;

    const lastTime = this.lastAction[actionName] || 0;
    if (Date.now() - lastTime < action.cooldown) return false;

    if (action.requiresLowHealth && this.stats.health >= 50) return false;
    if (action.minStage && !this.hasMinStage(action.minStage)) return false;
    if (actionName === 'play' && this.stats.energy < 10) return false;
    if (actionName === 'train' && this.stats.energy < 20) return false;
    if (actionName === 'walk' && this.stats.energy < 15) return false;
    if (actionName === 'feed' && this.stats.hunger >= 95) return false;
    if (actionName === 'treat' && this.stats.hunger >= 90) return false;
    if (actionName === 'bath' && this.stats.hygiene >= 95) return false;
    if (this.isSleeping && actionName !== 'sleep') return false;

    return true;
  }

  getActionBlockReason(actionName) {
    const action = ACTIONS[actionName];
    if (!action) return 'Không có hành động này';
    if (action.minStage && !this.hasMinStage(action.minStage)) {
      const stage = STAGES.find((s) => s.key === action.minStage);
      return `Cần giai đoạn ${stage?.name || action.minStage}`;
    }
    if (action.requiresLowHealth && this.stats.health >= 50) return 'Thú cưng không bị ốm';
    if (this.isSleeping) return 'Thú đang ngủ';
    const lastTime = this.lastAction[actionName] || 0;
    const remaining = action.cooldown - (Date.now() - lastTime);
    if (remaining > 0) return `Chờ ${Math.ceil(remaining / 1000)}s`;
    if (actionName === 'feed' && this.stats.hunger >= 95) return 'Không đói';
    if (actionName === 'treat' && this.stats.hunger >= 90) return 'Không đói';
    if (actionName === 'bath' && this.stats.hygiene >= 95) return 'Đã sạch';
    if (actionName === 'play' && this.stats.energy < 10) return 'Quá mệt';
    if (actionName === 'walk' && this.stats.energy < 15) return 'Quá mệt';
    if (actionName === 'train' && this.stats.energy < 20) return 'Quá mệt';
    return 'Chưa thể thực hiện';
  }

  performAction(actionName) {
    const action = ACTIONS[actionName];
    if (!action || !this.canPerformAction(actionName)) return null;

    const prevStage = this.getStage().key;

    if (action.sleeping) {
      this.isSleeping = true;
    } else if (this.isSleeping) {
      this.isSleeping = false;
    }

    for (const [stat, change] of Object.entries(action.effects)) {
      this.stats[stat] = Math.max(0, Math.min(100, this.stats[stat] + change));
    }

    const leveledUp = this.addXP(action.xp);
    this.lastAction[actionName] = Date.now();
    this.lastUpdate = Date.now();
    this.actionCount++;

    const newStage = this.getStage().key;
    const evolved = prevStage !== newStage;

    const message = action.messages[Math.floor(Math.random() * action.messages.length)];

    return {
      message,
      action: actionName,
      leveledUp,
      evolved,
      prevStage,
      newStage,
      particles: action.particles || ['✨'],
    };
  }

  addXP(amount) {
    this.xp += amount;
    let leveled = false;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level++;
      this.xpToNext = Math.floor(100 * Math.pow(1.2, this.level - 1));
      leveled = true;
    }
    return leveled;
  }

  petTouch() {
    if (this.isSleeping) return { message: `${this.name} đang ngủ... shhh! 🤫`, particles: ['💤'] };
    this.stats.happiness = Math.min(100, this.stats.happiness + 3);
    const greeting = PET_GREETINGS[Math.floor(Math.random() * PET_GREETINGS.length)];
    return { message: `${this.name}: "${greeting}"`, particles: ['💕', '✨'] };
  }

  isAlive() {
    return this.stats.health > 0;
  }

  toJSON() {
    return {
      type: this.type,
      name: this.name,
      level: this.level,
      xp: this.xp,
      xpToNext: this.xpToNext,
      stats: { ...this.stats },
      isSleeping: this.isSleeping,
      lastUpdate: this.lastUpdate,
      lastAction: { ...this.lastAction },
      totalPlayTime: this.totalPlayTime,
      createdAt: this.createdAt,
      actionCount: this.actionCount,
      previousStageKey: this.getStage().key,
    };
  }

  static fromJSON(data) {
    const pet = new Pet(data.type, data.name);
    Object.assign(pet, {
      level: data.level,
      xp: data.xp,
      xpToNext: data.xpToNext,
      stats: { ...data.stats },
      isSleeping: data.isSleeping,
      lastUpdate: data.lastUpdate,
      lastAction: data.lastAction || {},
      totalPlayTime: data.totalPlayTime || 0,
      createdAt: data.createdAt || Date.now(),
      actionCount: data.actionCount || 0,
      previousStageKey: data.previousStageKey || 'egg',
    });
    return pet;
  }
}
