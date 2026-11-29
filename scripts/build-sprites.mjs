import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const SHEET_W = 256;
const SHEET_H = 128;

// Shared pixel palette (Ant Design 5 inspired + rich retro pixel shading)
const PALETTE = {
  '.': null,
  'k': '#0f172a', // crisp dark outline
  'w': '#ffffff', // pure white highlight
  's': '#e6f4ff', // soft ice highlight
  'b': '#1677ff', // Ant primary blue
  'B': '#0958d9', // deep blue shade
  'l': '#69b1ff', // light sky blue
  'g': '#52c41a', // emerald green
  'G': '#237804', // deep green
  't': '#13c2c2', // bright teal wing
  'T': '#08979c', // dark teal
  'y': '#faad14', // gold / amber
  'Y': '#ffd666', // bright gold highlight
  'o': '#d46b08', // bronze / orange shade
  'O': '#fa541c', // flame orange
  'r': '#ff4d4f', // ruby red
  'R': '#a8071a', // deep red
  'p': '#722ed1', // diamond violet
  'P': '#b37feb', // lavender light
  'm': '#eb2f96', // legend magenta
  'M': '#ff85c0', // pink light
  'c': '#8c8c8c', // silver / steel mid
  'C': '#d9d9d9', // silver light
  'd': '#434343', // slate dark
  'n': '#ad6800'  // saddle brown
};

function makeMascot(variant = 'happy') {
  // Base 24x24 grid
  const base = [
    '........................',
    '..........kkk...........',
    '.........kYYyk..........',
    '........kYyyk...........',
    '.......kkkkkkk..........',
    '......klllllllk.........',
    '.....klbbbbbbblk........',
    '....klbwwwwbwwwwk.......',
    '....kbwwwwwwbwwwbk......',
    '....kbwwkkwbwkkwbk......',
    '....kbwwkkwbwkkwbk......',
    '....kbbwwwwwwwwwbk......',
    '....kbbbkkYYykkbbk......',
    '....kBbbkYyyykbbbB......',
    '...kttBbbkkkkbbBttk.....',
    '..ktTtkbssssssbkTttk....',
    '..ktTtkbssssssbkTttk....',
    '..ktT.kbssssssbk.Ttk....',
    '...kk.kBssssssBk.kk.....',
    '......kBBBBBBBBk........',
    '.......kBBBBBBk.........',
    '.......kkyk.kykk........',
    '......kYYyk.kYYyk.......',
    '........................'
  ].map((r) => r.split(''));

  const set = (x, y, ch) => {
    if (y >= 0 && y < 24 && x >= 0 && x < 24) base[y][x] = ch;
  };

  if (variant === 'celebrate') {
    // Happy curved eyes
    for (let x = 7; x <= 9; x++) { set(x, 9, 'w'); set(x, 10, 'w'); }
    set(7, 10, 'k'); set(8, 9, 'k'); set(9, 10, 'k');
    for (let x = 13; x <= 15; x++) { set(x, 9, 'w'); set(x, 10, 'w'); }
    set(13, 10, 'k'); set(14, 9, 'k'); set(15, 10, 'k');
    // Raised celebratory wings
    for (let y = 10; y <= 14; y++) { set(1, y, 'k'); set(2, y, 't'); set(3, y, 'T'); }
    set(2, 9, 'k'); set(3, 10, 'k');
    for (let y = 10; y <= 14; y++) { set(20, y, 'T'); set(21, y, 't'); set(22, y, 'k'); }
    set(21, 9, 'k'); set(20, 10, 'k');
    // Clear lower wings
    for (let y = 15; y <= 18; y++) {
      set(2, y, '.'); set(3, y, '.'); set(4, y, '.');
      set(19, y, '.'); set(20, y, '.'); set(21, y, '.');
    }
    // Sparkle star top right
    set(19, 2, 'Y'); set(18, 3, 'Y'); set(19, 3, 'w'); set(20, 3, 'Y'); set(19, 4, 'Y');
  } else if (variant === 'think') {
    // Flat thinking eye on right + '?' badge
    set(13, 9, 'w'); set(14, 9, 'w'); set(15, 9, 'w');
    set(13, 10, 'k'); set(14, 10, 'k'); set(15, 10, 'k');
    // Yellow '?' spark top right
    set(18, 2, 'k'); set(19, 2, 'Y'); set(20, 2, 'Y'); set(21, 2, 'k');
    set(21, 3, 'Y'); set(20, 4, 'Y'); set(19, 5, 'Y'); set(19, 7, 'Y');
  } else if (variant === 'listen') {
    // Crisp headphones band & earcups
    for (let x = 6; x <= 17; x++) { set(x, 4, 'd'); set(x, 3, 'k'); }
    for (let y = 6; y <= 11; y++) {
      set(2, y, 'k'); set(3, y, 'O'); set(4, y, 'y');
      set(19, y, 'y'); set(20, y, 'O'); set(21, y, 'k');
    }
    set(3, 5, 'k'); set(20, 5, 'k');
    set(3, 12, 'k'); set(20, 12, 'k');
  } else if (variant === 'coach') {
    // Visor cap + green check badge
    for (let x = 7; x <= 16; x++) { set(x, 4, 'r'); set(x, 5, 'R'); }
    for (let x = 15; x <= 20; x++) { set(x, 5, 'k'); set(x, 4, 'k'); }
    // Check spark
    set(18, 12, 'g'); set(19, 13, 'g'); set(20, 12, 'g'); set(21, 11, 'g'); set(22, 10, 'g');
  }

  return base.map((r) => r.join(''));
}

