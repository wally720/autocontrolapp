// All profiles face right and meet the road at y=152 in the 440 × 172 canvas.
function car({ wheels, wheelRadius, upper, ...panels }) {
  const wheelY = 152 - wheelRadius;
  const opening = wheelRadius + 4;
  const arch = x => `H${x + opening}V${wheelY}a${opening} ${opening} 0 0 0 ${-2 * opening} 0v${127 - wheelY}`;
  return {
    kind: 'car', wheels, wheelRadius, wheelY, ...panels,
    outline: `${upper}${arch(wheels[1])}${arch(wheels[0])}Z`,
    arches: wheels.map(x => `M${x + opening} 127${arch(x)}`).join(''),
  };
}

const cars = {
  sedan: car({
    wheels: [100, 341], wheelRadius: 28,
    upper: 'M47 127Q30 126 29 115L31 98Q33 90 50 88L107 81 149 49Q165 37 188 36H228Q250 36 274 51L317 79 365 81Q392 83 410 96L415 108 411 120Q404 125 381 127',
    insets: 'M119 79l36-26q13-10 34-10h38q20 0 42 14l32 22z',
    pillars: 'M144 61l-7 18h7l7-23zM202 43h7l4 36h-8z',
    detail: 'M147 79l-5 10 5 20 10 10h132l9-12 6-24-3-4M208 80l2 39M43 106h19m321 5h29',
    handles: 'M170 87h13m73 0h13',
    reflection: 'M46 93q79-9 150-10l141-2 31 3q-112 0-183 5L49 97z',
    mirror: 'M278 77l6-8q10-3 17 3l1 5-10 3z',
    trim: 'M29 120h40v9H42zm111-3h161v10H140zm233-1 42-6-3 17h-38z',
    lamps: { rear: 'M33 92l33-5-6 8-29 5z', front: 'M370 84q21 3 36 11l2 5-15-1-22-10z' },
  }),
  hatchback: car({
    wheels: [111, 324], wheelRadius: 28,
    upper: 'M65 127Q49 124 48 115l3-31 19-38q6-10 21-11l81-4q36-2 62 13l61 35 52 3q24 2 41 15l7 12-4 11-24 7',
    insets: 'M64 79l16-29q4-7 17-8l76-4q32-1 56 13l48 28z',
    pillars: 'M100 42l-8 37h9l8-37zM177 38l1 41h9l-3-41z',
    detail: 'M104 80l-4 9m20-9 22 12 10 25h119l12-12 4-18-10-8M182 80l4 37m165-5h39',
    handles: 'M129 87h11m79 0h13',
    reflection: 'M56 92q106-7 172-9l104-1 25 4q-68-1-150 3L55 96z',
    mirror: 'M256 77l5-8q10-2 18 3v5l-10 3z',
    trim: 'M48 113l27 6v9H63zm99 5h143v9H147zm214-1 33-6-3 12-28 5z',
    lamps: { rear: 'M54 79l15-3 5 5-8 13-14 4z', front: 'M351 84q21 4 34 13l2 4-20-3-15-9z' },
  }),
  suv: car({
    wheels: [108, 336], wheelRadius: 31,
    upper: 'M55 127L37 119 35 105 40 95 40 77 53 68 68 35 60 30Q129 21 204 25Q221 26 235 36L294 69 368 75Q392 78 399 87L399 95 405 103 400 119 380 127',
    insets: 'M66 65L83 37Q137 31 202 33Q215 34 228 42L275 70 110 70Z',
    pillars: 'M108 35L96 69 109 70 116 34ZM176 33H185L190 70H180Z',
    detail: 'M112 70L143 91 154 113H282L294 92 288 76 275 70M184 70L190 112M153 107L277 100 287 95M372 101H398L392 111H377',
    handles: 'M139 77h13m67 0h13',
    reflection: 'M45 78L134 80 345 76 365 81 138 85 42 82Z',
    mirror: 'M253 68l6-9q11-2 18 4l1 5-14 3z',
    trim: 'M36 104l34 8v17H47zm112 10h148v16H148zm225-5 38-7-3 18-34 10z',
    archWidth: 9,
    structure: 'M85 27L93 22 197 19 209 25 193 24 103 26Z',
    lamps: { rear: 'M40 76L48 71 79 73 68 80 40 83Z', front: 'M357 79L393 84 399 91 377 89Z' },
  }),
  pickup: car({
    wheels: [100, 342], wheelRadius: 32,
    upper: 'M44 127L24 120 21 107 26 104V66H139L150 29Q153 21 166 21H243Q258 22 273 36L310 65 385 69 410 78 411 101 418 105 413 120 385 127',
    insets: 'M151 65L160 31Q161 29 168 29H243Q254 30 264 39L295 65Z',
    pillars: 'M211 29H220L222 65H213Z',
    detail: 'M26 70H139V117M151 66L147 80V113H292L303 84 295 65M217 66V113M384 101H411M150 106H293',
    handles: 'M162 74h13m54 0h13',
    reflection: 'M29 78H298L369 71 392 77 301 82H29Z',
    mirror: 'M274 64l7-9q13-4 21 4v5l-12 4z',
    trim: 'M25 105l37 8v17H42l-17-9zm118 10h156v15H143zm242-5 33-8-3 21-29 7z',
    archWidth: 8,
    lamps: { rear: 'M26 73h12v21l-12 4z', front: 'M377 74L409 80V94H397V86L382 84Z' },
  }),
  sport: car({
    wheels: [100, 345], wheelRadius: 30,
    upper: 'M43 127Q26 126 24 116l7-16q9-10 47-14l35-5 47-26q24-12 59-11 35 0 65 17l38 21 55 5q26 3 39 14l6 11-6 10-32 5',
    insets: 'M137 80l34-19q21-11 47-11 31 0 60 16l24 14z',
    pillars: 'M191 54l-11 26h9l10-28z',
    detail: 'M187 81l-9 8 5 20 12 9h94l10-10 5-20-2-8m-158 28 35-8-10 16h-21m231-4 37-1',
    handles: 'M201 87l15-1',
    reflection: 'M36 101l53-11 61-5 79-3 108 1 41 7q-102-5-149-3l-79 3-62 5z',
    mirror: 'M280 78l6-8q9-1 15 4l-1 5-11 2z',
    trim: 'M25 117l35 2v10H39zm113 1 63 4 106-6v13H139zm245 1 39-9-4 13-34 6z',
    lamps: { rear: 'M34 96q12-7 38-9l-8 6-32 7z', front: 'M373 87q26 3 39 13l3 4-18-3-22-10z' },
  }),
  van: car({
    wheels: [99, 347], wheelRadius: 28,
    upper: 'M46 127Q34 127 32 114V37q0-13 17-13h210q29 0 51 21l36 34 32 5q20 4 26 17l4 14-6 9-18 3',
    insets: 'M48 71V44q0-8 10-8h194q28 0 47 17l25 23h-77l-14-5z',
    pillars: 'M115 36h8v35h-8zM225 36h10l5 36-10-1z',
    detail: 'M119 73v25l19 22h93l13-20V76m0 27v17h62M320 76l10 8-9 14m-192-14h101m149 23h26',
    handles: 'M151 91h14m101-6h15',
    reflection: 'M47 79h178l23 3h100l23 5H246l-21-2H47z',
    mirror: 'M302 75l4-8q12-4 22 2l3 6-12 5z',
    trim: 'M31 108l35 8v13H44l-13-10zm106 10h175v11H137zm246-4 24-6v15l-23 6z',
    lamps: { rear: 'M34 73h9v23l-10 5z', front: 'M362 83l16 3q15 3 22 12l-7 1-21-8z' },
  }),
};

