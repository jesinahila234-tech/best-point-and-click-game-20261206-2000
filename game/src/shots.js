// shots.js — deterministic screenshot states: ?shot=scene|dialogue|puzzle|dawn.
// One clear job: put the world into one exact, repeatable state for each screenshot.

import { addItem } from './world.js';

/**
 * Read the shot name from the page URL (?shot=...&seed=...), freeze the clock,
 * and set the world to that shot's state. Returns the shot name, or '' for live play.
 */
export function applyShot(world, dialogue) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot') || '';
  if (!shot) return '';
  // A fixed clock: waves, beam and the gull's bob never drift between runs.
  world.fixedTime = 2.0;
  const f = world.flags;
  switch (shot) {
    case 'scene': {
      // Cover: the full game at its most complete — both items, the door open,
      // a dialogue line on screen, all five hotspots labelled.
      f.talkedGull = true;
      f.hasKey = true;
      f.doorOpen = true;
      f.hasOil = true;
      addItem(world, 'key');
      addItem(world, 'oil');
      world.maraX = 560;
      world.maraTargetX = 560;
      dialogue.show(world, 'Mara', '钥匙和油都有了——上塔顶，点灯！');
      break;
    }
    case 'dialogue': {
      // Talking to the gull: the NPC's hint, remembered for later.
      // Mara stands clear of the crate, beside the gull's post.
      f.talkedGull = true;
      world.maraX = 985;
      world.maraTargetX = 985;
      dialogue.show(world, '阿鸥', '呱——钥匙？在门垫下面，守塔人老忘。别告诉灯，我偷吃了它的鱼干。');
      break;
    }
    case 'puzzle': {
      // Mid-puzzle: the key just turned, the door swings open.
      f.talkedGull = true;
      f.hasKey = true;
      f.doorOpen = true;
      addItem(world, 'key');
      world.maraX = 676;
      world.maraTargetX = 676;
      world.selected = 'key';
      dialogue.show(world, 'Mara', '咔哒——钥匙转开了！门开了，海风涌了进来。');
      break;
    }
    case 'dawn': {
      // The win: lamp lit, dawn breaking, both items still in the strip.
      f.talkedGull = true;
      f.hasKey = true;
      f.doorOpen = true;
      f.hasOil = true;
      f.lampFueled = true;
      f.lampLit = true;
      f.won = true;
      addItem(world, 'key');
      addItem(world, 'oil');
      world.maraX = 560;
      world.maraTargetX = 560;
      dialogue.show(world, 'Mara', '亮了——！整片海都醒了，黎明来了。');
      break;
    }
    default:
      break;
  }
  return shot;
}