function makeShield(cLight, cMid, cDark, emblemRows) {
  const rows = [
    '......kkkk......',
    '....kkLLLLkk....',
    '..kkLLMMMMLLkk..',
    '.kLLMMMMMMMMLLk.',
    '.kLMmmmmmmmmMDk.',
    '.kLMmmmmmmmmMDk.',
    '.kLMmmmmmmmmMDk.',
    '.kLMmmmmmmmmMDk.',
    '.kLMmmmmmmmmMDk.',
    '..kLmmmmmmmmDk..',
    '..kLmmmmmmmmDk..',
    '...kLmmmmmmDk...',
    '....kLmmmmDk....',
    '.....kLmmDk.....',
    '......kDDk......',
    '.......kk.......'
  ].map((r) => r.split(''));

  const mapChar = { L: cLight, M: cLight, m: cMid, D: cDark };
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const ch = rows[y][x];
      if (mapChar[ch]) rows[y][x] = mapChar[ch];
      const em = emblemRows[y]?.[x];
      if (em && em !== '.') rows[y][x] = em;
    }
  }
  return rows.map((r) => r.join(''));
}

const ICONS_16 = {
  star_on: [
    '.......kk.......',
    '......kYYk......',
    '......kYYk......',
    '.....kYyyYk.....',
    '.kkkkkYyyYkkkkk.',
    'kYYYYYYYYyyYYYYk',
    '.kYYyyyyyyyyyyk.',
    '..kYyyyyyyyyyk..',
    '...kYyyyyyyyk...',
    '...kYyyyyyyyk...',
    '..kYyyykkYyyyk..',
    '..kYyyk..kyyyk..',
    '.kYyyk....kyyyk.',
    '.kYYk......kyyk.',
    '..kk........kk..',
    '................'
  ],
  star_off: [
    '.......kk.......',
    '......kCCk......',
    '......kCCk......',
    '.....kCccCk.....',
    '.kkkkkCccCkkkkk.',
    'kCCCCCCCCccCCCCk',
    '.kCCcccccccccck.',
    '..kCcccccccccck.',
    '...kCcccccccck..',
    '...kCcccccccck..',
    '..kCccckkCccck..',
    '..kCcck..kccck..',
    '.kCcck....kccck.',
    '.kCCk......kcck.',
    '..kk........kk..',
    '................'
  ],
  flame: [
    '.......kk.......',
    '......kOOk......',
    '.....kOyyOk.....',
    '.....kOyyOk.....',
    '....kOyyyyOk....',
    '...kOOyyyyOOk...',
    '..kOOyyYYyyOOk..',
    '..kOyyYYYYyyOk..',
    '.kOyyyYwwYyyyOk.',
    '.kOyyyYwwYyyyOk.',
    '.kOOyyYYYYyyOOk.',
    '..kOOyyyyyyOOk..',
    '..kOOOyyyyOOOk..',
    '...kkOOOOOOkk...',
    '.....kkkkkk.....',
    '................'
  ],
  crown: [
    '................',
    '.......kk.......',
    '..kk..kYYk..kk..',
    '.kYYk.kYYk.kYYk.',
    '.kYyk.kYyk.kYyk.',
    '.kYyykYyyYkYyyk.',
    '.kYyyYyyyyYyyyk.',
    '.kYyrYybYYryyyk.',
    '.kYyyYyyyyYyyyk.',
    '.kYYYYyyyyYYYYk.',
    '.kkoooooooooook.',
    '.kYYYYYYYYYYYYk.',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................'
  ],
  lock: [
    '.....kkkkkk.....',
    '....kCCccCCk....',
    '...kCCk..kCCk...',
    '...kCk....kCk...',
    '...kCk....kCk...',
    '..kkkkkkkkkkkk..',
    '.kYYYYYYYYYYYYk.',
    '.kYyyyyyyyyyyyk.',
    '.kYyyyykkyyyyyk.',
    '.kYyyyykkyyyyyk.',
    '.kYyyyykkyyyyyk.',
    '.kYyyyyyyyyyyyk.',
    '.kYYYYooooYYYYk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................'
  ],
  trophy: [
    '..kkkkkkkkkkkk..',
    '.kYYYYyyyyYYYYk.',
    'kkYyyYYYYYYyyYkk',
    'kCYyyYYYYYYyyYCk',
    'kCYyyyYYYYyyyYCk',
    'kkYyyyyyyyyyyYkk',
    '.kYYYYyyyyYYYYk.',
    '..kkYyyyyyyYkk..',
    '....kkYyyYkk....',
    '......kYYk......',
    '......kYYk......',
    '.....kYYYYk.....',
    '....kkoooook....',
    '...kYYYYYYYYk...',
    '...kkkkkkkkkk...',
    '................'
  ],
  shield: makeShield('g', 'G', 'G', [
    '................',
    '................',
    '................',
    '................',
    '................',
    '.........kk.....',
    '........kwwk....',
    '....kk.kwwk.....',
    '...kwwkwwk......',
    '....kwwwk.......',
    '.....kwk........',
    '......k.........'
  ]),
  map: [
    '................',
    '....kk....kk....',
    '..kkllkkkkggkk..',
    '.kllllkgggklllk.',
    '.kllllkgggklllk.',
    '.kllggkggyklllk.',
    '.kllggkggykgglk.',
    '.kggggkyyykgggk.',
    '.kggggkggykgggk.',
    '.kggllkgggkgggk.',
    '.kllllklllklllk.',
    '.kllllklllklllk.',
    '.kkllkkkkllkk...',
    '...kk....kk.....',
    '................',
    '................'
  ],
  headphones: [
    '....kkkkkkkk....',
    '..kkbbbbbbbbkk..',
    '.kbbllllllllbbk.',
    '.kblkk....kkbbk.',
    '.kbk........kbk.',
    '.kbk........kbk.',
    'kkbk........kbkk',
    'kOyk........kyOk',
    'kOyk........kyOk',
    'kOyk........kyOk',
    'kOyk........kyOk',
    '.kkk........kkk.',
    '................',
    '................',
    '................',
    '................'
  ],
  mic: [
    '.....kkkkkk.....',
    '....kCCwwCCk....',
    '....kCccccCk....',
    '....kCddddCk....',
    '....kCccccCk....',
    '....kCddddCk....',
    '....kCccccCk....',
    '..kk.kCCCCk.kk..',
    '.kbk..kkkk..kbk.',
    '.kbk........kbk.',
    '..kbkkkkkkkkbk..',
    '...kkkkkkkkkk...',
    '.......kk.......',
    '......kbbk......',
    '....kkbbbbkk....',
    '................'
  ],
  sparkles: [
    '......kk........',
    '.....kYYk.......',
    '....kYwwYk......',
    '..kkYwwwwYkk....',
    '.kYYwwwwwwYYk...',
    '..kkYwwwwYkk....',
    '....kYwwYk......',
    '.....kYYk..kk...',
    '......kk..kllk..',
    '.........klwwlk.',
    '...kk.....kllk..',
    '..kPPk.....kk...',
    '.kPwwPk.........',
    '..kPPk..........',
    '...kk...........',
    '................'
  ],
  passport: [
    '...kkkkkkkkkk...',
    '..kbbbbbbbbbbk..',
    '.kbllllllllllbk.',
    '.kblbYYYYYYblbk.',
    '.kblbYwwwwYblbk.',
    '.kblbYwbbwYblbk.',
    '.kblbYwwwwYblbk.',
    '.kblbYYYYYYblbk.',
    '.kblbbbbbbbbbbk.',
    '.kblbCCCCCCblbk.',
    '.kblbbbbbbbbbbk.',
    '.kblbCCCCCCblbk.',
    '.kBBBBBBBBBBBBk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................'
  ]
};

