'use strict';
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = { get(k) { try { return +localStorage.getItem(k) || 0; } catch { return 0; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

let current, stars = 0;
let band = '6-8';
const jr = () => band === '3-5';
const key = () => current.id + (jr() ? '-jr' : '');
function say(msg, good) { const f = $('#fb'); f.textContent = msg; f.className = good ? '' : 'no'; }
function win(msg) { stars++; store.set(key(), stars); showStars(); say('Correct. ' + msg, true); }
function showStars() { $('#gStars').textContent = 'Stars: ' + stars; }
const btn = (label, fn) => el('button', { type: 'button', textContent: label, onclick: fn });
const row = (...k) => el('div', { className: 'row' }, ...k);
const para = (t, c = '') => el('p', { textContent: t, className: c });

/* multiple-choice round used by several games */
function quiz(stage, items, i = 0, order = shuffle(items)) {
  const q = order[i % order.length];
  let done = false;
  stage.replaceChildren(para(q.q, 'big'), row(...shuffle(q.opts).map(o => btn(o, () => {
    if (done) return;
    if (o === q.a) { done = true; win(q.why); } else say('Not yet. Think again and try another.');
  }))), row(btn('Next question', () => { say(''); quiz(stage, items, i + 1, order); })));
}

/* grid movement shared by robot and maze */
function grid(map, pos) {
  const g = el('div', { className: 'board' });
  g.style.gridTemplateColumns = `repeat(${map[0].length},1fr)`;
  map.forEach((line, y) => [...line].forEach((c, x) => {
    const bot = pos[0] === x && pos[1] === y;
    g.append(el('span', { className: bot ? 'bot' : c === '#' ? 'wall' : c === 'G' ? 'goal' : '', textContent: bot ? 'R' : c === 'G' ? 'M' : '' }));
  }));
  return g;
}
const DIR = { Up: [0, -1], Down: [0, 1], Left: [-1, 0], Right: [1, 0] };
const open = (map, x, y) => map[y] && map[y][x] && map[y][x] !== '#';
const find = (map, ch) => { for (let y = 0; y < map.length; y++) { const x = map[y].indexOf(ch); if (x >= 0) return [x, y]; } };

const GAMES = [
{ id: 'robot', name: 'Code the Robot', sub: 'Coding', blurb: 'Write a program with loops to reach the mango.', how: 'Add commands, choose how many times each repeats, then run. M is the mango. Dark squares are walls.', blurbJr: 'Give the robot steps to reach the mango.',
  play(s) {
    const levels = jr() ? [
      { map: ['S..G'], max: 1 },
      { map: ['S..#', '##.#', '##.G'], max: 3 },
      { map: ['S.##', '#..#', '##.G'], max: 5 }] : [
      { map: ['S....G'], max: 1 },
      { map: ['S...##', '###.##', '###.##', '###..G'], max: 3 },
      { map: ['S..###', '##.###', '##...#', '####.#', '####.G'], max: 5 }];
    let L = 0, prog = [], timer;
    const draw = (pos) => {
      const lv = levels[L], rep = el('select', { ariaLabel: 'Repeat' }, ...[1, 2, 3, 4, 5].map(n => el('option', { value: n, textContent: 'x' + n })));
      s.replaceChildren(para(`Level ${L + 1}: use at most ${lv.max} command${lv.max > 1 ? 's' : ''}`), grid(lv.map, pos),
        row(rep, ...Object.keys(DIR).map(d => btn(d, () => { if (prog.length < lv.max) { prog.push([d, +rep.value]); draw(find(lv.map, 'S')); } else say('No slots left. Make a command repeat more.'); }))),
        para(prog.length ? prog.map(([d, n]) => `${d} x${n}`).join(', then ') : 'Your program is empty.'),
        row(btn('Run', run), btn('Clear', () => { clearInterval(timer); prog = []; say(''); draw(find(lv.map, 'S')); })));
    };
    const run = () => {
      clearInterval(timer);
      const lv = levels[L], steps = prog.flatMap(([d, n]) => Array(n).fill(d));
      let p = find(lv.map, 'S'); draw(p);
      timer = setInterval(() => {
        const d = steps.shift();
        if (d) {
          const n = [p[0] + DIR[d][0], p[1] + DIR[d][1]];
          if (!open(lv.map, ...n)) { clearInterval(timer); say('Bump. The robot hit a wall. Debug your program.'); return; }
          p = n; const b = s.querySelector('.board'); b.replaceWith(grid(lv.map, p));
        }
        if (!steps.length) {
          clearInterval(timer);
          if (lv.map[p[1]][p[0]] === 'G') { win('Loops let a short program do a long job.'); if (L < 2) { L++; prog = []; draw(find(levels[L].map, 'S')); } }
          else say('The program ended before the mango.');
        }
      }, 220);
    };
    draw(find(levels[0].map, 'S'));
    return () => clearInterval(timer);
  } },
{ id: 'maze', name: 'Maze Runner', sub: 'Coding', blurb: 'Three mazes. Can you match the shortest path?', how: 'Reach M using the buttons or arrow keys. Your moves are compared with the shortest route.',
  play(s) {
    const mazes = jr() ? [['S..#', '.#..', '...G'], ['S.#..', '..#..', '.....', '.##.G'], ['S...#.', '##..#.', '...#..', '.#...#', '.##.#.', '.....G']] : [['S..#...', '.#...#.', '.####..', '......G'],
      ['S.#.....', '..#.###.', '.##...#.', '....#.#.', '###.#.#.', '....#..G'],
      ['S...#.....', '###.#.###.', '....#...#.', '.######.#.', '......#.#.', '#####.#.#.', '....#...#.', '.##...#..G']];
    let L = 0, p, moves;
    const shortest = m => { let q = [[...find(m, 'S'), 0]], seen = new Set([String(find(m, 'S'))]); while (q.length) { const [x, y, d] = q.shift(); if (m[y][x] === 'G') return d; for (const [a, b] of Object.values(DIR)) { const n = [x + a, y + b]; if (open(m, ...n) && !seen.has(String(n))) { seen.add(String(n)); q.push([...n, d + 1]); } } } };
    const draw = () => s.replaceChildren(para(`Maze ${L + 1} of 3. Moves: ${moves}`), grid(mazes[L], p), row(...Object.keys(DIR).map(d => btn(d, () => go(d)))), row(btn('Restart', load), btn('Next maze', () => { L = (L + 1) % 3; load(); })));
    const load = () => { p = find(mazes[L], 'S'); moves = 0; say(''); draw(); };
    const go = d => {
      if (mazes[L][p[1]][p[0]] === 'G') return;
      const n = [p[0] + DIR[d][0], p[1] + DIR[d][1]];
      if (!open(mazes[L], ...n)) return;
      p = n; moves++; draw();
      if (mazes[L][p[1]][p[0]] === 'G') { const best = shortest(mazes[L]); win(moves === best ? `${moves} moves, the shortest possible.` : `${moves} moves. The shortest route is ${best}.`); }
    };
    const key = e => { const d = e.key.replace('Arrow', ''); if (e.key.startsWith('Arrow') && DIR[d]) { e.preventDefault(); go(d); } };
    document.addEventListener('keydown', key); load();
    return () => document.removeEventListener('keydown', key);
  } },
{ id: 'cipher', name: 'Secret Code', sub: 'Coding', blurb: 'Crack a Caesar cipher by finding the shift.', how: 'Every letter was moved forward by the same number of places. Slide until the message makes sense, then type it.', blurbJr: 'Slide the letters back to read a secret word.',
  play(s) {
    const words = jr() ? ['MANGO', 'TIGER', 'LOTUS', 'RIVER', 'KITE', 'PEACOCK'] : ['MANGO TREE', 'SOLVE FOR X', 'MONSOON RAIN', 'PRIME NUMBER', 'HOWRAH BRIDGE', 'GREEN LEAF', 'FULL MOON'];
    const shift = (t, k) => t.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 26) % 26 + 65));
    const next = () => {
      const w = pick(words), k = 1 + rnd(jr() ? 3 : 25), code = shift(w, k); let done = false;
      const out = para('Trying shift 0: ' + code);
      const range = el('input', { type: 'range', min: 0, max: jr() ? 3 : 25, value: 0, ariaLabel: 'Shift', oninput: () => out.textContent = `Trying shift ${range.value}: ${shift(code, -range.value)}` });
      const ans = el('input', { type: 'text', ariaLabel: 'Decoded message', placeholder: 'Decoded message' });
      s.replaceChildren(para(code, 'big'), range, out, row(ans, btn('Check', () => {
        if (done) return;
        if (ans.value.trim().toUpperCase().replace(/\s+/g, ' ') === w) { done = true; win(`The shift was ${k}. ${jr() ? 'You cracked a secret code.' : 'With only 25 keys, this cipher is easy to break.'}`); } else say('That is not the message yet.');
      }), btn('New code', () => { say(''); next(); })));
    };
    next();
  } },
{ id: 'pattern', name: 'Pattern Chain', sub: 'Maths', blurb: 'Squares, primes, Fibonacci and more. What is the rule?', how: 'Work out the rule, then choose the next term.', blurbJr: 'Skip counting and times tables. What comes next?',
  play(s) {
    quiz(s, (jr() ? [
      ['2, 4, 6, 8', '10', ['9', '12', '11'], 'Count in twos.'],
      ['5, 10, 15, 20', '25', ['30', '24', '21'], 'This is the 5 times table.'],
      ['30, 27, 24, 21', '18', ['19', '17', '20'], 'Take away 3 each time.'],
      ['1, 2, 4, 8', '16', ['10', '12', '14'], 'Each number is double the one before.'],
      ['3, 6, 9, 12', '15', ['14', '16', '18'], 'This is the 3 times table.'],
      ['1, 2, 4, 7, 11', '16', ['15', '14', '18'], 'Add 1, then 2, then 3, then 4, then 5.']
    ] : [
      ['2, 6, 12, 20, 30', '42', ['40', '36', '44'], 'The gaps are 4, 6, 8, 10, so the next gap is 12.'],
      ['1, 1, 2, 3, 5, 8', '13', ['11', '12', '16'], 'Each term is the sum of the two before it.'],
      ['3, 6, 12, 24', '48', ['36', '30', '42'], 'Each term is double the one before.'],
      ['1, 4, 9, 16, 25', '36', ['35', '49', '34'], 'These are square numbers.'],
      ['2, 3, 5, 7, 11', '13', ['12', '14', '15'], 'These are prime numbers.'],
      ['1, 8, 27, 64', '125', ['100', '81', '216'], 'These are cube numbers.'],
      ['81, -27, 9, -3', '1', ['-1', '3', '0'], 'Each term is divided by -3.'],
      ['1, 3, 6, 10, 15', '21', ['20', '18', '25'], 'Triangular numbers: add 2, then 3, then 4 and so on.']
    ]).map(([q, a, o, why]) => ({ q: q + ', ?', a, opts: [a, ...o], why })));
  } },
{ id: 'balance', name: 'Balance Scale', sub: 'Maths', blurb: 'Solve equations by keeping both pans level.', how: 'Do the same thing to both pans until one box is alone. Then you know its weight.', blurbJr: 'Find the missing number by balancing the pans.', howJr: 'Take the same amount from both pans until the box is alone.',
  play(s) {
    let a, b, c, d, x, solved;
    const side = (n, k) => `${n ? (n === 1 ? 'x' : n + 'x') : ''}${n && k ? (k > 0 ? ' + ' : ' - ') : ''}${k || !n ? (n ? Math.abs(k) : k) : ''}`;
    const draw = () => s.replaceChildren(para(`${side(a, b)}  =  ${side(c, d)}`, 'big'), para('Left pan = right pan. Choose a move.'),
      row(btn('Take 1 box from both', () => { if (c > 0 && a > 0) { a--; c--; draw(); } else say('There is not a box on both pans.'); }),
        btn('Subtract 1 from both', () => { b--; d--; check(); }), btn('Add 1 to both', () => { b++; d++; check(); }),
        btn('Divide both by the number of boxes', () => { if (a > 1 && b % a === 0 && d % a === 0 && c === 0) { b /= a; d /= a; a = 1; check(); } else say('First get only boxes on the left, only numbers on the right, and check that it divides exactly.'); })),
      row(btn('New equation', () => { say(''); load(); })));
    const check = () => { draw(); if (!solved && a === 1 && b === 0 && c === 0) { solved = true; win(`x = ${d}. Whatever you do to one side, do to the other.`); } };
    const load = () => { x = 1 + rnd(6); a = jr() ? 1 : 2 + rnd(3); c = jr() ? 0 : rnd(a - 1); b = 1 + rnd(6); d = (a - c) * x + b; solved = false; draw(); };
    load();
  } },
{ id: 'bazaar', name: 'Bazaar Maths', sub: 'India', blurb: 'Buy sabzi, work out bills, pick up Bengali and Hindi words.', how: 'Work out what you pay in rupees.', blurbJr: 'Buy sabzi, multiply to find the bill, learn new words.',
  play(s) {
    const veg = [['potato', 'alu', 'aloo', 30], ['onion', 'peyaj', 'pyaaz', 40], ['brinjal', 'begun', 'baingan', 60], ['okra', 'dherosh', 'bhindi', 80], ['cauliflower', 'phulkopi', 'phool gobhi', 50]];
    const next = () => {
      const [en, bn, hi, rate] = pick(veg), kg = pick(jr() ? [2, 3, 4, 5] : [0.5, 1.5, 2, 2.5]), off = jr() ? 0 : pick([0, 10, 20]), ans = rate * kg * (100 - off) / 100; let done = false;
      const inp = el('input', { type: 'number', ariaLabel: 'Amount in rupees', placeholder: 'Rupees' });
      s.replaceChildren(para(`${kg} kg of ${en} at ₹${rate} per kg${off ? `, with ${off}% off` : ''}`, 'big'), para(`Bengali: ${bn}. Hindi: ${hi}.`),
        row(inp, btn('Pay', () => {
          if (done) return;
          if (inp.value !== '' && Math.abs(+inp.value - ans) < 0.001) { done = true; win(`${kg} × ${rate} = ${kg * rate}${off ? `, then keep ${100 - off}%, giving ${ans}` : ''}.`); }
          else say(off ? 'Find the full price first, then take away the discount.' : 'Multiply the weight by the price per kg.');
        }), btn('Next item', () => { say(''); next(); })));
    };
    next();
  } },
{ id: 'colour', name: 'Colour Lab', sub: 'Science', blurb: 'Mix red, green and blue light to match a target.', how: 'Screens mix light, not paint. Move the sliders until your colour matches the target.', blurbJr: 'Switch coloured lights on and off to make new colours.', howJr: 'Screens mix light, not paint. Turn each light fully on or off to match the target.',
  play(s) {
    const targets = [['yellow', [100, 100, 0]], ['cyan', [0, 100, 100]], ['magenta', [100, 0, 100]], ['white', [100, 100, 100]], ['orange', [100, 50, 0]], ['purple', [50, 0, 50]]];
    const next = () => {
      const [name, t] = pick(jr() ? targets.slice(0, 4) : targets), v = [0, 0, 0]; let done = false;
      const css = c => `rgb(${c.map(n => n * 2.55).join(',')})`;
      const mine = el('div', { title: 'Your mix' }), goal = el('div', { title: 'Target' });
      mine.style.background = css(v); goal.style.background = css(t);
      s.replaceChildren(para('Target on the left, yours on the right: make ' + name), el('div', { className: 'swatches' }, goal, mine),
        ...['Red', 'Green', 'Blue'].map((n, i) => { const out = el('b', { textContent: ' 0%' }); return el('p', {}, n + ' ', el('input', { type: 'range', min: 0, max: 100, step: jr() ? 100 : 50, value: 0, ariaLabel: n, oninput: e => { v[i] = +e.target.value; out.textContent = ` ${v[i]}%`; mine.style.background = css(v); if (!done && v.every((x, j) => x === t[j])) { done = true; win(`With light, red + green + blue = white. You made ${name}.`); } } }), out); }),
        row(btn('New colour', () => { say(''); next(); })));
    };
    next();
  } },
{ id: 'water', name: 'Water Cycle', sub: 'Science', blurb: 'Put the journey of a water drop in order.', how: 'Start with the Sun heating a lake. Tap the stages in the order they happen.',
  play(s) {
    const steps = jr() ? ['The Sun warms the lake', 'Water rises as vapour', 'Clouds form', 'Rain falls'] : ['Evaporation: water turns to vapour', 'Cooling: rising vapour loses heat', 'Condensation: droplets form clouds', 'Precipitation: rain falls', 'Collection: water gathers in rivers and lakes'];
    const load = () => {
      let i = 0; const list = el('ol');
      list.style.textAlign = 'left';
      s.replaceChildren(row(...shuffle(steps).map(t => { const b = btn(t, () => { if (t !== steps[i]) return say('Something else happens first.'); i++; b.disabled = true; b.hidden = true; list.append(el('li', { textContent: t })); say(''); if (i === steps.length) win('The same water goes round and round.'); }); return b; })), list, row(btn('Start again', () => { say(''); load(); })));
    };
    load();
  } },
{ id: 'moon', name: 'Moon Phases', sub: 'Science', blurb: 'Read the shape of the Moon and predict what comes next.', how: 'Answer using the lunar cycle, which takes about 29.5 days. "Right" and "left" are as seen from the Northern Hemisphere.',
  play(s) {
    quiz(s, (jr() ? [
      ['Where does moonlight come from?', 'The Sun', ['The Moon makes it', 'The Earth', 'The stars'], 'The Moon reflects sunlight.'],
      ['The Moon looks like a full circle. What is it called?', 'Full moon', ['New moon', 'Crescent', 'Half moon'], 'We see the whole sunlit face.'],
      ['The Moon looks like a thin curve. What is it called?', 'Crescent', ['Full moon', 'Half moon', 'New moon'], 'Only a small lit part faces us.'],
      ['We cannot see the Moon’s lit side at all. What is it called?', 'New moon', ['Full moon', 'Crescent', 'Half moon'], 'The lit side faces away from us.'],
      ['After a full moon, the lit part we see…', 'gets smaller', ['gets bigger', 'stays the same', 'turns green'], 'This is called waning.']
    ] : [
      ['What comes after a new moon?', 'Waxing crescent', ['Waning crescent', 'Full moon', 'Last quarter'], 'Waxing means the lit part is growing.'],
      ['The right half is lit. Which phase is it?', 'First quarter', ['Last quarter', 'Full moon', 'New moon'], 'We see half the face, a quarter of the way through the cycle.'],
      ['Why does the Moon have phases?', 'We see different amounts of its sunlit half', ['Earth’s shadow covers it', 'Clouds hide part of it', 'It makes less light'], 'Earth’s shadow causes lunar eclipses, not phases.'],
      ['Which phase rises at about sunset?', 'Full moon', ['New moon', 'First quarter', 'Last quarter'], 'A full moon is opposite the Sun in the sky.'],
      ['Diwali falls on which night?', 'Around the new moon (Amavasya)', ['Around the full moon', 'First quarter', 'Last quarter'], 'The lamps light up a moonless night.'],
      ['About how long from new moon to full moon?', '15 days', ['7 days', '29 days', '2 days'], 'It is half of about 29.5 days.']
    ]).map(([q, a, o, why]) => ({ q, a, opts: [a, ...o], why })));
  } },
{ id: 'thali', name: 'Thali Builder', sub: 'India', blurb: 'Plan a balanced plate from food you know.', how: 'Pick exactly five items. Cover grain, protein, vegetable, fruit and dairy.', blurbJr: 'Put a balanced plate together.', howJr: 'Pick exactly four items: grain, protein, vegetable and fruit.',
  play(s) {
    const foods = [['Roti', 'grain'], ['Rice', 'grain'], ['Dal', 'protein'], ['Rajma', 'protein'], ['Fish curry', 'protein'], ['Mixed sabzi', 'vegetable'], ['Palak', 'vegetable'], ['Banana', 'fruit'], ['Guava', 'fruit'], ['Curd', 'dairy'], ['Paneer', 'dairy'], ['Jalebi', 'sweet'], ['Chips', 'fried snack']];
    const sel = new Set();
    const need = jr() ? ['grain', 'protein', 'vegetable', 'fruit'] : ['grain', 'protein', 'vegetable', 'fruit', 'dairy'];
    s.replaceChildren(row(...foods.map(([n]) => { const b = btn(n, () => { sel.has(n) ? sel.delete(n) : sel.add(n); b.setAttribute('aria-pressed', sel.has(n)); }); b.setAttribute('aria-pressed', 'false'); return b; })),
      row(btn('Check my thali', () => {
        const got = new Set(foods.filter(f => sel.has(f[0])).map(f => f[1]));
        const miss = need.filter(g => !got.has(g));
        if (sel.size !== need.length) say(`Your thali has ${sel.size} items. Choose exactly ${need.length}.`);
        else if (miss.length) say('Still missing: ' + miss.join(', ') + '.');
        else win((jr() ? 'Four' : 'Five') + ' food groups on one plate. Sweets and fried snacks are for now and then.');
      })));
  } },
{ id: 'train', name: 'Rail Journey', sub: 'India', blurb: 'Kolkata to Delhi, learning states, food and speed on the way.', how: 'Answer at each stop to move the train along the Howrah to New Delhi route via Gaya.', blurbJr: 'Kolkata to Delhi: states, food and simple sums.',
  play(s) {
    const stops = [
      ['Howrah', 'Howrah station is in which state?', 'West Bengal', ['Bihar', 'Odisha'], 'Howrah faces Kolkata across the Hooghly.'],
      ['Dhanbad', 'Dhanbad, in Jharkhand, is famous for mining what?', 'Coal', ['Gold', 'Salt'], 'It is often called the coal capital of India.'],
      ['Gaya', 'Which dish is Bihar best known for?', 'Litti chokha', ['Dhokla', 'Appam'], 'Litti is stuffed with sattu; chokha is a mashed vegetable side.'],
      ['Pt. Deen Dayal Upadhyaya Jn.', 'This Uttar Pradesh junction is close to which city on the Ganga?', 'Varanasi', ['Jaipur', 'Bhopal'], 'It was earlier known as Mughalsarai.'],
      jr() ? ['Kanpur', 'The trip is 500 km and you have gone 300 km. How far is left?', '200 km', ['300 km', '800 km'], '500 - 300 = 200.'] : ['Kanpur', 'A train covers 440 km in 5 hours. Its average speed?', '88 km/h', ['80 km/h', '95 km/h'], 'Speed = distance ÷ time.'],
      ['New Delhi', 'Which language on this route is most widely spoken in Delhi?', 'Hindi', ['Tamil', 'Assamese'], 'You have reached Delhi.']];
    let i = 0;
    const draw = () => {
      if (i === stops.length) { s.replaceChildren(para('Journey complete: Howrah to New Delhi.', 'big'), row(btn('Ride again', () => { i = 0; say(''); draw(); }))); return; }
      const [place, q, a, o, why] = stops[i]; const bar = el('progress', { max: stops.length - 1, value: i, ariaLabel: 'Journey progress' });
      s.replaceChildren(bar, para(place, 'big'), para(q), row(...shuffle([a, ...o]).map(x => btn(x, () => { if (x !== a) return say('The signal is red. Try again.'); win(why); i++; draw(); }))));
    };
    draw();
  } },
{ id: 'festival', name: 'Festival Atlas', sub: 'India', blurb: 'Durga Puja, Diwali, Eid, Pongal and more.', how: 'Match each festival with what makes it special.',
  play(s) {
    quiz(s, (jr() ? [
      ['On which festival do people light diyas?', 'Diwali', ['Holi', 'Onam', 'Eid'], 'Diwali is the festival of lights.'],
      ['On which festival do people play with colours?', 'Holi', ['Diwali', 'Pongal', 'Christmas'], 'Holi welcomes spring.'],
      ['Which goddess is worshipped in Durga Puja?', 'Durga', ['Lakshmi', 'Saraswati', 'Kali'], 'The festival is very big in West Bengal.'],
      ['Which festival comes at the end of Ramadan?', 'Eid al-Fitr', ['Holi', 'Onam', 'Lohri'], 'Families share sweets such as sewai.'],
      ['Which harvest festival is celebrated in Tamil Nadu?', 'Pongal', ['Baisakhi', 'Bihu', 'Navroz'], 'Pongal is also the name of a rice dish.']
    ] : [
      ['Which festival is a harvest thanksgiving in Tamil Nadu?', 'Pongal', ['Onam', 'Baisakhi', 'Bihu'], 'The dish called pongal is allowed to boil over as a sign of plenty.'],
      ['Which festival does UNESCO list as heritage of Kolkata?', 'Durga Puja', ['Holi', 'Navroz', 'Chhath'], 'It was inscribed in 2021.'],
      ['Which festival ends the month of Ramadan?', 'Eid al-Fitr', ['Eid al-Adha', 'Muharram', 'Gurpurab'], 'Sewai is a much-loved dish on the day.'],
      ['Which Kerala festival is known for flower carpets?', 'Onam', ['Pongal', 'Lohri', 'Ugadi'], 'The carpets are called pookalam.'],
      ['Which is called the festival of lights?', 'Diwali', ['Holi', 'Janmashtami', 'Raksha Bandhan'], 'Homes are lit with diyas.'],
      ['Which festival is celebrated with colours in spring?', 'Holi', ['Dussehra', 'Christmas', 'Paryushan'], 'In Bengal the same season brings Dol Jatra.']
    ]).map(([q, a, o, why]) => ({ q, a, opts: [a, ...o], why })));
  } }
];

