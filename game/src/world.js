// world.js — the game's state: Mara, the lighthouse, the puzzle chain and the hotspots.
// One clear job: hold the world and decide what a click on a hotspot does.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const GROUND_Y = 500;

export const HOTSPOTS = [
  { id: 'door', x: 618, y: 330, w: 116, h: 170, label: '生锈的灯塔门', short: '灯塔门' },
  { id: 'mat', x: 626, y: 502, w: 100, h: 22, label: '门垫', short: '门垫' },
  { id: 'crate', x: 868, y: 420, w: 118, h: 80, label: '木箱 · 油壶', short: '油壶' },
  { id: 'gull', x: 1004, y: 200, w: 96, h: 84, label: '海鸥 · 阿鸥', short: '海鸥' },
  { id: 'lamp', x: 640, y: 58, w: 76, h: 92, label: '灯室窗', short: '灯室' },
];

export function createWorld() {
  return {
    time: 0,
    fixedTime: null, // set by shots.js: a deterministic clock for screenshots
    maraX: 428,
    maraTargetX: 428,
    maraFacing: 1,
    walking: false,
    pendingAction: null, // hotspot id to act on once Mara arrives
    walkNote: '',
    flags: {
      talkedGull: false,
      hasKey: false,
      doorOpen: false,
      hasOil: false,
      lampFueled: false,
      lampLit: false,
      won: false,
    },
    inventory: [], // item ids in order: 'key', 'oil'
    selected: null, // selected inventory item id, or null
    dialogue: { speaker: '', text: '', visible: false },
    toast: '',
  };
}