const LEAGUES_16 = {
  league_bronze:   makeShield('Y', 'o', 'n', ['.....', '', '', '', '....kkk..', '....kwwk.', '....kwwk.', '....kwwk.', '....kwwk.', '....kwwk.', '....kkk..']),
  league_silver:   makeShield('w', 'C', 'c', ['.....', '', '', '', '...kk.kk.', '...kwkwk.', '...kwkwk.', '...kwkwk.', '...kwkwk.', '...kk.kk.']),
  league_gold:     makeShield('Y', 'y', 'o', ['.....', '', '', '', '....kkk..', '....kwwk.', '....kwwk.', '....kwwk.', '....kwwk.', '....kkk..']),
  league_platinum: makeShield('s', 't', 'T', ['.....', '', '', '', '...kkkk..', '...kwwk..', '...kwkwk.', '...kwwk..', '...kwk...', '...kwk...']),
  league_sapphire: makeShield('l', 'b', 'B', ['.....', '', '', '', '...kkkk..', '...kwk...', '...kkkk..', '.....kwk.', '...kkkk..']),
  league_emerald:  makeShield('g', 'g', 'G', ['.....', '', '', '', '...kkkk..', '...kwk...', '...kkk...', '...kwk...', '...kkkk..']),
  league_diamond:  makeShield('P', 'p', 'p', ['.....', '', '', '', '....kk...', '...kwwk..', '..kwwwwk.', '..kwwwwk.', '...kwwk..', '....kk...']),
  league_legend:   makeShield('Y', 'm', 'p', ['.....', '', '', '', '....kk...', '..kwwwwk.', '...kwwk..', '..kwkkwk.', '.kwk..kwk'])
};

