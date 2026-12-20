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

const starterDrawings = [
  {
    title:'Die Tanne', tools:paper,
    prompt:'Zeichne die Tanne von Hand ab. Beginne oben an der Spitze.',
    picture:() => '<g transform="translate(46 5)">' + trees + '</g>',
    checks:['Hat die Tanne zwei Astreihen?', 'Ist der Stamm unter der Spitze?', 'Sind beide Seiten etwa gleich breit?']
  },
  {
    title:'Die Fahne', tools:paper + ' und Geodreieck',
    prompt:'Zeichne eine senkrechte Linie von 4 cm. Zeichne oben rechts daran ein Rechteck von 3 cm Breite und 2 cm Höhe.',
    picture:() => path('M65 50V10H95V30H65'),
    checks:['Steht der Mast senkrecht?', 'Ist die Fahne 3 cm breit und 2 cm hoch?', 'Sind alle Ecken rechte Winkel?']
  },
  {
    title:'Die Zielscheibe', tools,
    prompt:'Markiere einen Punkt. Zeichne um ihn einen Kreis mit Radius 2 cm und einen zweiten mit Radius 1 cm.',
    picture:() => circle(80,30,20) + circle(80,30,10) + dot(80,30),
    checks:['Haben die Kreise denselben Mittelpunkt?', 'Ist der grosse Kreis 4 cm breit?', 'Ist der Abstand überall 1 cm?']
  },
  {
    title:'Die Brücke', tools,
    prompt:'Zeichne eine 12 cm lange Linie und ergänze die Halbkreise. Ihr Radius ist 1 cm.',
    picture:reveal => band(path('M10 30A10 10 0 0 1 30 30') + dot(20,30),20,2,6,reveal),
    checks:['Sind es sechs Bögen?', 'Zeigen alle Bögen nach oben?', 'Berühren sich die Bögen auf der Linie?']
  },
  {
    title:'Das Zickzackband', tools:paper + ' und Geodreieck',
    prompt:'Zeichne eine 12 cm lange Linie. Setze das Muster fort. Jedes Dreieck ist 2 cm breit und 1 cm hoch.',
    picture:reveal => band(path('M10 30 20 20 30 30'),20,2,6,reveal),
    checks:['Hast du sechs Dreiecke?', 'Sind alle Spitzen gleich hoch?', 'Liegt jede Spitze über der Mitte ihrer Grundlinie?']
  }
];

const challengeDrawings = [
  {
    title:'Am Waldrand', tools:paper,
    prompt:'Zeichne die Hütte und beide Tannen von Hand ab. Achte besonders auf die Abstände und Grössen.',
    picture:() => '<g transform="translate(-5 6)">' + trees + house +
      '<g transform="translate(107 9) scale(.8)">' + trees + '</g></g>',
    checks:['Ist die rechte Tanne kleiner als die linke?', 'Passen Fenster und Tür zur Vorlage?', 'Stehen alle auf derselben Höhe?']
  },
  {
    title:'Das Doppeldach', tools,
    prompt:'Zeichne eine 8 cm lange Strecke und teile sie in zwei Hälften. Errichte über jeder Hälfte ein Dreieck mit einer 3 cm hohen Spitze über ihrer Mitte. Zeichne um beide Fusspunkte der Höhen je einen Kreis mit Radius 1 cm.',
    picture:() => path('M40 40H120L100 10 80 40 60 10 40 40M60 10V40M100 10V40') + circle(60,40,10) + circle(100,40,10),
    checks:['Sind die Höhen parallel und genau 3 cm lang?', 'Sind die Spitzen 4 cm auseinander?', 'Haben die Kreise je 2 cm Durchmesser?']
  },
  {
    title:'Die Zirkelblume', tools,
    prompt:'Zeichne einen Kreis mit Radius 2 cm und zwei senkrecht zueinander stehende Durchmesser. Halbiere jeden Radius. Zeichne um diese vier Mittelpunkte je einen Kreis mit Radius 1 cm.',
    picture:() => circle(80,30,20) + path('M60 30H100M80 10V50') +
      circle(70,30,10) + circle(90,30,10) + circle(80,20,10) + circle(80,40,10),
    checks:['Gehen alle kleinen Kreise durch den grossen Mittelpunkt?', 'Berührt jeder kleine Kreis den Aussenkreis?', 'Sind alle vier Blütenblätter gleich gross?']
  },
  {
    title:'Wellen mit Perlen', tools,
    prompt:'Ergänze das Band auf einer 12 cm langen Linie. Grosse Halbkreise haben 1 cm Radius, die kleinen Kreise 5 mm. Achte auf den Wechsel.',
    picture:reveal => band(path('M10 30A10 10 0 0 1 30 30A10 10 0 0 0 50 30') +
      circle(20,25,5) + circle(40,35,5),40,1,3,reveal),
    checks:['Wechseln die Bögen zwischen oben und unten?', 'Berühren sechs kleine Kreise die Linie?', 'Liegt jede Perle genau in ihrem Bogen?']
  },
  {
    title:'Das Spiegelband', tools,
    prompt:'Setze das Band auf einer 12 cm langen Linie fort. Die Quadrate haben 2 cm Seitenlänge. Zeichne die Diagonalen und wechsle nach jedem Quadrat die Seite.',
    picture:reveal => band(path('M10 30V10H30V50H50V30M10 30 30 10M10 10 30 30 50 50M30 50 50 30'),40,1,3,reveal),
    checks:['Liegen drei Quadrate oben und drei unten?', 'Teilen die Diagonalen jedes Quadrat in vier gleiche Dreiecke?', 'Treffen sich benachbarte Quadrate jeweils an einer Ecke?']
  }
];

export function geometryRound(level = 1) {
  return [starterDrawings,drawings,challengeDrawings][level].map(task => ({...task, type:'paper', station:'geometry'}));
}

export function pattern(task, reveal) {
  return '<svg class="pattern" viewBox="0 0 160 60" role="img" aria-label="' + task.title +
    '" fill="none" stroke="currentColor" stroke-width="0.55" stroke-linejoin="round">' + task.picture(reveal) + '</svg>';
}
