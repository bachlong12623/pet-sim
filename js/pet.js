const PET_TYPES = {
  cat: { emoji: '🐱', egg: '🥚', baby: '🐱', teen: '😺', adult: '😸', name: 'Mèo' },
  dog: { emoji: '🐶', egg: '🥚', baby: '🐶', teen: '🐕', adult: '🦮', name: 'Chó' },
  bunny: { emoji: '🐰', egg: '🥚', baby: '🐰', teen: '🐇', adult: '🐰', name: 'Thỏ' },
  dragon: { emoji: '🐉', egg: '🥚', baby: '🐲', teen: '🐉', adult: '🐉', name: 'Rồng' },
};

const STAGES = [
  { name: 'Trứng', minLevel: 1, key: 'egg' },
  { name: 'Sơ sinh', minLevel: 3, key: 'baby' },
  { name: 'Trẻ', minLevel: 6, key: 'teen' },
  { name: 'Trưởng thành', minLevel: 10, key: 'adult' },
];

const DECAY_RATES = {
  hunger: 2,
  happiness: 1.5,
  energy: 1,
  hygiene: 1.2,
};

const ACTIONS = {
  feed: {
    effects: { hunger: 30, happiness: 5 },
    cost: { energy: 0 },
    xp: 10,
    messages: ['Ngon quá! 😋', 'Ăn ngon miệng!', 'Yummy! 🍖'],
    cooldown: 3000,
  },
  play: {
    effects: { happiness: 25, energy: -15, hunger: -5 },
    xp: 15,
    messages: ['Vui quá! 🎾', 'Chơi thật vui!', 'Yeah! 🎉'],
    cooldown: 4000,
  },
  sleep: {
    effects: { energy: 40, happiness: 5 },
    xp: 8,
    messages: ['Zzz... 😴', 'Ngủ ngon...', '💤...'],
    cooldown: 8000,
    sleeping: true,
  },
  bath: {
    effects: { hygiene: 35, happiness: 10 },
    xp: 12,
    messages: ['Sạch sẽ rồi! ✨', 'Thơm tho!', '🛁 Sạch bóng!'],
    cooldown: 5000,
  },
  heal: {
    effects: { health: 30, happiness: -5 },
    xp: 5,
    messages: ['Khỏe rồi! 💊', 'Cảm ơn bạn!', 'Đỡ hơn nhiều!'],
    cooldown: 6000,
    requiresLowHealth: true,
  },
};

class Pet {
  constructor(type, name) {
    this.type = type;
    this.name = name || PET_TYPES[type].name;
    this.level = 1;
    this.xp = 0;
    this.xpToNext = 100;
    this.stats = {
      hunger: 80,
      happiness: 80,
      energy: 80,
      hygiene: 80,
      health: 100,
    };
    this.isSleeping = false;
    this.lastUpdate = Date.now();
    this.lastAction = {};
    this.totalPlayTime = 0;
    this.createdAt = Date.now();
  }

  getStage() {
    for (let i = STAGES.length - 1; i >= 0; i--) {
      if (this.level >= STAGES[i].minLevel) return STAGES[i];
    }
    return STAGES[0];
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
    if (this.isSleeping) return `${this.name} đang ngủ ngon...`;
    if (this.stats.health < 30) return `${this.name} đang bị ốm! Hãy chữa bệnh!`;
    if (this.stats.hunger < 20) return `${this.name} đói bụng rồi! Cho ăn đi!`;
    if (this.stats.happiness < 20) return `${this.name} buồn lắm... Chơi cùng đi!`;
    if (this.stats.energy < 20) return `${this.name} mệt quá... Cho ngủ đi!`;
    if (this.stats.hygiene < 20) return `${this.name} bẩn quá! Tắm cho bé đi!`;
    if (this.stats.happiness > 80) return `${this.name} rất vui! Tiếp tục chăm sóc nhé!`;
    return `${this.name} đang chờ bạn chăm sóc!`;
  }

  update(deltaMinutes) {
    if (this.isSleeping) {
      this.stats.energy = Math.min(100, this.stats.energy + DECAY_RATES.energy * 3 * deltaMinutes);
      if (this.stats.energy >= 90) {
        this.isSleeping = false;
      }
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
    if (actionName === 'play' && this.stats.energy < 10) return false;
    if (actionName === 'feed' && this.stats.hunger >= 95) return false;
    if (actionName === 'bath' && this.stats.hygiene >= 95) return false;
    if (this.isSleeping && actionName !== 'sleep') return false;

    return true;
  }

  performAction(actionName) {
    const action = ACTIONS[actionName];
    if (!action || !this.canPerformAction(actionName)) return null;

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

    const messages = action.messages;
    const message = messages[Math.floor(Math.random() * messages.length)];

    return { message, action: actionName, leveledUp };
  }

  addXP(amount) {
    this.xp += amount;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level++;
      this.xpToNext = Math.floor(100 * Math.pow(1.2, this.level - 1));
      return true;
    }
    return false;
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
    });
    return pet;
  }
}
