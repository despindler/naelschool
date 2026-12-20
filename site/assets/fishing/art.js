function svg(body, cls = 'gear-art') {
  return `<svg class="${cls}" viewBox="0 0 200 118" aria-hidden="true" stroke="#263f57" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
}

function rod({color,value}) {
  return `<g transform="rotate(-25 100 59)">
    <path d="M0 60 196 55V57L0 68Z" fill="${color}"/>
    <rect x="3" y="56" width="37" height="15" rx="5" fill="#dca163"/>
    <rect x="39" y="57" width="20" height="13" rx="2" fill="#384d5d"/>
    <rect x="59" y="57" width="22" height="12" rx="5" fill="#eaba7c"/>
    <path d="M9 58V69M28 58V69M69 59V67M86 61V66" stroke-width="2"/>
    <path d="M49 69V80L64 85" fill="none" stroke-width="6"/>
    <circle cx="52" cy="85" r="12" fill="${color}"/><circle cx="52" cy="85" r="5" fill="#ffd589"/>
    <path d="M52 86 62 96H70" stroke-width="5" fill="none"/>
    <path d="M62 85 103 72 146 66 177 62 196 60" stroke="#6989a1" stroke-width="1.6" fill="none"/>
    <path d="M96 67Q102 84 109 65M141 62Q145 75 151 62M174 61Q178 69 181 60M193 58Q196 65 198 57" fill="none" stroke-width="2"/>
    <path d="M90 60H${99+value}" stroke="${color}"/>
  </g>`;
}

function line({color,value}) {
  return `<path fill="none" stroke="${color}" stroke-width="2" d="M49 62C4 63 9 113 55 103Q70 99 59 89"/>
    <g transform="rotate(-10 100 59)">
      <ellipse cx="101" cy="78" rx="61" ry="26" fill="#3b5271"/>
      <path fill="${color}" d="M47 38H155V75C151 105 52 107 47 75Z"/>
      <path stroke="#fff" opacity=".6" stroke-width="2" fill="none" d="M49 59C55 87 143 87 154 59M49 66C55 94 143 94 154 66M49 73C55 101 143 101 154 73"/>
      <ellipse cx="101" cy="39" rx="61" ry="28" fill="#eff7ff"/>
      <ellipse cx="101" cy="38" rx="52" ry="22" fill="${color}"/>
      <ellipse cx="101" cy="38" rx="${11+value/7}" ry="8" fill="#203b55"/>
      <path d="M61 36Q69 25 92 25M142 40Q130 52 114 51" stroke="#fff" stroke-width="4" fill="none"/>
    </g>`;
}

function reel({color,value}) {
  return `<g transform="rotate(-12 105 65)">
    <path fill="#687e8d" d="M67 8H150L143 17H114L108 52H91L97 18H71Z"/>
    <path fill="${color}" d="M43 46Q46 29 74 28L103 41Q123 48 120 80Q109 105 78 95L47 77Z"/>
    <path fill="#e4ebf4" d="M122 44H166V85H122Z"/>
    <path d="M133 46V82M139 46V82M145 46V82M151 46V82" stroke="#94abb9"/>
    <rect x="157" y="${39-value/12}" width="10" height="${51+value/6}" rx="4" fill="${color}"/>
    <rect x="111" y="37" width="14" height="53" rx="4" fill="#425b73"/>
    <path d="M119 84Q179 118 176 63Q171 23 119 40" stroke="#465773" stroke-width="4" fill="none"/>
    <circle cx="83" cy="67" r="24" fill="#254563"/><circle cx="83" cy="67" r="16" fill="${color}"/>
    <circle cx="83" cy="67" r="8" fill="#ffdb8b"/><path d="M83 67 60 93H36" stroke-width="7" fill="none"/>
    <rect x="23" y="83" width="17" height="24" rx="7" fill="#526482"/>
    </g>`;
}

function bait({id,color}) {
  if (id === 'worm') return `<path d="M34 78C39 20 85 16 80 59S139 113 168 34" fill="none" stroke-width="26" stroke="#9e4438"/>
    <path d="M34 78C39 20 85 16 80 59S139 113 168 34" fill="none" stroke-width="20" stroke="${color}"/>
    <path d="M34 78C39 20 85 16 80 59S139 113 168 34" fill="none" stroke-width="21" stroke="#b35043" stroke-dasharray="1 12"/>`;
  const hook = '<path fill="none" d="M69 54V99Q51 111 48 89L54 93M69 99Q82 108 87 90L83 94"/>';
  if (id === 'spinner') return hook + `<g transform="rotate(-19 100 52)">
    <path d="M62 45H170"/><circle cx="173" cy="45" r="5" fill="none"/>
    <path fill="#df6636" d="M58 45Q84 23 117 45Q86 68 58 45Z"/>
    <path fill="${color}" d="M139 45Q37 23 31 48Q15 108 139 45Z"/>
    <path d="M40 55Q56 42 102 47" fill="none" stroke="#fff3ae" stroke-width="6"/>
    <circle cx="58" cy="65" r="5" fill="#de623e" stroke="none"/></g>`;
  return (id === 'wobbler' ? hook+'<path d="M156 61 177 87 145 77Z" fill="#b5dee9"/>' : '') +
    `<path fill="${color}" d="M19 22Q38 39 51 47C118 2 169 29 180 54Q143 100 52 62L25 87Z"/>
    <path fill="#ffdb70" stroke="none" d="M49 55Q129 69 173 53Q139 89 49 58Z"/>
    <path d="M78 37 83 49M96 32 102 47M118 30 123 43" stroke-width="6"/>
    <circle cx="150" cy="45" r="10" fill="#fff"/><circle cx="152" cy="46" r="4"/>`;
}

export function art(item) {
  return svg(({rod,line,bait,reel})[item.slot](item));
}

export function fishArt({id,color,fin}) {
  const spots = [2,5,6,7].includes(id);
  const dots = Array.from({length:20}, (_,i) =>
    `<circle cx="${56+i%10*8}" cy="${42+Math.floor(i/10)*11+Math.sin(i*4)*4}" r="${i%3+1}" fill="${id === 6 ? '#e6e690' : id === 2 && i%3 === 0 ? '#d8462c' : '#233f50'}" stroke="none"/>`).join('');
  const pike = id === 6, catfish = id === 7, spiny = id === 1 || id === 4;
  const dorsal = spiny ? 'M55 45 60 21 75 33 83 13 93 20 103 7 111 18 121 10 136 40' :
    pike ? 'M44 49 48 13 66 21 83 44' : catfish ? 'M106 36Q115 14 128 38' : 'M73 38 104 14 113 35';
  const profile = pike ? 'M34 58Q86 17 146 38L160 51 189 51 174 60 194 61Q186 77 136 79Q82 85 34 58Z' :
    catfish ? 'M34 58C101 36 99 16 156 29Q186 33 189 52L170 57 189 63Q162 102 34 58Z' :
    'M36 58Q116 -6 191 55L177 61 188 64Q118 116 36 58Z';
  const markings = spiny ? '<path d="M65 41 72 60M82 34 88 59M100 31 105 56M119 33 122 55" opacity=".55" stroke-width="6"/>' :
    '<path d="M71 49q6 9 12 0t12 0 12 0 12 0M76 57q6 9 12 0t12 0 12 0" fill="none" stroke="#e6f9fd" opacity=".65"/>';
  const eye = pike ? 148 : 162;
  const body = `<path fill="${fin}" d="${dorsal}M66 74 83 99 100 78M125 76 141 98 150 74"/>
    <path fill="${fin}" d="${catfish ? 'M44 58Q0 17 5 60T44 58Z' : 'M49 57 8 25 16 54 8 89Z'}"/>
    <path fill="${color}" d="${profile}"/>
    <path d="M47 61Q120 86 177 66Q115 ${catfish || pike ? 94 : 106} 47 61Z" fill="#fff2b6" stroke="none"/>
    ${id === 5 ? '<path d="M40 58Q93 43 157 53Q105 70 40 58Z" fill="#ef8e98" stroke="none"/>' : ''}
    ${spots ? dots : markings}
    <path d="M${pike ? 133 : 146} 38Q129 56 146 74" fill="none" stroke-width="2"/>
    <path d="M132 59 105 66Q120 81 132 59Z" fill="${fin}" stroke-width="2"/>
    <circle cx="${eye}" cy="49" r="8.5" fill="${id === 0 ? '#f37946' : '#fff8d6'}"/><circle cx="${eye+2}" cy="49" r="4" fill="#1e3546"/>
    ${catfish ? '<path d="M175 59Q209 63 177 102M177 59Q202 41 198 85M176 59Q187 92 159 91" fill="none" stroke-width="2"/>' : ''}`;
  return svg([3,4,6].includes(id) ? '<g transform="translate(0 14) scale(1 .75)">'+body+'</g>' : body,'fish-art');
}
