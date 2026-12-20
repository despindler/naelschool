import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { restore, earn, equip, spots, gear, slots, fish, starter, items, logFish, voyages, missingItem } from '../site/assets/fishing/tackle.js';
import { cast, tick, hook } from '../site/assets/fishing/game.js';

const state = restore();
assert.deepEqual(state.equipped,starter);
assert.equal(state.coins,0);
assert.equal(earn(state,'Monday','fr:word:maison',5),5);
assert.equal(earn(state,'Monday','fr:word:maison',5),0);
assert.equal(earn(state,'Monday','math:sum:3.4 + 2.9',3),3);
assert.equal(equip(state,'spinner',true),false);
assert.equal(state.coins,8);
assert.equal(earn(state,'Monday','math:paper:1',2),2);
assert.equal(equip(state,'spinner'),false);
assert.equal(equip(state,'spinner',true),true);
assert.equal(state.coins,0);
assert.equal(earn(state,'Tuesday','fr:word:maison',5),5);
assert.ok(equip(state,'worm') && equip(state,'spinner',true));
assert.equal(state.coins,5);
assert.equal(equip(state,'not-a-product',true),false);
assert.deepEqual(restore(JSON.parse(JSON.stringify(state))),state);
assert.equal(restore({coins:-4,equipped:{rod:'summit'}}).equipped.rod,starter.rod);
for (const slot of slots) {
  const choices = gear.filter(g => g.slot === slot);
  assert.equal(choices.length,4);
  assert.equal(new Set(choices.map(g => g.price)).size,4);
  const shopper = restore({coins:1000});
  for (const choice of choices) {
    const before = shopper.coins;
    assert.ok(equip(shopper,choice.id,true));
    assert.equal(shopper.equipped[slot],choice.id);
    assert.equal(shopper.coins,before-choice.price);
  }
}

assert.equal(cast(spots[1],starter,1),null);
const tackle = {...starter,rod:'summit'};
const access = voyages.map(v=>v.id);
for (const spot of spots.filter(s=>s.zone!=='fluss')) {
  assert.equal(cast(spot,tackle,1),null);
  const shopper = restore({coins:20000});
  for (const id of spot.requires) {
    assert.equal(missingItem(spot,tackle,shopper.owned).id,id);
    const price = items[id].price;
    const coins = shopper.coins;
    assert.ok(equip(shopper,id,true) && equip(shopper,id,true));
    assert.equal(shopper.coins,coins-price);
    assert.deepEqual(restore(shopper),shopper);
  }
  assert.ok(cast(spot,tackle,123,shopper.owned));
}
function fight(place, equipped = tackle, seed = 11) {
  const g = cast(place,equipped,seed,access);
  hook(g);
  assert.equal(g.phase,'cast');
  for (let i=0;i<360 && g.phase !== 'bite';i++) tick(g,1/60,false);
  assert.equal(g.phase,'bite');
  hook(g);
  return g;
}
const a = fight(spots[0]);
const b = fight(spots[0],{...tackle,reel:'turbo',line:'braid'});
for (const g of [a,b]) tick(g,.1,true);
assert.ok(a.progress < b.progress && a.tension > b.tension);

for (const spot of spots) {
  const species = new Set();
  for (let seed=0;seed<120;seed++) {
    const g = fight(spot,tackle,seed*20000);
    assert.ok(spot.species.includes(g.id));
    assert.ok(g.cm>=fish[g.id].min && g.cm<=fish[g.id].max);
    species.add(g.id);
    let pulling = true;
    for (let i=0;i<30*60 && g.phase==='fight';i++) {
      if (g.tension>=66) pulling=false;
      if (g.tension<=23) pulling=true;
      tick(g,1/60,pulling);
    }
    assert.equal(g.phase,'caught');
    logFish(state,g);
  }
  assert.equal(species.size,2);
  if (spot.zone==='fluss') assert.ok(gear.some(g=>g.slot==='rod' && g.value===spot.distance));
}
assert.equal(Object.keys(state.catches).length,20);
assert.deepEqual(restore(state),state);
assert.equal(state.coins,5);

for (const species of fish) {
  assert.equal(items[species.bait].slot,'bait');
  const spot = spots.find(s=>s.species.includes(species.id));
  let preferred = 0;
  for(let i=0;i<100;i++){
    const g = cast(spot,{...tackle,bait:species.bait},20101*i,access);
    preferred += Number(g.id === species.id);
  }
  assert.ok(preferred>70 && preferred<100);
}
const missed = cast(spots[0],starter,7);
const escaped = fight(spots[0]);
const lost = fight(spots[0]);
for(let i=0;i<1200;i++) {
  tick(missed,1/60,false);
  tick(escaped,1/60,true);
  tick(lost,1/60,false);
}
assert.deepEqual([missed.phase,escaped.phase,lost.phase],['missed','escaped','lost']);
const log = restore();
for (const cm of [20,25,18]) logFish(log,{id:0,cm});
assert.deepEqual(log.catches[0],{best:25,count:3});
console.log('Wallet, purchases, catch book, tackle effects and 1200 simulated fishing fights OK');

const [shop, lengths, trips] = JSON.parse(execFileSync('php', ['-r',
  'require "site/state.php"; echo json_encode([SHOP,FISH_LENGTHS,EXPEDITIONS]);'],
  { cwd:fileURLToPath(new URL('..', import.meta.url)) }));
assert.deepEqual(shop,Object.fromEntries(slots.map(slot=>[slot,
  Object.fromEntries(gear.filter(g=>g.slot===slot).map(g=>[g.id,g.price]))])));
assert.deepEqual(lengths,fish.map(f=>[f.min,f.max]));
assert.deepEqual(trips,['sea','ice','nova'].map(zone=>Object.fromEntries(voyages.filter(v=>v.zone===zone).map(v=>[v.id,v.price]))));