/* icons: built from the two logo leaves, one glyph per game */
const GLYPH = { robot: '{ }', maze: '↱', cipher: 'A→D', pattern: '1 4 9', balance: 'x=?', bazaar: '₹', colour: 'RGB', water: 'H₂O', moon: '☾', thali: '◎', train: 'CCU', festival: '✦' };
const icon = id => `<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#0062fa" d="M62 2 30 32C12 44 0 30 4 18 8 6 20 2 30 2Z"/><path fill="#3eb84b" d="M2 62l32-30c18-12 30 2 26 14-4 12-16 16-26 16Z"/><circle cx="32" cy="32" r="19" fill="#fff"/><text x="32" y="38" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="800" font-size="${GLYPH[id].length > 3 ? 11 : GLYPH[id].length > 1 ? 14 : 22}" fill="#0a2150">${GLYPH[id]}</text></svg>`;

let cleanup;
function openGame(g) {
  current = g; stars = store.get(key()); showStars(); say('');
  $('#gTitle').textContent = `${g.name}, Grades ${band}`; $('#gHow').textContent = (jr() && g.howJr) || g.how;
  $('#player').showModal();
  cleanup = g.play($('#stage'));
}
$('#player').addEventListener('close', () => { cleanup && cleanup(); cleanup = null; $('#stage').replaceChildren(); });
$('#close').onclick = () => $('#player').close();

