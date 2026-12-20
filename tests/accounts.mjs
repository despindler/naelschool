// Run against a disposable, seeded MySQL instance. This creates a test learner.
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
    return {status:response.status, text};
  }
  const post = (path, fields)=>request(path,{method:'POST', body:new URLSearchParams({token,...fields})});
  async function event(action, fields={}, expected=200) {
    const {status,text} = await request('progress.php',{method:'POST',
      headers:{'Content-Type':'application/json', 'X-Lernhaus-Token':token},body:JSON.stringify({action,...fields})});
    assert.equal(status,expected);
    return status===200 ? JSON.parse(text) : null;
  }
  async function login(pin) {
    const form = await request('konto.php');
    assert.ok(!form.text.includes(name));
    assert.equal((await post('konto.php',{name,pin})).status,303);
    const home = await request('');
    assert.equal(home.status,200);
    assert.ok(home.text.includes(name) && !home.text.includes(code));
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
assert.equal((await parent.post('manage/',{name,pin})).status,303);
const list = (await parent.request('manage/')).text;
const row = list.slice(list.indexOf('<summary>' + name + '</summary>'));
const reset = row.match(/name="reset" value="(\d+)"/)[1];
assert.match((await parent.post('manage/',{name,pin})).text,/bereits vergeben/);

await Promise.all([a.login(pin), b.login(pin)]);
await a.event('import',{old:{wallet:{coins:5},math:{sum:{best:4, seed:1}}}});
await b.event('import',{old:{wallet:{coins:90}}},400);
assert.equal((await b.event('read')).data.math.sum1.best,4);
await a.event('level',{subject:'fr',level:0});
await b.event('level',{subject:'math',level:2});
await a.event('continuous',{subject:'fr', enabled:true});
assert.equal((await b.event('read')).data.continuous.fr,true);
const problem = {task:'math:sum:3.4 + 2.9',level:1,result:'first'};
const rewards = await Promise.all([a.event('attempt',problem),b.event('attempt',problem)]);
assert.deepEqual(rewards.map(r=>r.result).sort(),[0,6]);
assert.equal((await a.event('attempt',{task:'fr:word:lit',level:2,result:'corrected'})).result,5);
assert.equal((await b.event('attempt',{task:'math:sum:10 + 1.3',level:0,result:'shown'})).result,0);
assert.equal((await a.event('equip',{item:'summit',buy:true})).result,false);
await b.event('equip',{item:'spinner',buy:true});
await a.event('catch',{id:0,cm:25});
await b.event('catch',{id:0,cm:100},400);
const state = (await b.event('read')).data;
assert.deepEqual(state.levels,{math:2,fr:0});
assert.equal(state.wallet.coins,6);
assert.equal(state.wallet.equipped.bait,'spinner');
assert.deepEqual(state.wallet.catches[0],{count:1,best:25});
const repeat = {task:'math:geometry:4-20-2',level:4,result:'first',attempt:'1'.repeat(24)};
assert.equal((await a.event('attempt',repeat)).result,9);
assert.equal((await b.event('attempt',repeat)).result,0);
assert.equal((await a.event('attempt',{...repeat,attempt:'2'.repeat(24)})).result,9);
await a.event('catch',{id:18,cm:500},400);
assert.equal((await b.event('equip',{item:'boat',buy:true})).result,false);
await parent.post('manage/',{reset,pin:'002411'});
await a.event('read',{},401);
await b.event('read',{},401);
console.log('Parent access, two learner sessions, import, shared wallet and PIN revocation OK');
