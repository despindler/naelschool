export const labels = {
  chaise: 'Stuhl', plante: 'Pflanze', fauteuil: 'Sessel', lampe: 'Lampe',
  corbeille: 'Papierkorb', tapis: 'Teppich', armoire: 'Schrank', etagere: 'Gestell',
  lit: 'Bett', table: 'Tisch', commode: 'Kommode', piano: 'Klavier', pair: 'Bett und Schrank'
};
export const floors = {'3':'3.', '2':'2.', '1':'1.', '0':'EG', '-1':'UG'};
export const places = {left:'links', right:'rechts', on:'auf dem Tisch', under:'unter dem Tisch', between:'dazwischen'};
export const roundSize = 5;

export function roomList(task) {
  const base = ['lit', 'commode', 'armoire', 'table', 'etagere', 'fauteuil', 'piano', 'lit', 'table', 'armoire'];
  const number = Number(task.id) - 1;
  const goal = (3 - task.floor) * 2 + Number(task.room === 'right');
  const copy = (goal + 3 + number % 5) % 10;
  return base.map((_, index) => {
    const floor = 3 - Math.floor(index / 2);
    const room = index % 2 ? 'right' : 'left';
    const anchor = index === goal || index === copy || (task.options.length >= 8 && (index + goal) % 3 === 0) ? task.anchor : base[(index + number) % 10];
    const spots = anchor === 'pair' ? ['between'] : ['left', 'right'];
    if (anchor === 'table') spots.push('on', 'under');
    return {floor, room, anchor, spots};
  });
}

export function solution(task) {
  const {floor, room, item, place} = task;
  return {floor, room, item, place: place === 'next' ? 'right' : place};
}

export function mistakes(task, choice) {
  return ['floor', 'room', 'item', 'place'].filter(key => {
    if (key === 'place' && task.place === 'next') return !['left', 'right'].includes(choice.place);
    return choice[key] !== task[key];
  });
}

export function sameSpot(a, b) {
  return a.floor === b.floor && a.room === b.room && a.place === b.place;
}

// Coordinates are relative to one room, measured from its top left.
export function sketchPosition(anchor, x, y) {
  if (x < 0 || y < 0 || x > 1 || y > 1) return null;
  if (anchor === 'pair') return x > 0.26 && x < 0.74 ? 'between' : null;
  if (x < 0.34) return 'left';
  if (x > 0.66) return 'right';
  if (anchor === 'table') {
    if (y < 0.43) return 'on';
    if (y > 0.56) return 'under';
  }
  return null;
}