function cards(f) {
  $('#grid').replaceChildren(...GAMES.filter(g => f === 'all' || g.sub === f).map(g => {
    const c = el('button', { type: 'button', className: 'card', onclick: () => openGame(g) });
    c.innerHTML = icon(g.id) + `<b>${g.name}</b><small>${(jr() && g.blurbJr) || g.blurb}</small><i>Play ${g.sub.toLowerCase() === 'india' ? 'India' : g.sub.toLowerCase()} game</i>`;
    return c;
  }));
}
let subject = 'all';
document.querySelectorAll('.filters button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  subject = b.dataset.f; cards(subject);
});
document.querySelectorAll('.bands button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.bands button').forEach(x => x.setAttribute('aria-pressed', x === b));
  band = b.dataset.band; cards(subject);
});
cards(subject);

(function hero() {
  const items = [['3, 7, 15, 31, ?', '63', ['47', '62'], 'Double and add 1.'], ['1, 4, 9, 16, ?', '25', ['20', '24'], 'Square numbers.'], ['100, 81, 64, 49, ?', '36', ['34', '25'], 'Squares counting down.']];
  let n = 0;
  const load = () => {
    const [q, a, o, why] = items[n++ % items.length];
    $('#heroSeq').textContent = q; $('#heroMsg').textContent = 'Pick an answer.';
    $('#heroOpts').replaceChildren(...shuffle([a, ...o]).map(x => btn(x, () => {
      if (x !== a) { $('#heroMsg').textContent = 'Not yet. Look at how the numbers change.'; return; }
      $('#heroMsg').textContent = 'Yes. ' + why;
      $('#heroOpts').replaceChildren(btn('Another one', load));
    })));
  };
  load();
})();
$('#yr').textContent = new Date().getFullYear();
