import { fish, items } from './tackle.js';

// The cast takes a snapshot of the tackle. Swapping kit affects the next cast.
export function cast(spot, equipped, seed) {
  if (items[equipped.rod].value < spot.distance) return null;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const [a,b] = spot.species.map(id => fish[id]);
  const favourite = [a,b].find(f => f.bait === equipped.bait);
  const species = random() < (a === favourite ? .82 : b === favourite ? .18 : .5) ? a : b;
  const cm = species.min + Math.floor(random()*(species.max-species.min+1));
  return {
    phase:'cast', elapsed:0, tension:0, progress:0, idle:0, spot, id:species.id, cm,
    wait:(favourite ? 1.6 : 2.6) + random()*2.2,
    power:1 + (spot.distance-8)/85 + (cm-species.min)/170,
    strain:1-items[equipped.line].value/100,
    speed:1+items[equipped.reel].value/100
  };
}

function enter(game, phase) {
  game.phase = phase;
  game.elapsed = 0;
}

export function hook(game) {
  if (game.phase === 'bite') enter(game,'fight');
}

// One small step in seconds. Resting relieves the line much faster than the fish escapes.
export function tick(game, dt, pulling) {
  game.elapsed += dt;
  switch (game.phase) {
    case 'cast':
      if (game.elapsed >= .8) enter(game,'wait');
      break;
    case 'wait':
      if (game.elapsed >= game.wait) enter(game,'bite');
      break;
    case 'bite':
      if (game.elapsed >= 5) enter(game,'missed');
      break;
    case 'fight': {
      const effort = game.power * (1 + .27*Math.sin(4*game.elapsed));
      game.idle = pulling ? 0 : game.idle + dt;
      game.tension = Math.max(0, game.tension + dt * (pulling ? 33*effort*game.strain : -56));
      game.progress = Math.max(0, game.progress + dt * (pulling ? 26*game.speed/game.power : -1.9*effort));
      if (game.tension >= 100) enter(game,'escaped');
      else if (game.idle >= 16) enter(game,'lost');
      else if (game.progress >= 100) enter(game,'caught');
      break;
    }
  }
}
