// dialogue.js — dialogue lines and the dialogue box state.
// One clear job: what Mara and the gull say, including the gull remembering what happened.

export function showDialogue(world, speaker, text) {
  world.dialogue = { speaker, text, visible: true };
}

export function hideDialogue(world) {
  world.dialogue.visible = false;
}

/**
 * The gull remembers: a different line before the key, after the key,
 * after the door opens, and after the lamp is lit. Story first, not brute force.
 */
export function gullLine(world) {
  const f = world.flags;
  if (f.lampLit || f.won) return '呱——亮了！整个海都醒了。守塔人，你今晚做得很好。';
  if (f.lampFueled) return '呱！油加好了？那就点灯呀，我等着看光扫过海面呢。';
  if (f.doorOpen) return '呱呱！门开了！油壶在木箱上，灯等了一整夜，别让它再等。';
  if (f.hasKey) return '呱——你拿到钥匙了。门一开，风会吹乱我的羽毛，记得轻点推门。';
  if (f.talkedGull) return '呱？还在想钥匙？门垫下面，我都说了两遍啦。';
  return '呱——钥匙？在门垫下面，守塔人老忘。别告诉灯，我偷吃了它的鱼干。';
}

export function dialogueApi() {
  return { show: showDialogue, hide: hideDialogue, gullLine };
}
