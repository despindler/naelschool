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

function travel({id}) {
  switch (id) {
    case 'boat': return `<path fill="#fac643" d="M125 9V57M125 11l-30 8 30 8Z"/>
      <path d="M52 66V36H113L138 61" fill="#adf0f5"/><path d="M87 36V61M45 35H119" stroke-width="6"/>
      <rect x="6" y="54" width="23" height="40" rx="5" fill="#416795"/>
      <path d="M20 62H102L188 46Q170 92 142 96H44Z" fill="#fff"/>
      <path d="M30 77Q96 85 176 67L146 96H43Z" fill="#f66a46"/>
      <path d="M8 100q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0" stroke="#38bbd8" stroke-width="6" fill="none"/>`;
    case 'snowcat': return `<rect x="21" y="68" width="157" height="37" rx="19" fill="#3b4761"/>
      ${[47,83,119,155].map(x=>`<circle cx="${x}" cy="86" r="12" fill="#98b6c6"/>`).join('')}
      <path fill="#ffaf33" d="M26 72V36H69V17H129L146 52 176 57V72Z"/>
      <path fill="#87e4ee" d="M80 25H121L133 50H80Z"/><path d="M104 25V48M36 49H59M36 59H59"/>
      <path fill="#f6693f" d="M89 17V8H105V17Z"/>`;
    case 'ship': return `<ellipse cx="98" cy="73" rx="76" ry="29" fill="#5550a7"/>
      <path d="M51 67Q53 6 102 11Q145 12 147 67Z" fill="#5be2ef"/>
      <path d="M68 42Q76 25 93 25" stroke="white" stroke-width="7" fill="none"/>
      <ellipse cx="100" cy="66" rx="91" ry="21" fill="#dbccff"/>
      ${[31,65,100,135,169].map(x=>`<circle cx="${x}" cy="67" r="7" fill="#62ffe9"/>`).join('')}
      <path d="M52 95Q92 110 148 95" stroke="#26cfe0" stroke-width="8" fill="none" stroke-dasharray="13 10"/>`;
    case 'drill': return `<g transform="rotate(28 100 58)"><path d="M68 9H102V106" fill="none" stroke-width="8"/>
      <rect x="60" y="3" width="28" height="13" rx="4" fill="#fc8e28"/>
      ${[30,52,74].map(y=>`<path fill="#58cbea" d="M79 ${y}l46 14v12L79 ${y+11}Z"/>`).join('')}</g>`;
    case 'oceanKit': return rod({color:'#ed583a',value:30})+'<g transform="translate(114 54) scale(.52)">'+reel({color:'#eda62c',value:55})+'</g>';
    case 'plasma': return '<path d="M86 59Q162 80 191 18" fill="none" stroke="#58f5f0" stroke-width="9"/>'+rod({color:'#ac54ea',value:48})+'<path d="M114 25l5 10 12 3-10 5-2 12-5-10-12-4 10-4Z" fill="#ff8aea"/>';
    case 'thermo': return `<rect x="67" y="8" width="66" height="84" rx="15" fill="#fac043"/><rect x="76" y="18" width="48" height="40" rx="7" fill="#2967a4"/>
      <path d="M80 38H88L92 26 98 50 105 32 109 38H119" stroke="#8ef9ff" fill="none"/>
      <path d="M95 92V106H104V92" fill="#9ddaf0"/><circle cx="100" cy="73" r="8" fill="#f65d54"/>`;
    case 'portal': return `<ellipse cx="100" cy="59" rx="52" ry="54" fill="#9a76dc"/><ellipse cx="100" cy="59" rx="43" ry="45" fill="#30246b"/>
      <path d="M100 59q-19 5-11-11t28-5q20 23-3 40T70 64" stroke="#50f6ed" stroke-width="5" fill="none"/>
      <path fill="#ffb9fe" d="M141 8l5 13 12 5-12 5-5 14-5-14-14-5 14-5Z"/>`;
    default: return `<rect x="40" y="9" width="120" height="94" rx="12" fill="#394b71"/><circle cx="100" cy="54" r="39" fill="#0a5359"/>
      <circle cx="100" cy="54" r="24" stroke="#27be9c" fill="none"/><path d="M100 54 121 21 138 49Z" fill="#5df8b3" stroke="none"/>
      <circle cx="77" cy="54" r="5" fill="#ffcf36"/><circle cx="109" cy="78" r="4" fill="#81fddc"/>`;
  }
}

export function art(item) {
  return svg(({rod,line,bait,reel,travel})[item.slot](item));
}

