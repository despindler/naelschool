import { $, icon } from '../common.js';
import { wallet, change, notify } from '../wallet.js';
import { items, slots, categories, gear, equip, benefit, spots, fish } from './tackle.js';
import { art, fishArt } from './art.js';
import { showRiver, stop, selectSpot, pause, resume } from './river.js';

const purchase = $('#purchase');
const currency = '<span class="taler" aria-hidden="true"></span>';
const titles = {fluss:'Am Bergfluss',shop:'Angelladen',buch:'Mein Fangbuch'};
const labels = {rod:'Rute',line:'Angelschnur',bait:'Köder',reel:'Rolle'};
let page, category = 'rod';

function kit() {
  $('#kit').innerHTML = slots.map(slot => {
    const item = items[wallet().equipped[slot]];
    return `<a href="#shop-${slot}" title="${benefit(item)}">${art(item)}
      <span><small>${labels[slot]}</small><strong>${item.name}</strong></span>${icon('arrow')}</a>`;
  }).join('');
}

function shop() {
  const {coins,owned,equipped} = wallet();
  $('.departments').innerHTML = slots.map(slot =>
    `<a href="#shop-${slot}" ${slot === category ? 'aria-current="page"' : ''}>${categories[slot]}</a>`).join('');
  $('#shelf').innerHTML = gear.filter(g => g.slot === category).map(item => {
    const selected = equipped[category] === item.id;
    const have = owned.includes(item.id);
    const missing = item.price - coins;
    const tag = selected ? icon('check')+' Ausgerüstet' : have ? 'Ausrüsten' :
      `${currency} ${item.price} · Kaufen`;
    const status = !item.price ? 'Startset' : have ? 'Gekauft' :
      missing > 0 ? 'Es fehlen ' + missing + (missing === 1 ? ' Münze' : ' Münzen') : 'Verfügbar';
    return `<article class="product ${selected ? 'equipped' : ''}">
      <div class="picture">${art(item)}</div>
      <p class="details">${item.detail}</p><h2>${item.name}</h2>
      <p class="description">${benefit(item)}</p>
      <p class="stock">${status}</p>
      <button type="button" data-gear="${item.id}" class="${have ? 'secondary' : 'primary'}"
        ${selected || (!have && missing > 0) ? 'disabled' : ''}>${tag}</button>
      </article>`;
  }).join('');
}

function book() {
  const log = wallet().catches;
  const count = Object.values(log).reduce((total, v) => total + v.count, 0);
  $('#totals').textContent = `${Object.keys(log).length} von ${fish.length} Arten entdeckt · ${count} ${count === 1 ? 'Fang' : 'Fänge'}`;
  $('#collection').innerHTML = fish.map(f => {
    const entry = log[f.id];
    const index = spots.findIndex(spot => spot.species.includes(f.id));
    return `<article class="product record ${entry ? 'discovered' : ''}">
      <div class="picture">${fishArt(f)}</div>
      <p class="details">${entry ? entry.count + ' × gefangen' : 'Noch nicht gefangen'}</p>
      <h2>${f.name}</h2>
      ${entry ? `<strong class="personal">Rekord · ${entry.best} cm</strong>` : ''}
      <p class="description">Lieblingsköder · ${items[f.bait].name}</p>
      <button class="secondary" data-go="${index}">${spots[index].name} ${icon('arrow')}</button>
      </article>`;
  }).join('');
}

async function useItem(item, buy) {
  const ok = await change(state => equip(state,item.id,buy), {action:'equip',item:item.id,buy});
  if (!ok) return notify('Kauf nicht möglich. Prüfe deinen Münzstand.');
  notify(item.name + ' ausgerüstet!');
  $('.shop-footer a').focus({preventScroll:true});
}

function choose(item) {
  if (wallet().owned.includes(item.id)) return useItem(item,false);
  if (wallet().coins < item.price) return;
  purchase.innerHTML = `<form method="dialog"><button class="icon-button close" aria-label="Schliessen">${icon('x')}</button></form>
    <h2 id="buy-title">${item.name} kaufen?</h2>${art(item)}
    <p>${benefit(item)}. Du rüstest den Artikel sofort aus und behältst ihn in deiner Ausrüstung.</p>
    <p class="cost">${currency} ${wallet().coins} − ${item.price} = ${wallet().coins - item.price} Münzen übrig</p>
    <button id="buy" class="primary">Für ${item.price} Münzen kaufen</button>
    <button id="decline" class="link-button">Abbrechen</button>`;
  $('#decline').onclick = () => purchase.close();
  $('#buy').onclick = () => {
    purchase.close();
    useItem(item,true);
  };
  purchase.showModal();
}

function refresh() {
  if (page === 'fluss') {
    kit();
    showRiver();
  } else if (page === 'shop') shop();
  else book();
}

function openPage() {
  stop();
  if (purchase.open) purchase.close();
  const hash = location.hash.slice(1);
  page = hash === 'buch' ? 'buch' : hash === 'shop' || hash.startsWith('shop-') ? 'shop' : 'fluss';
  if (slots.includes(hash.slice(5))) category = hash.slice(5);
  $('#river').hidden = page !== 'fluss';
  $('#store').hidden = page !== 'shop';
  $('#book').hidden = page !== 'buch';
  document.querySelectorAll('.fish-links a').forEach(a => {
    if (a.hash === '#' + page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  $('#title').textContent = titles[page];
  document.title = titles[page] + ' · Lernhaus';
  refresh();
  window.scrollTo(0,0);
}

$('#shelf').onclick = e => {
  const btn = e.target.closest('[data-gear]');
  if (btn && !btn.disabled) choose(items[btn.dataset.gear]);
};
$('#collection').onclick = e => {
  const btn = e.target.closest('[data-go]');
  if (!btn) return;
  selectSpot(Number(btn.dataset.go));
  location.hash = 'fluss';
};
$('.help').innerHTML = icon('help');
$('.close').innerHTML = icon('x');
$('.help').onclick = $('#earning').onclick = () => {
  pause();
  $('#info').showModal();
};
$('#info').onclose = resume;
document.addEventListener('walletchange',refresh);
window.addEventListener('hashchange',openPage);
openPage();