const SPRITES = [
  // Row 0: Mascots (24x24, y=2, stride=28)
  { name: 'mascot_happy',     x: 2,   y: 2, w: 24, h: 24, rows: makeMascot('happy') },
  { name: 'mascot_celebrate', x: 30,  y: 2, w: 24, h: 24, rows: makeMascot('celebrate') },
  { name: 'mascot_think',     x: 58,  y: 2, w: 24, h: 24, rows: makeMascot('think') },
  { name: 'mascot_listen',    x: 86,  y: 2, w: 24, h: 24, rows: makeMascot('listen') },
  { name: 'mascot_coach',     x: 114, y: 2, w: 24, h: 24, rows: makeMascot('coach') },

  // Row 1: League shields (16x16, y=32, stride=20)
  ...Object.entries(LEAGUES_16).map(([name, rows], idx) => ({
    name, x: 2 + idx * 20, y: 32, w: 16, h: 16, rows
  })),

  // Row 2: Icons & badges (16x16, y=54, stride=20)
  ...Object.entries(ICONS_16).map(([name, rows], idx) => ({
    name, x: 2 + idx * 20, y: 54, w: 16, h: 16, rows
  }))
];

function hexToRgba(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
    255
  ];
}

// Build RGBA PNG buffer cleanly with pure Node zlib
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const tBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([tBuf, data])), 0);
  return Buffer.concat([len, tBuf, data, crcBuf]);
}