function alien(id,color,fin) {
  const dots = Array.from({length:9},(_,i)=>`<circle cx="${60+i*9}" cy="${51+Math.cos(i*2)*9}" r="${2+i%3}" fill="#bafffa" stroke="none"/>`).join('');
  const eye = (x,y)=>`<circle cx="${x}" cy="${y}" r="9" fill="#fffcb5"/><circle cx="${x+1}" cy="${y}" r="4" fill="#221847"/>`;
  if (id===19) return `<g stroke="${fin}" stroke-width="8" fill="none">
    ${Array.from({length:8},(_,i)=>`<path d="M${72+8*i} 60q${(i-3)*9} 18 ${(i-3)*11} 31t${(i-4)*5} ${i%2 ? 13 : -4}"/>`).join('')}</g>
    <path d="M53 55Q50 5 99 5T145 56L164 28Q174 67 122 78H78Q29 64 36 28Z" fill="${color}"/>
    ${eye(77,49)}${eye(100,39)}${eye(123,49)}
    <path d="M90 61Q100 72 110 61" fill="none"/><path d="M60 35Q84 0 139 28" fill="none" stroke="#ffeba0" stroke-dasharray="4 9" stroke-width="6"/>`;
  if (id===16) return `<path d="M98 59Q42 88 14 36Q37 63 94 51" fill="${fin}"/>
    <path d="M63 57Q77 38 77 8Q109 29 147 29L178 49L187 37 182 62 151 77Q119 83 84 109Q88 79 63 57Z" fill="${color}"/>
    <path d="M82 19 99 42 133 36M89 95 104 71 134 75" stroke="${fin}" stroke-width="5" fill="none"/>
    ${eye(153,49)}${dots}`;
  if (id===17) return `<path d="M59 58 40 28 15 20 30 56 17 93 56 76 92 110 108 76 151 86 135 58 144 18 104 31 85 7Z" fill="${fin}"/>
    <path d="M42 58 87 26 148 30 183 58 133 83 80 78Z" fill="${color}"/>
    <path d="M42 58 97 62 87 26 130 57 80 78M97 62 133 83" fill="#89ffef" stroke="#2179aa"/>
    ${eye(147,52)}${eye(127,45)}<path d="M133 29Q148 10 168 17" fill="none"/><circle cx="170" cy="16" r="7" fill="#fff988"/>`;
  return `<path fill="${fin}" d="M62 62Q30 74 18 28L6 7Q39 11 38 32L54 12Q62 28 43 42Z"/>
    <path d="M36 39C65 82 83 8 151 25Q200 37 185 70C160 107 44 102 36 39Z" fill="${color}"/>
    <path fill="#bdb6ff" d="M57 74Q113 88 188 61Q175 114 57 74Z"/>
    <path d="M115 67Q97 113 68 98Z" fill="${fin}"/>${dots}${eye(150,55)}
    <path d="M101 34Q76 10 139 9" fill="none" stroke="#52dedb" stroke-width="4"/><circle cx="140" cy="9" r="6" fill="#ffbeed"/>`;
}

export function fishArt({id,color,fin}) {
  if (id>=16) return svg(alien(id,color,fin),'fish-art');
  if (id===11 || id===15) return svg(`<path d="M58 57Q110 40 182 57Q150 103 58 57" fill="#e9f8ff"/>
    <path fill="${color}" d="M37 57 7 11 15 54 7 93 39 68 72 73 99 104 96 74Q151 87 178 66L156 63 194 58Q176 39 123 34L97 6 96 36Z"/>
    <path d="M132 45l-3 15m-5-15-3 15m-6-15-3 15M156 64l5 4 4-4 4 4" stroke-width="2" fill="none"/>
    <circle cx="157" cy="52" r="4" fill="#172941"/>`,'fish-art');
  if (id===8 || id===10) return svg(`<path d="M37 57 7 11 20 56 7 97 37 64 79 84 102 107 101 78 150 80 186 61 171 55 184 52Q180 26 152 25L121 25 87 9 90 30Z" fill="${fin}"/>
    <path d="M34 59Q98 ${id===8 ? 11 : -3} 166 34L185 53 172 57 183 63Q127 102 34 59Z" fill="${color}"/>
    <path d="M39 59Q118 75 173 63Q119 105 39 59Z" fill="${id===8 ? '#ffe960' : '#afddff'}" stroke="none"/>
    <path d="M57 55 132 39M78 60 133 53" stroke="#fffdb4" stroke-width="5" stroke-dasharray="1 10"/>
    <circle cx="156" cy="47" r="7" fill="white"/><circle cx="158" cy="47" r="3"/>
    <path d="M139 55 98 72 129 68Z" fill="${fin}"/>`,'fish-art');
  const spots = [2,5,6,7,12,13,14].includes(id);
  const dots = Array.from({length:20}, (_,i) =>
    `<circle cx="${56+i%10*8}" cy="${42+Math.floor(i/10)*11+Math.sin(i*4)*4}" r="${i%3+1}" fill="${id === 6 ? '#e6e690' : id === 2 && i%3 === 0 ? '#d8462c' : '#233f50'}" stroke="none"/>`).join('');
  const pike = id === 6, catfish = id === 7, spiny = id === 1 || id === 4 || id === 9;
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
  if (id === 14) return svg('<g transform="translate(0 -14) scale(1 1.24)">'+body+'<circle cx="145" cy="43" r="6" fill="#ffebb8"/><circle cx="145" cy="43" r="3"/></g>','fish-art');
  return svg([3,4,6].includes(id) ? '<g transform="translate(0 14) scale(1 .75)">'+body+'</g>' : body,'fish-art');
}
