/* WORD FORGE — the house shop.
   Every item you can buy, and the code that draws the house.
   To add an item, copy a line in the catalog and change it. Costs are in blocks. */
window.HOUSE = (function () {
  'use strict';

  const items = [];
  const add = (cat, id, name, cost, extra) => items.push(Object.assign({ cat, id, name, cost }, extra || {}));

  // ---------- Build: parts of the house itself ----------
  add('build', 'walls', 'Walls', 5, { icon: '🧱', first: true });
  add('build', 'roof', 'Roof', 10, { icon: '🔺', needs: 'walls' });
  add('build', 'door', 'Door', 8, { icon: '🚪', needs: 'walls' });
  add('build', 'path', 'Stone Path', 10, { icon: '🪨', needs: 'door' });
  add('build', 'mailbox', 'Mailbox', 12, { icon: '📫', needs: 'walls' });
  add('build', 'flag', 'Flag', 15, { icon: '🚩', needs: 'roof' });
  add('build', 'chimney', 'Chimney', 20, { icon: '🏭', needs: 'roof' });
  add('build', 'fence', 'Fence', 25, { icon: '🪵', needs: 'walls' });
  add('build', 'porch', 'Porch', 30, { icon: '⛱️', needs: 'door' });
  add('build', 'lights', 'Lights', 40, { icon: '💡', needs: 'walls' });
  add('build', 'floor2', 'Upstairs', 60, { icon: '🏠', needs: 'roof' });
  add('build', 'dish', 'Dish', 70, { icon: '📡', needs: 'roof' });
  add('build', 'garage', 'Garage', 80, { icon: '🅿️', needs: 'walls' });
  add('build', 'balcony', 'Balcony', 100, { icon: '🌇', needs: 'floor2' });
  add('build', 'solar', 'Sun Panels', 120, { icon: '🔋', needs: 'roof' });
  add('build', 'floor3', 'Top Floor', 150, { icon: '🏢', needs: 'floor2' });
  add('build', 'tower', 'Tower', 250, { icon: '🗼', needs: 'floor2' });
  add('build', 'moat', 'Moat', 400, { icon: '🌊', needs: 'tower' });

  // ---------- Wall looks (buy once, then switch any time) ----------
  const walls = [
    ['wood', 'Wood', 0, '#b07a46', 'wood'], ['brick', 'Brick', 20, '#b5523b', 'brick'],
    ['stone', 'Stone', 30, '#9aa4b5', 'stone'], ['moss', 'Moss', 40, '#5d9b4d', 'stone'],
    ['candy', 'Candy', 60, '#ff9ad5', 'stripe'], ['ice', 'Ice', 80, '#bfe9ff', 'stone'],
    ['sand', 'Sand', 90, '#e8cf8a', 'brick'], ['lava', 'Lava', 150, '#ff5b2e', 'stone'],
    ['gold', 'Gold', 250, '#f2c94c', 'brick'], ['dark', 'Dark Stone', 300, '#3a2f5b', 'stone'],
    ['diamond', 'Diamond', 500, '#7ff3ff', 'stone']
  ];
  walls.forEach(([k, n, c, col, tex]) => add('walls', 'walls_' + k, n, c, { color: col, tex, needs: 'walls', hidden: c === 0 }));

  const roofs = [
    ['red', 'Red', 0, '#d64541', 'peak'], ['blue', 'Blue', 15, '#3d6fd6', 'peak'],
    ['green', 'Green', 15, '#3f9b58', 'peak'], ['purple', 'Purple', 20, '#8a4fd6', 'peak'],
    ['black', 'Black', 25, '#2a2a35', 'peak'], ['straw', 'Straw', 30, '#e0b84f', 'peak'],
    ['deck', 'Flat Deck', 80, '#8d6748', 'flat'], ['rainbow', 'Rainbow', 120, 'rainbow', 'peak'],
    ['dome', 'Glass Dome', 200, '#9fe6ff', 'dome'], ['gold', 'Gold', 250, '#f2c94c', 'peak']
  ];
  roofs.forEach(([k, n, c, col, shape]) => add('roof', 'roof_' + k, n, c, { color: col, shape, needs: 'roof', hidden: c === 0 }));

  const doors = [
    ['wood', 'Wood', 0, '#7a4b25', 'plain'], ['red', 'Red', 10, '#d64541', 'plain'],
    ['blue', 'Blue', 10, '#3d6fd6', 'plain'], ['green', 'Green', 10, '#3f9b58', 'plain'],
    ['yellow', 'Yellow', 10, '#f2c94c', 'plain'], ['metal', 'Metal', 40, '#8d97a8', 'plain'],
    ['round', 'Round', 60, '#3f9b58', 'round'], ['gate', 'Castle Gate', 120, '#5a3b22', 'arch'],
    ['vault', 'Vault', 300, '#9aa4b5', 'vault']
  ];
  doors.forEach(([k, n, c, col, shape]) => add('door', 'door_' + k, n, c, { color: col, shape, needs: 'door', hidden: c === 0 }));

  // ---------- Inside: things for rooms ----------
  const inside = [
    ['Bedroom', [['bed', 'Bed', '🛏️', 15], ['teddy', 'Teddy', '🧸', 10], ['clock', 'Clock', '⏰', 8], ['books', 'Books', '📚', 12], ['lamp', 'Lamp', '🛋️', 20]]],
    ['Kitchen', [['pizza', 'Pizza', '🍕', 6], ['cupcake', 'Cupcake', '🧁', 6], ['donut', 'Donut', '🍩', 6], ['pan', 'Pan', '🍳', 8], ['burger', 'Burger', '🍔', 8], ['pancakes', 'Pancakes', '🥞', 10], ['taco', 'Taco', '🌮', 8]]],
    ['Game Room', [['dice', 'Dice', '🎲', 8], ['puzzle', 'Puzzle', '🧩', 12], ['chess', 'Chess', '♟️', 20], ['darts', 'Dart Board', '🎯', 25], ['game', 'Game Pad', '🎮', 40], ['joystick', 'Joystick', '🕹️', 50], ['tv', 'Big TV', '📺', 60], ['bowling', 'Bowling', '🎳', 70]]],
    ['Lab', [['magnet', 'Magnet', '🧲', 15], ['tube', 'Test Tube', '🧪', 30], ['scope', 'Microscope', '🔬', 60], ['telescope', 'Telescope', '🔭', 90], ['computer', 'Computer', '💻', 120], ['robot', 'Robot Pal', '🤖', 200]]],
    ['Music Room', [['trumpet', 'Trumpet', '🎺', 35], ['drum', 'Drum', '🥁', 40], ['guitar', 'Guitar', '🎸', 50], ['piano', 'Piano', '🎹', 90]]],
    ['Treasure Room', [['coin', 'Coin', '💰', 20], ['key', 'Old Key', '🗝️', 30], ['gem', 'Gem', '💎', 100], ['trophy', 'Trophy', '🏆', 150], ['crown', 'Crown', '👑', 200]]]
  ];
  inside.forEach(([room, list]) => list.forEach(([k, n, e, c]) => add('inside', 'in_' + k, n, c, { icon: e, room, needs: 'walls' })));

  // ---------- Outside ----------
  const garden = [['tulip', 'Tulip', '🌷', 5], ['carrot', 'Carrot', '🥕', 5], ['rock', 'Rock', '🪨', 5], ['rose', 'Rose', '🌹', 6], ['sunflower', 'Sunflower', '🌻', 6], ['wheat', 'Wheat', '🌾', 6], ['corn', 'Corn', '🌽', 8], ['mushroom', 'Mushroom', '🍄', 8], ['tree', 'Tree', '🌳', 10], ['pine', 'Pine Tree', '🌲', 10], ['pumpkin', 'Pumpkin', '🎃', 10], ['cactus', 'Cactus', '🌵', 12], ['palm', 'Palm Tree', '🌴', 20], ['herb', 'Big Plant', '🪴', 15]];
  garden.forEach(([k, n, e, c]) => add('garden', 'g_' + k, n, c, { icon: e, zone: 'ground' }));

  const pets = [['frog', 'Frog', '🐸', 20], ['hen', 'Hen', '🐔', 25], ['duck', 'Duck', '🦆', 25], ['bunny', 'Bunny', '🐰', 30], ['turtle', 'Turtle', '🐢', 30], ['pig', 'Pig', '🐷', 35], ['dog', 'Dog', '🐶', 40], ['cat', 'Cat', '🐱', 40], ['fox', 'Fox', '🦊', 60], ['horse', 'Horse', '🐴', 80], ['penguin', 'Penguin', '🐧', 90], ['panda', 'Panda', '🐼', 150], ['dino', 'Dino', '🦖', 400], ['dragon', 'Dragon', '🐉', 800, true]];
  pets.forEach(([k, n, e, c, big]) => add('pets', 'p_' + k, n, c, { icon: e, zone: 'ground', big }));

  const rides = [['skateboard', 'Skateboard', '🛹', 25], ['scooter', 'Scooter', '🛴', 25], ['bike', 'Bike', '🚲', 30], ['car', 'Car', '🚗', 120], ['jeep', 'Jeep', '🚙', 150], ['tractor', 'Tractor', '🚜', 150], ['truck', 'Truck', '🚚', 160], ['racecar', 'Race Car', '🏎️', 300], ['train', 'Train', '🚂', 350]];
  rides.forEach(([k, n, e, c]) => add('rides', 'r_' + k, n, c, { icon: e, zone: 'ground' }));

  const fun = [['ball', 'Ball', '⚽', 8], ['snowman', 'Snowman', '⛄', 20], ['campfire', 'Campfire', '🔥', 25], ['hoop', 'Hoop', '🏀', 25], ['tent', 'Tent', '⛺', 30], ['goal', 'Goal', '🥅', 35], ['pingpong', 'Ping Pong', '🏓', 40], ['fountain', 'Fountain', '⛲', 120], ['statue', 'Statue', '🗿', 200], ['circus', 'Big Top', '🎪', 250, true], ['wheel', 'Big Wheel', '🎡', 500, true], ['coaster', 'Roller Coaster', '🎢', 1000, true]];
  fun.forEach(([k, n, e, c, big]) => add('fun', 'f_' + k, n, c, { icon: e, zone: 'ground', big }));

  const sky = [['cloud', 'Cloud', '☁️', 5], ['star', 'Star', '⭐', 8], ['sun', 'Sun', '☀️', 10], ['balloon', 'Balloon', '🎈', 10], ['bird', 'Bird', '🐦', 10], ['moon', 'Moon', '🌙', 15], ['kite', 'Kite', '🪁', 15], ['rainbow', 'Rainbow', '🌈', 60], ['eagle', 'Eagle', '🦅', 70], ['comet', 'Comet', '🌠', 100], ['smallplane', 'Small Plane', '🛩️', 120], ['plane', 'Jet', '✈️', 150], ['planet', 'Planet', '🪐', 300], ['copter', 'Copter', '🚁', 450, true], ['ufo', 'UFO', '🛸', 700, true], ['rocket', 'Rocket', '🚀', 900, true]];
  sky.forEach(([k, n, e, c, big]) => add('sky', 's_' + k, n, c, { icon: e, zone: 'sky', big }));

  // Provisional prices. The dock is included with the moat.
  const cove = [
    ['beds','Pet Beds','🛏️',25,'Curl up for a nap'],
    ['feed','Feeding Station','🍎',50,'Chase a bouncing apple'],
    ['pool','Splash Pool','💦',100,'Swim laps in the lagoon'],
    ['play','Playground','🛝',150,'Slide down the rainbow'],
    ['tree','Treehouse','🌳',250,'Climb to the lookout'],
    ['reef','Aquarium','🐠',350,'Watch the fish swim'],
    ['course','Training Course','🏁',500,'Jump through the ring'],
    ['dino','Dino Reserve','🦕',750,'Run under the fossil arch'],
    ['dragon','Dragon Sanctuary','🌋',1000,'Soar over the volcano'],
    ['hero','Hero HQ','🚀',1500,'Launch from the floating base']
  ];
  cove.forEach(([key,name,icon,cost,activity])=>add('cove','c_'+key,name,cost,{icon,activity,needs:'moat'}));

  const byId = {};
  items.forEach((it) => { byId[it.id] = it; });

  const tabs = [
    ['build', '🔨 Build'], ['walls', '🧱 Walls'], ['roof', '🔺 Roof'], ['door', '🚪 Door'],
    ['inside', '🛋️ Inside'], ['garden', '🌳 Garden'], ['pets', '🐶 Pets'], ['rides', '🚗 Rides'],
    ['fun', '🎡 Fun'], ['sky', '☁️ Sky'], ['cove', '🏝️ Pet Cove']
  ];

  // When you buy a basic part you also get its first look.
  const starters = { walls: 'walls_wood', roof: 'roof_red', door: 'door_wood' };

  // ------------------------------------------------------------------
  // Drawing
  // ------------------------------------------------------------------
  function slotsGround() {
    const rows = [436, 474, 512, 548];
    const out = [];
    rows.forEach((y, r) => {
      for (let x = 30; x <= 770; x += 42) {
        if (x > 325 && x < 475) continue; // keep the front of the door clear
        out.push({ x, y, r });
      }
    });
    // fill the back row near the house first, then outward and forward
    out.sort((a, b) => a.r - b.r || Math.abs(a.x - 400) - Math.abs(b.x - 400));
    return out;
  }
  function slotsSky() {
    const out = [];
    [42, 100, 158, 216].forEach((y, r) => {
      [30, 80, 130, 180, 650, 700, 750].forEach((x) => out.push({ x, y, r }));
    });
    out.sort((a, b) => a.r - b.r || Math.abs(b.x - 400) - Math.abs(a.x - 400));
    return out;
  }
  const GROUND = slotsGround();
  const SKY = slotsSky();

  function wallFill(w) {
    return w.tex === 'wood' || w.tex === 'brick' || w.tex === 'stone' || w.tex === 'stripe' ? `url(#tex-${w.id})` : w.color;
  }
  function texDefs(w) {
    const c = w.color;
    const dark = 'rgba(0,0,0,0.22)';
    if (w.tex === 'brick') return `<pattern id="tex-${w.id}" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="${c}"/><path d="M0 0H40M0 10H40M0 20H40M10 0V10M30 10V20" stroke="${dark}" stroke-width="2"/></pattern>`;
    if (w.tex === 'stone') return `<pattern id="tex-${w.id}" width="50" height="30" patternUnits="userSpaceOnUse"><rect width="50" height="30" fill="${c}"/><path d="M0 0H50M0 15H50M20 0V15M45 15V30M5 15V30" stroke="${dark}" stroke-width="2"/></pattern>`;
    if (w.tex === 'wood') return `<pattern id="tex-${w.id}" width="20" height="16" patternUnits="userSpaceOnUse"><rect width="20" height="16" fill="${c}"/><path d="M0 0H20" stroke="${dark}" stroke-width="2"/></pattern>`;
    if (w.tex === 'stripe') return `<pattern id="tex-${w.id}" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="24" height="24" fill="${c}"/><rect width="12" height="24" fill="#fff" opacity="0.5"/></pattern>`;
    return '';
  }
  const emo = (x, y, e, size) => `<text x="${x}" y="${y}" font-size="${size || 34}" text-anchor="middle" dominant-baseline="central">${e}</text>`;

  function render(state) {
    const has = (id) => state.owned.includes(id);
    const eq = state.equipped || {};
    const W = byId[eq.walls] || byId.walls_wood;
    const R = byId[eq.roof] || byId.roof_red;
    const D = byId[eq.door] || byId.door_wood;
    const floors = 1 + (has('floor2') ? 1 : 0) + (has('floor3') ? 1 : 0);
    const top = 400 - floors * 100;
    const furnished = items.filter((i) => i.cat === 'inside' && has(i.id)).length;
    let s = '';

    s += `<defs>
      <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc6ff"/><stop offset="1" stop-color="#d8f0ff"/></linearGradient>
      <linearGradient id="rainbowg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff4d4d"/><stop offset="0.2" stop-color="#ff9b3d"/><stop offset="0.4" stop-color="#ffd23f"/><stop offset="0.6" stop-color="#4cd38a"/><stop offset="0.8" stop-color="#4f8ff7"/><stop offset="1" stop-color="#8a4fd6"/></linearGradient>
      ${texDefs(W)}
    </defs>`;
    s += `<rect width="800" height="410" fill="url(#skyg)"/>`;

    // sky things
    const skyItems = items.filter((i) => i.zone === 'sky' && has(i.id));
    skyItems.forEach((it, i) => { const p = SKY[i % SKY.length]; s += emo(p.x, p.y, it.icon, it.big ? 50 : 34); });

    // ground
    s += `<rect y="400" width="800" height="160" fill="#5cb85c"/><rect y="400" width="800" height="8" fill="#4a9a4a"/>`;

    if (has('fence')) {
      for (let x = 10; x < 800; x += 26) s += `<rect x="${x}" y="368" width="10" height="36" rx="2" fill="#e8d3b0" stroke="#a88a5c"/>`;
      s += `<rect x="0" y="378" width="800" height="6" fill="#d9bf94"/><rect x="0" y="392" width="800" height="6" fill="#d9bf94"/>`;
    }

    if (!has('walls')) {
      s += `<rect x="250" y="300" width="300" height="100" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 10" rx="6"/>`;
      s += `<text x="400" y="352" font-size="26" font-weight="800" fill="#fff" text-anchor="middle" dominant-baseline="central">Buy Walls to start!</text>`;
      return wrap(s);
    }

    // garage (left) and tower (right)
    if (has('garage')) {
      s += `<rect x="150" y="320" width="104" height="80" fill="${wallFill(W)}" stroke="#2b2b2b" stroke-width="3"/>`;
      s += `<polygon points="144,322 260,322 254,302 150,302" fill="${R.color === 'rainbow' ? 'url(#rainbowg)' : R.color}" stroke="#2b2b2b" stroke-width="3"/>`;
      s += `<rect x="166" y="340" width="72" height="60" fill="#d0d6e2" stroke="#2b2b2b" stroke-width="2"/>`;
      for (let y = 350; y < 400; y += 12) s += `<line x1="166" y1="${y}" x2="238" y2="${y}" stroke="#9aa4b5" stroke-width="2"/>`;
    }
    if (has('tower')) {
      const tt = Math.min(top - 60, 180);
      s += `<rect x="550" y="${tt}" width="70" height="${400 - tt}" fill="${wallFill(W)}" stroke="#2b2b2b" stroke-width="3"/>`;
      s += `<polygon points="542,${tt} 628,${tt} 585,${tt - 70}" fill="${R.color === 'rainbow' ? 'url(#rainbowg)' : R.color}" stroke="#2b2b2b" stroke-width="3"/>`;
      s += `<rect x="573" y="${tt + 30}" width="24" height="34" rx="12" fill="#ffe9a6" stroke="#2b2b2b" stroke-width="2"/>`;
    }

    // chimney sits behind the roof
    if (has('chimney') && has('roof')) s += `<rect x="470" y="${top - 85}" width="32" height="75" fill="#8a4b3b" stroke="#2b2b2b" stroke-width="3"/>`;

    // walls
    s += `<rect x="250" y="${top}" width="300" height="${400 - top}" fill="${wallFill(W)}" stroke="#2b2b2b" stroke-width="4"/>`;
    for (let f = 1; f < floors; f++) s += `<line x1="250" y1="${400 - f * 100}" x2="550" y2="${400 - f * 100}" stroke="rgba(0,0,0,0.3)" stroke-width="3"/>`;

    // windows: glow when there is stuff inside
    const glass = furnished ? '#ffe9a6' : '#a9dcff';
    const win = (x, y) => `<rect x="${x}" y="${y}" width="56" height="48" rx="4" fill="${glass}" stroke="#2b2b2b" stroke-width="3"/><line x1="${x + 28}" y1="${y}" x2="${x + 28}" y2="${y + 48}" stroke="#2b2b2b" stroke-width="2"/><line x1="${x}" y1="${y + 24}" x2="${x + 56}" y2="${y + 24}" stroke="#2b2b2b" stroke-width="2"/>`;
    s += win(275, 325) + win(469, 325);
    for (let f = 1; f < floors; f++) { const y = 400 - (f + 1) * 100 + 26; s += win(275, y) + win(372, y) + win(469, y); }
    // a few inside things peek out of the windows
    const insideItems = items.filter((i) => i.cat === 'inside' && has(i.id));
    const peeks = [[303, 360], [497, 360]];
    for (let f = 1; f < floors; f++) { const y = 400 - (f + 1) * 100 + 62; peeks.push([303, y], [400, y], [497, y]); }
    insideItems.slice(-peeks.length).forEach((it, i) => { s += emo(peeks[i][0], peeks[i][1] - 6, it.icon, 22); });

    if (has('balcony') && floors >= 2) {
      s += `<rect x="335" y="282" width="130" height="18" fill="none" stroke="#2b2b2b" stroke-width="3"/>`;
      for (let x = 345; x < 465; x += 12) s += `<line x1="${x}" y1="282" x2="${x}" y2="300" stroke="#2b2b2b" stroke-width="2"/>`;
    }
    if (has('lights')) {
      const cols = ['#ff4d4d', '#ffd23f', '#4cd38a', '#4f8ff7', '#ff9ad5'];
      for (let x = 258, i = 0; x < 546; x += 18, i++) s += `<circle cx="${x}" cy="${top + 8}" r="5" fill="${cols[i % 5]}"/>`;
    }

    // door
    if (has('door')) {
      const dc = D.color;
      if (D.shape === 'round') s += `<circle cx="400" cy="362" r="38" fill="${dc}" stroke="#2b2b2b" stroke-width="3"/><circle cx="414" cy="364" r="4" fill="#ffd23f"/>`;
      else if (D.shape === 'arch') s += `<path d="M362 400 V350 A38 38 0 0 1 438 350 V400 Z" fill="${dc}" stroke="#2b2b2b" stroke-width="3"/><line x1="380" y1="330" x2="380" y2="400" stroke="#2b2b2b"/><line x1="400" y1="314" x2="400" y2="400" stroke="#2b2b2b"/><line x1="420" y1="330" x2="420" y2="400" stroke="#2b2b2b"/>`;
      else if (D.shape === 'vault') s += `<rect x="366" y="318" width="68" height="82" fill="#5c6474" stroke="#2b2b2b" stroke-width="3"/><circle cx="400" cy="358" r="28" fill="${dc}" stroke="#2b2b2b" stroke-width="3"/><circle cx="400" cy="358" r="8" fill="#5c6474"/>`;
      else s += `<rect x="370" y="320" width="60" height="80" rx="4" fill="${dc}" stroke="#2b2b2b" stroke-width="3"/><circle cx="418" cy="362" r="4" fill="#ffd23f"/>`;
    }
    if (has('porch')) s += `<rect x="345" y="304" width="110" height="10" fill="#8d6748" stroke="#2b2b2b" stroke-width="2"/><rect x="350" y="314" width="6" height="86" fill="#e8d3b0"/><rect x="444" y="314" width="6" height="86" fill="#e8d3b0"/>`;

    // roof
    if (has('roof')) {
      const rc = R.color === 'rainbow' ? 'url(#rainbowg)' : R.color;
      if (R.shape === 'flat') {
        s += `<rect x="240" y="${top - 14}" width="320" height="14" fill="${rc}" stroke="#2b2b2b" stroke-width="3"/>`;
        s += `<line x1="240" y1="${top - 40}" x2="560" y2="${top - 40}" stroke="#2b2b2b" stroke-width="3"/>`;
        for (let x = 244; x <= 556; x += 26) s += `<line x1="${x}" y1="${top - 40}" x2="${x}" y2="${top - 14}" stroke="#2b2b2b" stroke-width="2"/>`;
      } else if (R.shape === 'dome') {
        s += `<path d="M240 ${top} A160 110 0 0 1 560 ${top} Z" fill="${rc}" fill-opacity="0.7" stroke="#2b2b2b" stroke-width="3"/>`;
      } else {
        s += `<polygon points="232,${top + 2} 568,${top + 2} 400,${top - 110}" fill="${rc}" stroke="#2b2b2b" stroke-width="4" stroke-linejoin="round"/>`;
      }
      if (has('solar')) s += `<polygon points="270,${top - 6} 330,${top - 6} 370,${top - 70} 330,${top - 70}" fill="#1f3a6b" stroke="#9fd3ff" stroke-width="2"/>`;
      if (has('dish')) s += emo(520, top - 40, '📡', 34);
      if (has('flag')) {
        const apex = R.shape === 'flat' ? top - 40 : R.shape === 'dome' ? top - 110 : top - 110;
        s += `<line x1="400" y1="${apex}" x2="400" y2="${apex - 60}" stroke="#2b2b2b" stroke-width="4"/><polygon points="402,${apex - 60} 446,${apex - 48} 402,${apex - 36}" fill="#ff4d4d" stroke="#2b2b2b" stroke-width="2"/>`;
      }
    }

    // ground stuff
    if (has('moat')) s += `<rect x="0" y="412" width="800" height="18" fill="#4f8ff7" opacity="0.85"/><rect x="360" y="408" width="80" height="26" fill="#8d6748" stroke="#2b2b2b" stroke-width="2"/>`;
    if (has('path')) {
      s += `<polygon points="372,400 428,400 470,560 330,560" fill="#c9c2b2"/>`;
      [[400, 425], [385, 460], [415, 495], [395, 530]].forEach(([x, y]) => { s += `<ellipse cx="${x}" cy="${y}" rx="16" ry="8" fill="#a9a191"/>`; });
    }
    if (has('mailbox')) s += emo(480, 438, '📫', 34);

    const groundItems = items.filter((i) => i.zone === 'ground' && has(i.id));
    // big things go to the outer back corners, everything else fills in
    const bigSpots = [{ x: 80, y: 420 }, { x: 720, y: 420 }, { x: 160, y: 430 }, { x: 640, y: 430 }, { x: 60, y: 520 }, { x: 740, y: 520 }];
    let bi = 0, gi = 0;
    const used = new Set();
    groundItems.forEach((it) => {
      if (it.big && bi < bigSpots.length) { const p = bigSpots[bi++]; s += emo(p.x, p.y, it.icon, 72); return; }
      while (gi < GROUND.length && used.has(gi)) gi++;
      if (gi >= GROUND.length) return;
      const p = GROUND[gi]; used.add(gi); gi++;
      s += emo(p.x, p.y, it.icon, 32);
    });
    return wrap(s);
  }
  function wrap(s) {
    return `<svg viewBox="0 0 800 560" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Your house">${s}</svg>`;
  }

  return { items, byId, tabs, starters, render };
})();