export function addItem(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function objectiveText(world) {
  const f = world.flags;
  if (f.won) return '✓ 灯亮了，黎明来了';
  if (f.lampFueled) return '目标：点亮灯室的灯';
  if (f.doorOpen) return '目标：取油壶，给灯加油';
  if (f.hasKey) return '目标：用钥匙打开灯塔门';
  if (f.talkedGull) return '目标：找找门垫下面';
  return '目标：问问栏杆上的海鸥';
}

/** The verb the cursor shows for a hotspot right now — the game answers at once. */
export function hotspotVerb(world, id) {
  const f = world.flags;
  switch (id) {
    case 'door': return f.doorOpen ? '进塔看看' : (f.hasKey ? '用钥匙开门' : '推一推（锁着）');
    case 'mat': return f.hasKey ? '看看门垫' : '掀开门垫';
    case 'crate': return f.hasOil ? '看看木箱' : '拿起油壶';
    case 'gull': return '和阿鸥说话';
    case 'lamp': return f.lampFueled ? '点灯！' : (f.hasOil ? '给灯加油' : '看看灯室');
    default: return '看看';
  }
}

function walkTo(world, x, actionId) {
  world.maraTargetX = Math.max(60, Math.min(1220, x));
  world.pendingAction = actionId;
  world.walking = true;
}

/** Click a hotspot: Mara walks over (fast), then the action runs. Immediate feedback first. */
export function clickHotspot(world, id, dialogue) {
  const f = world.flags;
  if (f.won) return;
  const spot = HOTSPOTS.find((h) => h.id === id);
  if (!spot) return;
  // Using a selected inventory item on a hotspot takes priority over the default action.
  if (world.selected) {
    const used = useItemOn(world, world.selected, id, dialogue);
    if (used) { world.selected = null; return; }
  }
  world.walkNote = hotspotVerb(world, id);
  const destX = id === 'gull' ? 950 : id === 'crate' ? 880 : id === 'lamp' ? 676 : spot.x + spot.w / 2;
  walkTo(world, destX, id);
  dialogue.show(world, 'Mara', `（走向${spot.short}……）`);
}

/** Try to use an inventory item on a hotspot. Returns true when the pair does something. */
export function useItemOn(world, itemId, hotspotId, dialogue) {
  const f = world.flags;
  if (itemId === 'key' && hotspotId === 'door') {
    if (!f.doorOpen) {
      f.doorOpen = true;
      dialogue.show(world, 'Mara', '咔哒——钥匙转开了！门开了，海风涌了进来。');
    } else {
      dialogue.show(world, 'Mara', '门已经开了，不用钥匙了。');
    }
    return true;
  }
  if (itemId === 'oil' && hotspotId === 'lamp') {
    if (!f.lampFueled) {
      f.lampFueled = true;
      dialogue.show(world, 'Mara', '油倒进灯座，灯芯浸透了。再点一次，灯就亮了！');
    } else {
      dialogue.show(world, 'Mara', '油已经加满了，直接点灯吧。');
    }
    return true;
  }
  if (itemId === 'oil' && hotspotId === 'door') {
    dialogue.show(world, 'Mara', '油壶不是开门的钥匙，门锁要的是黄铜钥匙。');
    return true;
  }
  if (itemId === 'key' && hotspotId === 'lamp') {
    dialogue.show(world, 'Mara', '钥匙打不开灯室，灯要的是油。');
    return true;
  }
  dialogue.show(world, 'Mara', '这东西用不到这里。');
  return true;
}

/** The action that runs once Mara reaches the hotspot she walked to. */
export function arriveAtHotspot(world, id, dialogue) {
  const f = world.flags;
  switch (id) {
    case 'gull': {
      // The line is chosen before the flag flips, or the first talk would read as a repeat.
      const line = dialogue.gullLine(world);
      f.talkedGull = true;
      dialogue.show(world, '阿鸥', line);
      break;
    }
    case 'mat': {
      if (!f.hasKey) {
        f.hasKey = true;
        addItem(world, 'key');
        dialogue.show(world, 'Mara', '门垫下果然有把黄铜钥匙！阿鸥没骗我。');
      } else {
        dialogue.show(world, 'Mara', '门垫下只有灰尘了，钥匙已经在我手里。');
      }
      break;
    }
    case 'door': {
      if (f.doorOpen) {
        dialogue.show(world, 'Mara', '门开着，塔里飘出旧油和海风的味道。灯室在塔顶。');
      } else if (f.hasKey) {
        f.doorOpen = true;
        dialogue.show(world, 'Mara', '咔哒——钥匙转开了！门开了，海风涌了进来。');
      } else {
        dialogue.show(world, 'Mara', '门锁着，锁孔生了锈。钥匙……一定在附近什么地方。');
      }
      break;
    }
    case 'crate': {
      if (!f.hasOil) {
        f.hasOil = true;
        addItem(world, 'oil');
        dialogue.show(world, 'Mara', '油壶入手，沉甸甸的。灯室在塔顶，油就是它的命。');
      } else {
        dialogue.show(world, 'Mara', '木箱空了，只剩锯末和一股松木味。');
      }
      break;
    }
    case 'lamp': {
      if (f.lampFueled) {
        lightTheLamp(world, dialogue);
      } else if (f.hasOil) {
        f.lampFueled = true;
        dialogue.show(world, 'Mara', '油倒进灯座，灯芯浸透了。再点一次，灯就亮了！');
      } else {
        dialogue.show(world, 'Mara', '灯室黑着，灯芯干了。得先找到油，给它加油。');
      }
      break;
    }
    default:
      break;
  }
}

export function lightTheLamp(world, dialogue) {
  const f = world.flags;
  f.lampLit = true;
  f.won = true;
  dialogue.show(world, 'Mara', '亮了——！整片海都醒了，黎明来了。');
}

export function restartWorld(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  world.dialogue = { speaker: 'Mara', text: '最后一夜了。黎明前，我要点亮这盏灯。', visible: true };
}

/** Advance the walk; run the pending action on arrival. dt is seconds. */
export function updateWorld(world, dt, dialogue) {
  world.time += dt;
  if (!world.walking) return;
  const speed = 300;
  const dx = world.maraTargetX - world.maraX;
  if (Math.abs(dx) <= speed * dt) {
    world.maraX = world.maraTargetX;
    world.walking = false;
    const action = world.pendingAction;
    world.pendingAction = null;
    if (action) arriveAtHotspot(world, action, dialogue);
  } else {
    world.maraX += Math.sign(dx) * speed * dt;
    world.maraFacing = Math.sign(dx);
  }
}