function buildPng(rgba) {
  const stride = SHEET_W * 4;
  const raw = Buffer.alloc((stride + 1) * SHEET_H);
  for (let y = 0; y < SHEET_H; y++) {
    raw[y * (stride + 1)] = 0; // Filter type 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SHEET_W, 0);
  ihdr.writeUInt32BE(SHEET_H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

const rgba = Buffer.alloc(SHEET_W * SHEET_H * 4, 0);
const svgGroups = [];
const frames = {};

for (const sp of SPRITES) {
  const rects = [];
  for (let py = 0; py < sp.h; py++) {
    const row = sp.rows[py] || '';
    let px = 0;
    while (px < sp.w) {
      const ch = row[px] || '.';
      const color = PALETTE[ch];
      if (!color) { px++; continue; }
      let run = 1;
      while (px + run < sp.w && (row[px + run] || '.') === ch) run++;
      rects.push(`<rect x="${sp.x + px}" y="${sp.y + py}" width="${run}" height="1" fill="${color}"/>`);
      const [r, g, b, a] = hexToRgba(color);
      for (let rx = 0; rx < run; rx++) {
        const off = ((sp.y + py) * SHEET_W + (sp.x + px + rx)) * 4;
        rgba[off] = r; rgba[off + 1] = g; rgba[off + 2] = b; rgba[off + 3] = a;
      }
      px += run;
    }
  }
  svgGroups.push(`  <g id="${sp.name}">\n    ${rects.join('')}\n  </g>`);
  frames[`${sp.name}.png`] = {
    frame: { x: sp.x, y: sp.y, w: sp.w, h: sp.h },
    rotated: false,
    trimmed: false,
    spriteSourceSize: { x: 0, y: 0, w: sp.w, h: sp.h },
    sourceSize: { w: sp.w, h: sp.h }
  };
}

const outDir = path.resolve('assets', 'sprites');
fs.mkdirSync(outDir, { recursive: true });

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${SHEET_W}" height="${SHEET_H}" viewBox="0 0 ${SHEET_W} ${SHEET_H}" shape-rendering="crispEdges">\n${svgGroups.join('\n')}\n</svg>\n`;
fs.writeFileSync(path.join(outDir, 'dilo-sprites.svg'), svgContent, 'utf8');
fs.writeFileSync(path.join(outDir, 'dilo-sprites.png'), buildPng(rgba));

const tpJson = {
  frames,
  meta: {
    app: 'https://www.codeandweb.com/texturepacker',
    version: '1.0',
    image: 'dilo-sprites.svg',
    png: 'dilo-sprites.png',
    format: 'RGBA8888',
    size: { w: SHEET_W, h: SHEET_H },
    scale: '1'
  }
};
fs.writeFileSync(path.join(outDir, 'dilo-sprites.json'), JSON.stringify(tpJson, null, 2) + '\n', 'utf8');

const atlasJs = `// Auto-generated by scripts/build-sprites.mjs (TexturePacker JSON Hash atlas)\nwindow.DILO_SPRITE_ATLAS = ${JSON.stringify(tpJson)};\n`;
fs.writeFileSync(path.resolve('js', 'sprite-atlas.js'), atlasJs, 'utf8');

console.log(`Generated ${SPRITES.length} pixel sprites -> assets/sprites/{dilo-sprites.svg,dilo-sprites.png,dilo-sprites.json} + js/sprite-atlas.js`);
