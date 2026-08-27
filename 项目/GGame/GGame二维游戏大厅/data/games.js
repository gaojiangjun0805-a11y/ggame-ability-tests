export const ABILITIES = [
  { key: 'space', name: '空间力', color: '#4aa8ff', icon: 'assets/abilities/space.png' },
  { key: 'logic', name: '推理力', color: '#a778ff', icon: 'assets/abilities/logic.png' },
  { key: 'memory', name: '记忆力', color: '#ffd166', icon: 'assets/abilities/memory.png' },
  { key: 'observe', name: '观察力', color: '#2ee6d6', icon: 'assets/abilities/observe.png' },
  { key: 'create', name: '创造力', color: '#ff7fca', icon: 'assets/abilities/create.png' },
  { key: 'calc', name: '计算力', color: '#75e06f', icon: 'assets/abilities/calc.png' }
];

export const GAMES = [
  {
    id: 'gcd',
    name: '公约数列',
    zone: 'calc',
    difficulty: '进阶',
    path: '../GGame游戏研发/游戏项目分支/连连看/公约数列.html',
    icon: 'assets/icons-small/gcd.png',
    desc: '连接数字，利用最大公约数连续消除。',
    abilities: { calc: 0.62, logic: 0.28, observe: 0.1 }
  },
  {
    id: 'black-white',
    name: '黑白迭代',
    zone: 'logic',
    difficulty: '入门',
    path: '../GGame游戏研发/游戏项目分支/黑白迭代/index.html',
    icon: 'assets/icons-small/black-white.png',
    desc: '点击格点迭代黑白状态，推理出目标图形。',
    abilities: { logic: 0.52, space: 0.28, observe: 0.2 }
  },
  {
    id: 'fold-color',
    name: '缤纷叠影',
    zone: 'space',
    difficulty: '高阶',
    path: '../GGame游戏研发/游戏项目分支/缤纷叠影/index.html',
    icon: 'assets/icons-small/fold-color.png',
    desc: '在折叠与颜色叠影中还原目标盘面。',
    abilities: { space: 0.58, logic: 0.28, observe: 0.14 }
  },
  {
    id: 'number-puzzle',
    name: '数字华容道',
    zone: 'space',
    difficulty: '进阶',
    path: '../GGame游戏研发/游戏项目分支/数字华容道/index.html',
    icon: 'assets/icons-small/number-puzzle.png',
    desc: '滑动数字块，复原 1 到 15 的顺序。',
    abilities: { space: 0.45, logic: 0.35, observe: 0.2 }
  },
  {
    id: 'nebula',
    name: '星云穿越',
    zone: 'logic',
    difficulty: '高阶',
    path: '../GGame游戏研发/游戏项目分支/星云穿越/index.html',
    icon: 'assets/icons-small/nebula.png',
    desc: '让星球穿越、碰撞、连锁清空。',
    abilities: { logic: 0.5, space: 0.32, observe: 0.18 }
  },
  {
    id: 'brush-world',
    name: '提笔乾坤',
    zone: 'create',
    difficulty: '进阶',
    path: '../GGame游戏研发/游戏项目分支/蜂巢一笔/index.html',
    icon: 'assets/icons-small/brush-world.png',
    desc: '一笔连格，构造每圈同色的路径。',
    abilities: { create: 0.42, space: 0.32, logic: 0.26 }
  },
  {
    id: 'sand-blocks',
    name: '沙画方块',
    zone: 'observe',
    difficulty: '进阶',
    path: '../GGame游戏研发/游戏项目分支/沙画方块/index.html',
    icon: 'assets/icons-small/sand-blocks.png',
    desc: '让方块化为沙粒，在堆积中寻找消除机会。',
    abilities: { observe: 0.42, space: 0.32, create: 0.26 }
  },
  {
    id: 'one-shutter',
    name: '一秒快门',
    zone: 'memory',
    difficulty: '进阶',
    path: '../GGame游戏研发/游戏项目分支/一秒快门/index.html',
    icon: 'assets/icons-small/one-shutter.png',
    desc: '快门一闪而过，记住黑格并在棋盘上复原。',
    abilities: { memory: 0.58, observe: 0.3, space: 0.12 }
  },
  {
    id: 'light-cruise',
    name: '光点巡航',
    zone: 'memory',
    difficulty: '进阶',
    path: '../GGame游戏研发/游戏项目分支/光点巡航/index.html',
    icon: 'assets/icons-small/light-cruise.png',
    desc: '记住金色光点的巡航路线，避开蓝色干扰点复现顺序。',
    abilities: { memory: 0.56, observe: 0.32, space: 0.12 }
  },
  {
    id: 'magic-wall-spot',
    name: '魔方墙找茬',
    zone: 'observe',
    difficulty: '高阶',
    path: '../GGame游戏研发/游戏项目分支/镜像裂隙/index.html',
    icon: 'assets/icons-small/magic-wall-spot.png',
    desc: '横屏观察两面同序魔方墙，找出右侧所有不同。',
    abilities: { observe: 0.66, space: 0.22, memory: 0.12 }
  },
  {
    id: 'snake-weave',
    name: '蛇阵织图',
    zone: 'observe',
    difficulty: '高阶',
    path: '../GGame游戏研发/游戏项目分支/结绳立方/index.html',
    icon: 'assets/icons-small/snake-weave.png',
    desc: '在满屏缠绕的蛇阵里寻找可抽出的蛇头，层层解开。',
    abilities: { observe: 0.58, logic: 0.26, space: 0.16 }
  },
  {
    id: 'tangshi',
    name: '唐诗华容道',
    zone: 'memory',
    difficulty: '进阶',
    path: '../GGame游戏研发/游戏项目分支/唐诗华容道/唐诗华容道.html',
    icon: 'assets/icons-small/tangshi.png',
    desc: '拼回唐诗句段，在诗词记忆中通关。',
    abilities: { memory: 0.58, space: 0.24, observe: 0.18 }
  },
  {
    id: 'hex-speed',
    name: '六边速滑',
    zone: 'observe',
    difficulty: '入门',
    path: '../GGame游戏研发/游戏项目分支/六边速滑/index.html',
    icon: 'assets/icons-small/hex-speed.png',
    desc: '在六边轨道里快速判断方向与时机。',
    abilities: { observe: 0.48, space: 0.34, logic: 0.18 }
  },
  {
    id: 'operator-factory',
    name: '算符工厂',
    zone: 'calc',
    difficulty: '进阶',
    path: '../GGame游戏研发/游戏项目分支/算符工厂/index.html',
    icon: 'assets/icons-small/operator-factory.png',
    desc: '选择流水线机器，把输入数加工成目标值。',
    abilities: { calc: 0.62, logic: 0.26, observe: 0.12 }
  },
  {
    id: 'rotate-array',
    name: '旋转数阵',
    zone: 'calc',
    difficulty: '高阶',
    path: '../GGame游戏研发/游戏项目分支/旋转数阵/index.html',
    icon: 'assets/icons-small/rotate-array.png',
    desc: '旋转数字结构，寻找数阵变化规律。',
    abilities: { calc: 0.45, logic: 0.35, space: 0.2 }
  },
  {
    id: 'calendar',
    name: '日历拼图',
    zone: 'logic',
    difficulty: '高阶',
    path: '../GGame游戏研发/游戏项目分支/日历拼图/index.html',
    icon: 'assets/icons-small/calendar.png',
    desc: '用有限拼块覆盖日历目标。',
    abilities: { logic: 0.42, space: 0.36, calc: 0.22 }
  },
  {
    id: 'arrow-field',
    name: '箭阵谜域',
    zone: 'space',
    difficulty: '进阶',
    path: '../GGame游戏研发/游戏项目分支/箭阵谜域/index.html',
    icon: 'assets/icons-small/arrow-field.png',
    desc: '观察箭头方向，在路径与空间中破阵。',
    abilities: { space: 0.46, logic: 0.34, observe: 0.2 }
  }
];

export function abilityByKey(key) {
  return ABILITIES.find(ability => ability.key === key) ?? null;
}

export function gamesForAbility(key) {
  return GAMES.filter(game => game.zone === key);
}

export function validateCatalog() {
  const errors = [];
  const keys = new Set(ABILITIES.map(ability => ability.key));
  const ids = new Set();

  for (const game of GAMES) {
    if (ids.has(game.id)) errors.push(`duplicate-id:${game.id}`);
    ids.add(game.id);

    if (!keys.has(game.zone)) {
      errors.push(`invalid-zone:${game.id}:${game.zone}`);
    }

    const total = Object.entries(game.abilities).reduce((sum, [key, weight]) => {
      if (!keys.has(key)) errors.push(`invalid-weight-key:${game.id}:${key}`);
      if (!Number.isFinite(weight) || weight <= 0) {
        errors.push(`invalid-weight:${game.id}:${key}`);
      }
      return sum + Number(weight || 0);
    }, 0);

    if (Math.abs(total - 1) >= 0.001) {
      errors.push(`invalid-weight-total:${game.id}:${total}`);
    }
  }

  return errors;
}