function motorcycle({ wheels, wheelRadius, ...panels }) {
  return { kind: 'motorcycle', wheels, wheelRadius, wheelY: 152 - wheelRadius, ...panels };
}

const motorcycles = {
  sport: motorcycle({
    wheels: [116, 322], wheelRadius: 30, fork: [288, 61], swing: [200, 105],
    outline: 'M77 66l28-4 55 9 21-1 18-13q16-8 40-2l14 7 16-16 24 2q19 5 36 22l-9 10-22 8-15 28q-7 9-27 13l-54-4-10-16 16-22-28-1-40-1-42-9zM289 101q16-18 44-14l15 5-2 7q-31-11-53 8z',
    insets: 'M103 64q28 0 55 7l26-2 13 10-29 4-45-7z',
    screen: 'M264 51l10-19q6-5 18 0l12 22-15-6z',
    structure: 'M175 80l48-4 30 22-18 26-51-6-16-18zM265 55l20-12 10 9-16 15z',
    engine: 'M185 94l20-8 14 13-9 20-23-1-8-10z',
    exhaust: 'M191 114l-24-5-28-13-8 6 27 16 28 6z',
    controls: 'M280 51l-11-10h-13',
    detail: 'M208 80l43-1 27-15m-30 26 32-7-15 16h-28m-15 15 43 4 10-9',
    reflection: 'M186 71q20-18 47-13l17 7-21-3q-21 0-38 12zm66 7 24-22 27 3-25 2z',
    lamps: { rear: 'M78 66l27 3 10 6-24-2z', front: 'M295 64l22 2 8 5-11 7-22-6z' },
  }),
  naked: motorcycle({
    wheels: [122, 321], wheelRadius: 30, fork: [281, 61], swing: [200, 108],
    outline: 'M88 67l28 1 42 5 24-2 17-16q6-5 24-5 21 0 34 14l-8 14-29 7-13 11-16-9-19-5-37 2-31-8zM276 62l16-5 10 8 1 12-10 9-16-7-5-10zM291 101q19-17 43-12l13 5-2 7q-29-13-51 6z',
    insets: 'M110 69l47 5 24-2 9 7-16 5-35-2-22-6z',
    structure: 'M169 83l28 15 47-22 22-8-14 19-21 38-39 9-20-19zM267 64l10-13 11 3-5 14z',
    engine: 'M190 103l17-17 25 1 5 13-12 22-25 5-15-10z',
    exhaust: 'M222 103q-3 21-15 21l-29-5-33 1-1 9 36 3 33 1q12-2 16-28z',
    controls: 'M280 55l-10-14h-17m18 2 14-8 7 1',
    detail: 'M217 75l22-7 13-5m-56 40 28-7m-27 13 23-5m-24 12 18-3',
    reflection: 'M182 72l19-14q11-7 27-4l16 6-21-1q-16 1-33 16z',
    lamps: { rear: 'M89 67l17 4 9 6-18-2z', front: 'M292 61l8 6v9l-8 6-6-6v-9z' },
  }),
  scooter: motorcycle({
    wheels: [136, 305], wheelRadius: 23, fork: [273, 71], swing: [178, 122],
    outline: 'M94 109q6-31 27-41 16-12 57-8l28 9-3 10-15 9 3 19h41l11-35 9-20 18-14 22 9 7 17-11 26-21 10-17 36h-80l-13-21q-16-20-46-11zM277 114q20-16 43-8l9 6-4 6q-20-12-45 2z',
    insets: 'M122 67q22-12 56-8 16 1 29 9l-2 6-23 4-63-3z',
    structure: 'M155 103l20 3 15 14-7 15h-37l-14-9zM237 109h20l-10 13h-59l-4-9z',
    engine: 'M140 114h33l12 6-5 14h-40l-11-6z',
    exhaust: 'M113 132l42-4 16 2-2 8-52 2z',
    controls: 'M261 48l-14 3-11 5h-9m19-4 3-20 9-2',
    detail: 'M105 94q19-10 45-6l24 7m-10 18 17 11h63m6-42 15-9',
    reflection: 'M102 98q12-20 39-19l38 3-6 6q-49-7-71 10zm151-34 16-20 17 4-16 3z',
    lamps: { rear: 'M101 93l20-6 7 1-6 6-24 9z', front: 'M271 44l17 6 7 9-7 9-21-7z' },
  }),
  dual: motorcycle({
    wheels: [116, 324], wheelRadius: 33, fork: [270, 59], swing: [192, 103], offroad: true,
    outline: 'M77 53l31 4 42 10 37-2 19-14 23-3 24 10-17 30-18 17-20-8-34-12-37-2-38-19zM257 41l24 2 12 13-5 15-22 1-13-11zM278 74q17-11 44-6l35 7-4 7-35-4-29 5z',
    insets: 'M106 55l44 10 36-2 19-9 12 5-21 14-42 4-42-15z',
    screen: 'M252 45l-6-17 9-7 11 21z',
    structure: 'M164 87l39-17 35 11-9 29-15 18-27 3-21-15zM257 63l9-13 13 9-10 14z',
    engine: 'M184 97l20-12 23 5 1 11-12 21-23 3-15-12z',
    exhaust: 'M169 92l-34-7-17-9-12 7 19 13 40 9zM221 104l-3 13-12 9 4 4 16-10 4-14z',
    controls: 'M267 54l-12-15-16 2m17-3 10-7 9 2',
    detail: 'M189 76l29-7 20-13m-41 42 24-5m-24 11 20-4m-22 10 19-3',
    reflection: 'M183 72l25-17 20-3 14 4-16 1-18 5-15 12zM285 75q21-7 51 0l-24-1-20 4z',
    lamps: { rear: 'M79 54l17 3 7 8-16-4z', front: 'M274 46l12 4 6 7-3 6-17-3z' },
  }),
  touring: motorcycle({
    wheels: [112, 325], wheelRadius: 30, fork: [286, 67], swing: [194, 111],
    outline: 'M73 63q4-8 15-9h46l12 14 22 8 24-4q15-20 45-22l20-15 26 6 29 15 16 17-5 10-29 12-16 26-20 8h-53l-25-22h-18l-22 19-57-5-10-11 1-20 10-12zM294 102q20-18 46-11l14 6-3 8q-30-14-54 5z',
    insets: 'M132 66l37 11q17 0 31-11l28 1-8 12-26 14h-31l-18-13z',
    screen: 'M252 43l1-23 22-2 16 25-16-5z',
    structure: 'M143 99l39-12 47 10 8 30-47 7-25-14zM270 68l16-15 11 9-7 13z',
    engine: 'M186 102l21-11 21 10 4 13-13 15h-28l-10-15z',
    exhaust: 'M92 120l67 4 24-5 7 8-29 8-67-6z',
    controls: 'M272 54l-13-8-14 4m18-2-9-14h-9',
    detail: 'M79 91l64-1 13 8-14 17-53-3-10-6zm16-29h29m113 22 43-10m-40 22 35-7m-46 28h31',
    reflection: 'M78 63l49-3 8 4-57 4zm7 32 51-2 13 5-55 1zm111-23q18-14 42-17l17-11 25 2-17 2-20 13q-22 0-42 13z',
    lamps: { rear: 'M77 58l19 1-3 9-19 2z', front: 'M293 53l17 8 12 11-8 7-25-13z' },
  }),
  cruiser: motorcycle({
    wheels: [101, 342], wheelRadius: 29, fork: [277, 64], swing: [184, 110],
    outline: 'M66 113q3-19 21-28 20-11 47 0l18 6 24 1 16-11 14-16q7-8 27-8 19 0 32 15l-9 11-42 10-37 11-24-3-27-8q-33-11-54 23zM286 63q18-7 30 5l-1 10-17 5-13-6zM314 102q17-16 42-11l15 8-4 6q-24-13-48 4z',
    insets: 'M134 84l20 5 24 2 14-10 12 5-8 10-21 8-23-6z',
    structure: 'M140 101l49-11 25-3 57-18 15-5 5 9-47 53-61 7-37-15z',
    engine: 'M174 100l15-7 18 18 9-21 15 3 4 8-11 26-25 3z',
    exhaust: 'M121 125h63l23-9 27-3 2 7-27 3-20 9h-68zm1 10h76l21-7 22-2v6l-23 2-19 7h-75z',
    controls: 'M280 65l-11-22-21-10-10 2m27 7 1-11 10-4',
    detail: 'M182 100l15 15m-11-17 16 16m17-17-9 18m15-15-8 18m-4-40 26-4',
    reflection: 'M72 103q18-21 43-19l22 6q-43-10-65 15zm124-24q13-18 36-18 16 0 24 9l-15-4q-20-3-40 15z',
    lamps: { rear: 'M70 103l9-10 14-5-4 7-15 11z', front: 'M305 63l10 5-1 10-9 3-5-8z' },
  }),
};

export function selectVehicleDrawing(profile) {
  const { type, body, color } = profile ?? {};
  const paint = typeof color === 'string' && /^#[\da-f]{6}$/i.test(color) ? color : undefined;
  let shape = null;
  if (type === 'car' && Object.hasOwn(cars, body)) shape = cars[body];
  if (type === 'motorcycle') {
    shape = Object.hasOwn(motorcycles, body) ? motorcycles[body] : motorcycles.naked;
  }
  return { shape, paint };
}
