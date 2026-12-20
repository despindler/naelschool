import { signedIn, initial, level, send, coinValue } from './profile.js';
import { key, restore, earn } from './fishing/tackle.js';

const display = document.querySelector('#balance');
let current = restore(initial.wallet);
let storage;
let timeout;
let persistent = signedIn;
document.addEventListener('profilechange', e => {
  current = restore(e.detail.wallet);
  update();
});

for (const name of signedIn ? [] : ['localStorage', 'sessionStorage']) {
  try {
    const candidate = window[name];
    candidate.getItem(key);
    storage = candidate;
    persistent = name === 'localStorage';
    break;
  } catch { /* A private window can disable storage. */ }
}

function update() {
  display.textContent = current.coins;
  display.parentNode.setAttribute('aria-label', current.coins + ' Münzen. Angelladen öffnen');
  document.querySelectorAll('[data-saving]').forEach(el => {
    el.hidden = persistent;
    el.textContent = storage ? 'Spielstand nur in diesem Tab gespeichert.' : 'Speichern ist blockiert. Beim Seitenwechsel geht der Spielstand verloren.';
  });
  document.dispatchEvent(new Event('walletchange'));
}

function read() {
  if (!storage) return;
  try {
    current = restore(JSON.parse(storage.getItem(key)));
  } catch {
    storage = null;
    persistent = false;
  }
}

function refresh() {
  read();
  update();
}

export function wallet() {
  return current;
}

// Reload before writing, so shop purchases and awards from other tabs are retained.
export async function change(action, event) {
  if (signedIn) return send(event);
  const commit = () => {
    read();
    const result = action(current);
    try {
      storage?.setItem(key, JSON.stringify(current));
    } catch {
      storage = null;
      persistent = false;
    }
    update();
    return result;
  };
  if (navigator.locks?.request) return navigator.locks.request(key, commit);
  return commit();
}

export function notify(message) {
  const toast = document.querySelector('#coin-message');
  clearTimeout(timeout);
  toast.textContent = message;
  toast.hidden = false;
  timeout = setTimeout(() => { toast.hidden = true; }, 2600);
}

// A fresh question may pay again. Resending the same completion must not.
export function attemptId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2,'0')).join('');
}

export async function reward(task, result, attempt) {
  const event = {action:'attempt', task, result, attempt};
  const amount = coinValue({first:5+level, corrected:3+level, drawing:2, shown:0}[result]);
  const today = new Date().toDateString();
  let added = await send(event);
  if (!signedIn && amount) added = await change(state => earn(state,today,attempt,amount));
  if (added === undefined || !amount) return;
  notify(added ? '+' + added + ' Münzen' : 'Schon gutgeschrieben');
}

window.addEventListener('storage', e => { if (!e.key || e.key === key) refresh(); });
window.addEventListener('pageshow', e => { if (e.persisted) refresh(); });
refresh();
