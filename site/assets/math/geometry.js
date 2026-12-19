// Geometry uses millimetres as SVG units on a printout at 100% scale.
// The screen is a reference. Construction and comparison happen on plain paper.
const path = d => '<path d="' + d + '"/>';
const circle = (x,y,r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
const dot = (x,y) => '<circle cx="' + x + '" cy="' + y + '" r=".75" fill="currentColor"/>';
const repeat = (count, distance, shape) => Array.from({length:count}, (_,i) =>
  '<g transform="translate(' + (distance*i) + ' 0)">' + shape + '</g>').join('');

function band(unit, width, first, total, reveal) {
  return path('M10 30H' + (10 + width*total)) + repeat(first, width, unit)
    + (reveal ? '<g stroke="#097967" transform="translate(' + (width*first) + ' 0)">' +
      repeat(total-first, width, unit) + '</g>' : '');
}

const paper = 'Weisses Papier und Bleistift';
const tools = paper + ', Geodreieck und Zirkel';
const trees = path('M20 21 34 6 48 21H42L53 35H38V43H30V35H15L26 21Z');
const house = path('M63 43V20H103V43ZM56 20 83 4 110 20ZM79 43V30H87V43M68 25H75V32H68ZM92 25H99V32H92Z');
const diamond = path('M10 30 20 20 30 30 20 40ZM30 30 40 20 50 30 40 40Z') + circle(20,30,5);
const wave = path('M10 30A15 15 0 0 1 40 30A15 15 0 0 0 70 30') + dot(25,30) + dot(55,30);

const drawings = [
  {
    title:'Die Berghütte', tools:paper,
    prompt:'Zeichne das Bild von Hand ab. Verwende kein Lineal. Achte auf die Grössen und Abstände.',
    picture:() => '<g transform="translate(16 4)">' + trees + house + '</g>',
    checks:['Stehen Baum und Haus auf gleicher Höhe?', 'Sitzt die Dachspitze über der Tür?', 'Stimmen die zwei Fenster und die Äste mit der Vorlage überein?']
  },
  {
    title:'Das Gipfelzeichen', tools,
    prompt:'Zeichne eine 6 cm lange Grundlinie. Gehe von der Mitte 3 cm senkrecht nach oben. Verbinde die Spitze mit den Enden. Zeichne einen Kreis mit Radius 1 cm um die Mitte der Grundlinie.',
    picture:() => path('M50 40H110L80 10ZM80 10V40') + circle(80,40,10) + dot(80,40),
    checks:['Ist die Grundlinie 6 cm lang?', 'Steht die 3 cm lange Höhe im rechten Winkel genau in der Mitte?', 'Ist der Kreis 2 cm breit und liegt sein Mittelpunkt auf der Linie?']
  },
  {
    title:'Das Seilrad', tools,
    prompt:'Zeichne mit dem Zirkel einen Kreis mit Radius 2 cm. Zeichne zwei Durchmesser im rechten Winkel. Verbinde ihre vier Endpunkte der Reihe nach. Zeichne in der Mitte einen Kreis mit Radius 5 mm.',
    picture:() => circle(80,30,20) + circle(80,30,5) + path('M60 30H100M80 10V50M60 30 80 10 100 30 80 50Z'),
    checks:['Sind die beiden Kreise 4 cm und 1 cm breit?', 'Schneiden sich die Durchmesser im Mittelpunkt im rechten Winkel?', 'Berühren alle vier Ecken den grossen Kreis?']
  },
  {
    title:'Die Wellenlinie', tools:tools + ' und Lineal',
    prompt:'Zeichne eine 12 cm lange Linie. Kopiere das Muster und führe es bis zum Ende fort. Die Halbkreise haben einen Radius von 1.5 cm.',
    picture:reveal => band(wave,60,1,2,reveal),
    checks:['Wechselt der Bogen jedes Mal die Seite?', 'Sind alle vier Halbkreise gleich gross?', 'Liegen die Mittelpunkte auf der Linie, jeweils 3 cm auseinander?']
  },
  {
    title:'Das Gipfelband', tools:tools + ' und Lineal',
    prompt:'Zeichne die 12 cm lange Mittellinie und übertrage das Muster. Jede Raute ist 2 cm breit und 2 cm hoch. Die Kreise haben einen Radius von 5 mm. Wie geht es weiter?',
    picture:reveal => band(diamond,40,2,3,reveal),
    checks:['Hast du sechs Rauten gezeichnet?', 'Liegt in jeder zweiten Raute ein Kreis, beginnend mit der ersten?', 'Sind alle Spitzen genau 1 cm von der Linie entfernt?']
  }
];

export function geometryRound() {
  return drawings.map(task => ({...task, type:'paper', station:'geometry'}));
}

export function pattern(task, reveal) {
  return '<svg class="pattern" viewBox="0 0 160 60" role="img" aria-label="' + task.title +
    '" fill="none" stroke="currentColor" stroke-width="0.55" stroke-linejoin="round">' + task.picture(reveal) + '</svg>';
}
