// Run against a disposable, seeded MySQL instance. This creates two test learners.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const port = Number(process.argv[2]);
const code = process.env.LERNHAUS_TEST_PARENT;
assert.ok(code && Number.isInteger(port) && port > 0 && port <= 65535,
  'Set LERNHAUS_TEST_PARENT and supply a local test port');
const base = 'http://127.0.0.1:' + port + '/';
const name = 'Test-' + randomUUID().slice(0,12);
const pin = '013569';

function browser() {
  let cookie, token;
  async function request(path, options={}) {
    const headers = {...options.headers};
    if (cookie) headers.Cookie = cookie;
    const response = await fetch(base + path, {...options, headers, redirect:'manual'});
    if (response.headers.has('set-cookie')) {
      const value = response.headers.get('set-cookie');
      assert.match(value,/HttpOnly/i);
      cookie = value.split(';')[0];
    }
    const text = await response.text();
    token = text.match(/name="token" value="([a-f0-9]+)"/)?.[1] ?? token;
    return {status:response.status, text, location:response.headers.get('location')};
  }
  const post = (path, fields)=>request(path,{method:'POST', body:new URLSearchParams({token,...fields})});
  async function event(action, fields={}, expected=200) {
    const {status,text} = await request('progress.php',{method:'POST',
      headers:{'Content-Type':'application/json', 'X-Lernhaus-Token':token},body:JSON.stringify({action,...fields})});
    assert.equal(status,expected);
    return status===200 ? JSON.parse(text) : null;
  }
  async function login(pin, learner = name) {
    const form = await request('konto.php');
    assert.ok(!form.text.includes(learner));
    assert.equal((await post('konto.php',{name:learner,pin})).status,303);
    const home = await request('');
    assert.equal(home.status,200);
    assert.ok(home.text.includes(learner) && !home.text.includes(code));
  }
  return {request,post,event,login};
}

const parent = browser(), a = browser(), b = browser();
assert.equal((await a.request('mathe.php')).status,303);
assert.equal((await a.request('angeln.php')).status,303);
await parent.request('manage/');
assert.equal((await parent.post('manage/',{code:'incorrect'})).status,200);
assert.equal((await parent.post('manage/',{code})).status,303);
await parent.request('manage/');
async function create(fields) {
  const response = await parent.post('manage/',fields);
  assert.equal(response.status,303);
  const id = new URL(response.location,base).searchParams.get('child');
  const {text} = await parent.request('manage/?child=' + id);
  assert.ok(id && text.includes('<h2>' + fields.name + '</h2>') && text.includes('name="reset" value="' + id + '"'));
  assert.match(text,/noch keine Aufgaben/);
  return id;
}
const reset = await create({name,pin});
assert.match((await parent.post('manage/',{name,pin})).text,/bereits vergeben/);

await Promise.all([a.login(pin), b.login(pin)]);
const privatePage = 'manage/?days=30&child=' + reset;
const gated = (await a.request(privatePage)).text;
assert.ok(gated.includes('Elterncode') && !gated.includes(name));
assert.equal((await parent.post('manage/',{rewards:reset,factor:4,token:'bad'})).status,403);
assert.match((await parent.post('manage/',{rewards:reset,factor:6})).text,/gültigen Münzfaktor/);
assert.equal((await a.event('read')).data.rewardFactor,2);
await a.event('import',{old:{wallet:{coins:5},math:{sum:{best:4, seed:1}}}});
await b.event('import',{old:{wallet:{coins:90}}},400);
assert.equal((await b.event('read')).data.math.sum1.best,4);
await a.event('level',{subject:'fr',level:0});
await b.event('level',{subject:'math',level:2});
await a.event('continuous',{subject:'fr', enabled:true});
assert.equal((await b.event('read')).data.continuous.fr,true);
const problem = {task:'math:sum:3.4 + 2.9',level:1,result:'first'};
const rewards = await Promise.all([a.event('attempt',problem),b.event('attempt',problem)]);
assert.deepEqual(rewards.map(r=>r.result).sort(),[0,12]);
assert.equal((await a.event('attempt',{task:'fr:word:lit',level:2,result:'corrected'})).result,10);
assert.equal((await b.event('attempt',{task:'math:sum:10 + 1.3',level:0,result:'shown'})).result,0);
assert.equal((await a.event('equip',{item:'summit',buy:true})).result,false);
await b.event('equip',{item:'spinner',buy:true});
await a.event('catch',{id:0,cm:25});
await b.event('catch',{id:0,cm:100},400);
const state = (await b.event('read')).data;
assert.deepEqual(state.levels,{math:2,fr:0});
assert.equal(state.wallet.coins,17);
assert.equal(state.wallet.equipped.bait,'spinner');
assert.deepEqual(state.wallet.catches[0],{count:1,best:25});
const repeat = {task:'math:geometry:4-20-2',level:4,result:'first',attempt:'1'.repeat(24)};
assert.equal((await a.event('attempt',repeat)).result,18);
assert.equal((await b.event('attempt',repeat)).result,0);
assert.equal((await a.event('attempt',{...repeat,attempt:'2'.repeat(24)})).result,18);
await a.event('catch',{id:18,cm:500},400);
assert.equal((await b.event('equip',{item:'boat',buy:true})).result,false);
await a.event('rewards',{factor:5},400);
const latest = await b.event('read');
assert.deepEqual(latest.data.results.math4,[true,true]);
assert.equal((await parent.post('manage/',{rewards:reset,factor:3})).status,303);
const changed = await b.event('read');
assert.equal(changed.revision,latest.revision+1);
assert.deepEqual(changed.data,{...latest.data,rewardFactor:3});
assert.equal((await a.event('attempt',repeat)).result,0);
assert.equal((await b.event('attempt',{task:'fr:sketch:test',result:'drawing',rewardFactor:5})).result,6);
assert.equal((await a.event('attempt',{task:'fr:listen:test',level:4,result:'first',rewardFactor:5})).result,27);

const sibling = name + '-2';
const other = await create({name:sibling,pin,factor:1});
const c = browser();
await c.login(pin,sibling);
assert.equal((await c.event('read')).data.rewardFactor,1);
assert.equal((await parent.post('manage/',{rewards:other,factor:4})).status,303);
const imported = await c.event('import',{old:{rewardFactor:5,wallet:{coins:2}}});
assert.equal(imported.data.rewardFactor,4);
assert.equal((await c.event('attempt',repeat)).result,36);
assert.equal((await a.event('read')).data.rewardFactor,3);
const report = (await parent.request(privatePage)).text;
assert.match(report,/Aufgaben<b>7<\/b>/);
assert.match(report,/Auf Anhieb<b>67 %<\/b>/);
assert.match(report,/Verdient<b>.*91<\/b>/);
assert.match(report,/Zeichenatelier<\/td><td>Meister<\/td>\s*<td>2 von 2/);
assert.match(report,/An 1 von 30 Tagen aktiv/);
assert.match(report,/4 Mathe · 3 Französisch/);
assert.match(report,/Guthaben .* 86<\/b>/);
await parent.post('manage/',{reset,pin:'002411'});
await a.event('read',{},401);
await b.event('read',{},401);
console.log('Parent dashboard, per-child rewards, shared sessions, import, wallet and PIN revocation OK');
