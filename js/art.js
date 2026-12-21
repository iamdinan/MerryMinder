/*
 * art.js: every drawing, as functions returning inline SVG markup. No behaviour here.
 * Class names inside the markup are the hooks used by css/style.css and the feature files.
 */
(function () {
  'use strict';
  const X = window.XMAS;

  const BULBS = ['#ff5a5f', '#ffd15c', '#59d98c', '#5cc8ff', '#ff9ff0'];
  const ORNAMENTS = ['#e23d4f', '#f2b134', '#4aa8e0', '#d86fc0', '#f4f1e6'];

  /** Small seeded generator, so each tree keeps its own fixed look. */
  function seeded(seed) {
    let s = seed * 9301 + 49297;
    return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  const n = (v) => Math.round(v * 10) / 10;

  /* ---------- Tree ---------- */
  function tree(seed) {
    const rnd = seeded(seed);
    const greens = [['#0f4a40', '#17685a'], ['#13574a', '#1f7a66'], ['#186653', '#2a8f74']];
    const tiers = [
      { apex: 122, base: 238, w: 90 },
      { apex: 74, base: 180, w: 71 },
      { apex: 32, base: 124, w: 50 },
    ];
    let bodies = '';
    let lights = '';
    let ornaments = '';
    let bulb = Math.floor(rnd() * 5);

    tiers.forEach((t, i) => {
      const h = t.base - t.apex;
      // Right-hand edge as a cubic; the left edge mirrors it around x = 100.
      const P = [[0, t.apex], [0.2 * t.w, t.apex + 0.45 * h], [0.55 * t.w, t.base - 0.2 * h], [t.w, t.base]];
      const edge = (k) => {
        const m = 1 - k;
        const c = [m * m * m, 3 * m * m * k, 3 * m * k * k, k * k * k];
        return [0, 1].map((a) => P.reduce((sum, p, j) => sum + p[a] * c[j], 0));
      };
      const step = (2 * t.w) / 5; // five scallops along the hem
      let hem = '';
      for (let s = 0; s < 5; s += 1) {
        const x = 100 + t.w - s * step;
        hem += `Q${n(x - step / 2)} ${t.base + 15} ${n(x - step)} ${t.base - (s === 4 ? 0 : 3)}`;
      }
      bodies += `
        <path d="M100 ${t.apex}C${n(100 + P[1][0])} ${n(P[1][1])} ${n(100 + P[2][0])} ${n(P[2][1])} ${100 + t.w} ${t.base}${hem}C${n(100 - P[2][0])} ${n(P[2][1])} ${n(100 - P[1][0])} ${n(P[1][1])} 100 ${t.apex}Z" fill="${greens[i][0]}"/>
        <path d="M100 ${t.apex}C${n(100 - P[1][0])} ${n(P[1][1])} ${n(100 - P[2][0])} ${n(P[2][1])} ${100 - t.w} ${t.base}Q${n(100 - t.w + step / 2)} ${t.base + 15} ${n(100 - t.w + step)} ${t.base - 3}Q${n(100 - t.w * 0.2)} ${n(t.base - h * 0.4)} 100 ${t.apex}Z" fill="${greens[i][1]}"/>`;

      // Snow resting on the outer slopes, thick in the middle and tapering out
      [1, -1].forEach((side) => {
        const upper = [];
        const lower = [];
        const from = i === 2 ? 0.12 : 0.55;
        for (let k = 0; k <= 10; k += 1) {
          const [x, y] = edge(from + ((1 - from) * k) / 10);
          const thick = Math.sin((Math.PI * k) / 10) * (9 + 4 * Math.sin(k * 2.1 + seed));
          upper.push(`${n(100 + side * (x + 1))} ${n(y - 2)}`);
          lower.unshift(`${n(100 + side * (x - thick * 0.75))} ${n(y + thick * 0.55)}`);
        }
        bodies += `<path class="tree-snow" d="M${upper.join('L')}L${lower.join('L')}Z"/>`;
      });

      // Light garland: a drooping line of bulbs across the tier
      const y0 = t.base - h * 0.2;
      const half = t.w * 0.66;
      const count = [8, 6, 4][i];
      lights += `<path class="garland" d="M${n(100 - half)} ${n(y0 - 4)}Q100 ${n(y0 + 22)} ${n(100 + half)} ${n(y0 - 4)}"/>`;
      for (let b = 0; b < count; b += 1) {
        const k = (b + 0.5) / count;
        const x = n(100 - half + 2 * half * k);
        const y = n(y0 - 2 + 52 * k * (1 - k));
        lights += `<g class="blink-${bulb % 3}" fill="${BULBS[bulb % BULBS.length]}"><circle cx="${x}" cy="${y}" r="7.5" opacity=".28"/><circle cx="${x}" cy="${y}" r="2.9"/></g>`;
        bulb += 1;
      }

      // Ornaments hang near the hem
      const spots = [[-0.62, -0.2, 0.24, 0.66], [-0.45, 0.02, 0.48], [-0.22, 0.26]][i];
      spots.forEach((fx, j) => {
        const x = 100 + fx * t.w + (rnd() - 0.5) * 6;
        const y = t.base - 4 - rnd() * 8 + (1 - Math.abs(fx)) * 3;
        const color = ORNAMENTS[Math.floor(rnd() * ORNAMENTS.length)];
        const r = 5.6 + rnd() * 1.8;
        ornaments += `
          <g transform="translate(${n(x)} ${n(y)})"><g class="ornament" data-color="${color}">
            <rect x="-1.6" y="-1" width="3.2" height="3" fill="#e9c46a"/>
            <circle cy="${n(r + 1.5)}" r="${n(r)}" fill="${color}"/>
            <circle cx="${n(-r * 0.32)}" cy="${n(r * 0.7 + 1)}" r="${n(r * 0.27)}" fill="#fff" opacity=".75"/>
            ${j % 2 ? `<path d="M${n(-r)} ${n(r + 1.5)}h${n(2 * r)}" stroke="#fff" stroke-width="1.3" opacity=".55"/>` : ''}
          </g></g>`;
      });
    });

    return `
      <svg viewBox="0 0 200 280">
        <ellipse cx="100" cy="270" rx="74" ry="9" fill="#4a4a9a" opacity=".32"/>
        <g class="hit"><g class="sway">
          <path d="M89 232h22l3 38q-14 5-28 0z" fill="#6b4532"/>
          <path d="M89 232h8l-1 40q-6 0-10-2z" fill="#54341f"/>
          ${bodies}${lights}${ornaments}
          <circle class="star-halo" cx="100" cy="26" r="34" fill="url(#g-star)"/>
          <path d="M100 5l6 13.5 14.6 1.6-11 9.8 3.2 14.4L100 37l-12.8 7.300 3.200-14.400-11-9.800 14.600-1.600z" fill="#ffe08a" stroke="#fff3c4" stroke-width="1.5" stroke-linejoin="round"/>
        </g></g>
      </svg>`;
  }

  /* ---------- Cabin ---------- */
  function house() {
    let logs = '';
    for (let y = 134; y < 226; y += 15) logs += `<path d="M46 ${y}h188" stroke="#5a3223" stroke-width="2"/>`;
    const pane = (x) => `
      <g>
        <rect x="${x - 6}" y="140" width="52" height="48" rx="4" fill="#f3e3c8"/>
        <rect class="glass" x="${x - 1}" y="145" width="42" height="38" fill="#ffcf6b"/>
        <path d="M${x + 4} 183q4-14 10-14t8 14z" fill="#c9762f" opacity=".5"/>
        <path d="M${x + 20} 145v38M${x - 1} 164h42" stroke="#f3e3c8" stroke-width="3"/>
        <path d="M${x - 9} 190q6-9 14-6 6-6 14-1 8-5 14 1 8-3 13 6z" fill="#f4f7ff"/>
      </g>`;
    return `
      <svg viewBox="0 0 280 250">
        <ellipse cx="140" cy="232" rx="134" ry="13" fill="#4a4a9a" opacity=".32"/>
        <g class="hit">
          <g class="window-glow"><ellipse cx="78" cy="166" rx="66" ry="52" fill="url(#g-warm)"/><ellipse cx="202" cy="166" rx="66" ry="52" fill="url(#g-warm)"/></g>
          <path d="M190 32h30v58h-30z" fill="#7a3b34"/>
          <path d="M190 44h30M190 57h30M190 70h30M204 32v12M197 44v13M212 44v13M204 57v13" stroke="#5a2723" stroke-width="2"/>
          <path d="M184 34q0-10 10-9 6-7 14-2 12-3 18 9 0 6-6 5-18 3-32 1-4 0-4-4z" fill="#f4f7ff"/>
          <circle class="chimney-top" cx="205" cy="22" r="1" fill="none"/>
          <path d="M46 122h188v106H46z" fill="#8a4f35"/>${logs}
          <path d="M140 40L46 124h188z" fill="#74402b"/>
          <circle cx="140" cy="94" r="15" fill="#f3e3c8"/><circle class="glass" cx="140" cy="94" r="11" fill="#ffcf6b"/><path d="M140 83v22M129 94h22" stroke="#f3e3c8" stroke-width="2.5"/>
          <path d="M140 14L18 122q-7 8 3 13 8 3 13-3 8 7 15-2 6 3 11-6L140 56l80 68q5 9 11 6 7 9 15 2 5 6 13 3 10-5 3-13z" fill="#f4f7ff"/>
          <path d="M140 47L52 124q-6 6-10 4-8 7-13 2-6 4-12 0 0 3 4 5 8 3 13-3 8 7 15-2 6 3 11-6l80-68 80 68q5 9 11 6 7 9 15 2 5 6 13 3 4-2 4-5-6 4-12 0-5 5-13-2-4 2-10-4z" fill="#c3cdf3"/>
          ${pane(58)}${pane(182)}
          <path d="M118 228v-62q0-22 22-22t22 22v62z" fill="#f3e3c8"/>
          <path d="M123 228v-61q0-18 17-18t17 18v61z" fill="#a62a3b"/>
          <path d="M140 150v78" stroke="#7f1c2c" stroke-width="2"/>
          <circle cx="152" cy="200" r="2.6" fill="#ffd27a"/>
          <circle cx="140" cy="176" r="10" fill="none" stroke="#2a8f74" stroke-width="6"/>
          <g fill="#ff6b61"><circle cx="133" cy="170" r="1.8"/><circle cx="147" cy="170" r="1.8"/><circle cx="149" cy="180" r="1.8"/><circle cx="131" cy="180" r="1.8"/></g>
          <path d="M140 186l-7 5v-8zM140 186l7 5v-8z" fill="#ffd27a"/>
          <path d="M108 228h64l6 8h-76z" fill="#dfe6ff"/>
          <path d="M30 236q8-16 28-12 14-8 30 0 12-3 18 10zM174 236q6-12 20-10 12-8 28 0 18-6 26 10z" fill="#f4f7ff"/>
        </g>
      </svg>`;
  }

  /* ---------- Snowman ---------- */
  function snowman() {
    return `
      <svg viewBox="0 0 180 230">
        <ellipse cx="90" cy="219" rx="62" ry="9" fill="#4a4a9a" opacity=".32"/>
        <g class="hit"><g class="wobble">
          <path d="M60 118L22 96M34 103l-7 10M34 103l-13-3" stroke="#6b4532" stroke-width="5" stroke-linecap="round" fill="none"/>
          <circle cx="90" cy="172" r="48" fill="url(#g-ball)"/>
          <circle cx="90" cy="112" r="36" fill="url(#g-ball)"/>
          <g class="arm">
            <path d="M120 116L158 96M146 102l3-13M146 102l13 3" stroke="#6b4532" stroke-width="5" stroke-linecap="round" fill="none"/>
            <path d="M152 90q6-9 13-3 7 6 0 13-8 7-14 1z" fill="#2a8f74"/>
          </g>
          <g fill="#2b2b45"><circle cx="90" cy="112" r="3.6"/><circle cx="90" cy="128" r="3.6"/><circle cx="90" cy="152" r="4"/></g>
          <circle cx="90" cy="64" r="28" fill="url(#g-ball)"/>
          <path d="M64 82q26 16 52 0l3 11q-29 17-58 0z" fill="#d63a4c"/>
          <path d="M104 92l14 3 2 34-15 2z" fill="#b92c3e"/><path d="M106 124l14-2M105 116l14-2" stroke="#ffd27a" stroke-width="3"/>
          <g class="eyes" fill="#2b2b45"><circle cx="80" cy="58" r="3.7"/><circle cx="101" cy="58" r="3.7"/></g>
          <g class="dizzy" fill="none" stroke="#2b2b45" stroke-width="2.4" stroke-linecap="round"><path d="M76 54l8 8M84 54l-8 8M97 54l8 8M105 54l-8 8"/></g>
          <path d="M90 64l25 6-25 5q-4-6 0-11z" fill="#ff8c42"/>
          <path d="M78 76q11 8 21 2" stroke="#2b2b45" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          <circle cx="73" cy="69" r="4.5" fill="#ffb3b8" opacity=".6"/>
          <g class="hat">
            <path d="M56 43q34 9 68 0l1 5q-35 10-70 0z" fill="#23233f"/>
            <path d="M68 10q22 6 44 0l3 35q-25 7-50 0z" fill="#2f2f55"/>
            <path d="M66 32q24 7 48 0l1 9q-25 7-50 0z" fill="#d63a4c"/>
            <path d="M68 11q10-9 22-5 12-5 22 4-6 6-22 5-15 2-22-4z" fill="#f4f7ff"/>
          </g>
        </g></g>
      </svg>`;
  }

  /* ---------- Gift box ---------- */
  const GIFT_STYLES = {
    confetti: ['#d63a4c', '#a92336', '#ffe08a'],
    message: ['#2f7fc4', '#205f98', '#f4f7ff'],
    toy: ['#2a8f74', '#1b6854', '#ff9a9f'],
    snow: ['#8759c9', '#663da3', '#ffd27a'],
  };
  function gift(kind) {
    const [face, side, ribbon] = GIFT_STYLES[kind];
    const bear = kind !== 'toy' ? '' : `
      <g class="toy">
        <path d="M34 66q0-26 16-26t16 26v30H34z" fill="#8a5a3c"/>
        <circle cx="34" cy="26" r="8" fill="#8a5a3c"/><circle cx="66" cy="26" r="8" fill="#8a5a3c"/><circle cx="34" cy="26" r="4" fill="#d9a77e"/><circle cx="66" cy="26" r="4" fill="#d9a77e"/>
        <circle cx="50" cy="36" r="20" fill="#9c6a48"/><ellipse cx="50" cy="43" rx="9" ry="7" fill="#e6c19c"/>
        <circle cx="42" cy="33" r="2.6" fill="#2b2b45"/><circle cx="58" cy="33" r="2.6" fill="#2b2b45"/><ellipse cx="50" cy="40" rx="3.4" ry="2.4" fill="#2b2b45"/>
        <path d="M50 43q-4 5-7 1M50 43q4 5 7 1" stroke="#2b2b45" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M34 56q16 8 32 0v7q-16 8-32 0z" fill="#d63a4c"/>
      </g>`;
    return `
      <svg viewBox="0 0 100 124">
        <ellipse cx="50" cy="118" rx="46" ry="6" fill="#4a4a9a" opacity=".32"/>
        <g class="hit">
          <path d="M12 58h76v14H12z" fill="#2a1836"/>
          <g clip-path="url(#c-box)">${bear}</g>
          <path d="M10 64h80v50q0 4-4 4H14q-4 0-4-4z" fill="${face}"/><path d="M62 64h28v50q0 4-4 4H62z" fill="${side}" opacity=".7"/>
          <path d="M42 64h16v54H42z" fill="${ribbon}"/>
          <g class="lid">
            <path d="M4 48h92v18H4z" fill="${face}"/><path d="M62 48h34v18H62z" fill="${side}" opacity=".5"/><path d="M4 62h92v4H4z" opacity=".18"/>
            <path d="M41 48h18v18H41z" fill="${ribbon}"/>
            <path d="M50 47q-30 2-30-14 2-14 17-5 10 6 13 19zM50 47q30 2 30-14-2-14-17-5-10 6-13 19z" fill="none" stroke="${ribbon}" stroke-width="7" stroke-linejoin="round"/>
            <rect x="43" y="38" width="14" height="12" rx="4" fill="${ribbon}"/>
          </g>
        </g>
      </svg>`;
  }

  /* ---------- Santa in the sleigh, facing right ---------- */
  function sleigh() {
    return `
      <svg viewBox="0 0 170 130">
        <g class="hit"><rect width="170" height="130" fill="transparent"/>
          <path d="M22 118h112q24 0 26-20M44 118V98M112 118V98" stroke="#ffd27a" stroke-width="5" fill="none" stroke-linecap="round"/>
          <path d="M14 62q-10-38 20-40 24 0 26 28 0 14-6 20z" fill="#a0703c"/><path d="M26 27q12 7 24 2" stroke="#6b4524" stroke-width="4" fill="none" stroke-linecap="round"/>
          <g transform="rotate(-12 39 16)"><path d="M30 6h18v18H30z" fill="#4aa8e0"/><path d="M36 6h5v18h-5z" fill="#fff"/></g>
          <path d="M62 86q-4-44 24-46 28 2 26 46z" fill="#d42f42"/>
          <g class="santa-arm"><path d="M74 58q-10-6-14-20" stroke="#b82436" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="59" cy="32" r="7.5" fill="#2a8f74"/></g>
          <path d="M102 58q12 8 24 5" stroke="#b82436" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="130" cy="62" r="7" fill="#2a8f74"/>
          <circle cx="92" cy="33" r="14" fill="#ffd3b5"/>
          <path d="M77 32q-2 30 18 30 18-2 15-27-7 7-14 3-9 5-19-6z" fill="#fff"/>
          <path d="M91 41q6-4 10 0 5-3 9 1-6 4-10 2-6 2-9-3z" fill="#e3e6f7"/>
          <circle cx="98" cy="30" r="2.1" fill="#2b2238"/><circle cx="106" cy="35" r="3.4" fill="#f59a8a"/>
          <path d="M75 24Q72 2 92 3q14 2 16 19-16-7-33 2z" fill="#d42f42"/><path d="M88 3Q66-4 58 20l6 4q8-14 20-12z" fill="#b82436"/>
          <path d="M74 20q18-8 34 0 4 7-2 8-15-6-30 0-6-3-2-8z" fill="#fff"/><circle cx="59" cy="25" r="6" fill="#fff"/>
          <path d="M6 58q-6-12 6-14 8 0 8 10 4 16 26 18h66q18-2 22-18 4-14 18-10 8 6 0 16-2 42-30 42H34Q8 100 6 58z" fill="#b5243a"/>
          <path d="M12 72q8 14 30 14h70q22 0 34-14-6 30-26 30H36Q16 100 12 72z" fill="#8c1729"/>
          <path d="M20 58q6 14 26 14h66q18-2 22-18" stroke="#ffd27a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
          <path d="M78 78l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd27a"/>
        </g>
      </svg>`;
  }

  /* ---------- Reindeer, facing right ---------- */
  function deer(isRudolph) {
    const coat = isRudolph ? '#b8764a' : '#9a6744';
    const dark = isRudolph ? '#935836' : '#7a4d32';
    const leg = (x, i) => {
      const foot = i > 1 ? 7 : -10;
      return `<g class="leg leg-${i}"><path d="M${x} 68q${i > 1 ? 11 : -4} 10 ${foot} 22" stroke="${i % 2 ? coat : dark}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="${x + foot}" cy="92" r="3.4" fill="#2b2238"/></g>`;
    };
    const nose = isRudolph
      ? '<circle class="nose-glow" cx="111" cy="32" r="20" fill="url(#g-nose)"/><circle cx="111" cy="32" r="5.6" fill="#ff2d3d"/><circle cx="109.4" cy="30.2" r="1.7" fill="#fff" opacity=".85"/>'
      : '<circle cx="110" cy="32" r="3.5" fill="#2b2238"/>';
    return `
      <svg viewBox="0 0 120 110">
        <g class="hit"><rect width="120" height="110" fill="transparent"/>
          <g class="hop">
            ${leg(32, 0)}${leg(64, 2)}
            <path d="M20 54q-9-3-8-11 9 0 14 7z" fill="#f3e3c8"/>
            <path d="M18 62q-2-17 18-18 16 2 28-2 12-6 16 4 2 24-14 29-20 5-38 1-9-3-10-14z" fill="${coat}"/>
            <path d="M26 73q18 6 40 1-6 7-20 6-14 0-20-7z" fill="#e6c19c"/>
            ${leg(26, 1)}${leg(70, 3)}
            <path d="M46 43q8 18 3 35" stroke="#e0394c" stroke-width="6" fill="none"/><circle cx="50" cy="60" r="3.4" fill="#ffd27a"/>
            <g class="head">
              <path d="M62 50q8-10 12-24l18 8q-6 18-12 26-10 4-18-10z" fill="${coat}"/>
              <path d="M66 47q9 9 19 5" stroke="#e0394c" stroke-width="5" fill="none"/><circle cx="76" cy="54" r="3.4" fill="#ffd27a"/>
              <g stroke="#f0d5ae" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M80 20Q70 14 72 2M75 12l-9-3"/><path d="M87 20q2-12 12-16M91 11l-3-8"/></g>
              <path d="M74 24q-12-4-13 3 5 6 14 4z" fill="${dark}"/>
              <path d="M72 28q2-12 16-10 14 4 22 13 5 7-2 10-16 5-28-1-8-4-8-12z" fill="${coat}"/>
              <path d="M96 40q8-10 14-8 4 7-2 9-6 2-12-1z" fill="#e6c19c"/>
              <circle cx="90" cy="27" r="2.6" fill="#2b2238"/><circle cx="90.8" cy="26.2" r=".8" fill="#fff"/>
              ${nose}
            </g>
          </g>
        </g>
      </svg>`;
  }

  /* ---------- Moon ---------- */
  function moon() {
    return `
      <svg viewBox="0 0 200 200">
        <circle class="moon-halo" cx="100" cy="100" r="100" fill="url(#g-moon)"/>
        <g class="hit">
          <circle cx="100" cy="100" r="54" fill="#fdf1cf"/>
          <path d="M100 46a54 54 0 1 0 38 92A60 60 0 0 1 100 46z" fill="#ecd9ac" opacity=".75"/>
          <g fill="#e3cd9b" opacity=".7"><circle cx="72" cy="76" r="8"/><circle cx="128" cy="70" r="5"/><circle cx="134" cy="126" r="9"/><circle cx="66" cy="122" r="5"/></g>
          <path class="moon-asleep" d="M78 98q7 7 14 0M110 98q7 7 14 0" fill="none" stroke="#7a6340" stroke-width="3.5" stroke-linecap="round"/>
          <g class="moon-awake"><circle cx="85" cy="97" r="5.5" fill="#5b4728"/><circle cx="117" cy="97" r="5.5" fill="#5b4728"/><circle cx="87" cy="95" r="1.8" fill="#fff"/><circle cx="119" cy="95" r="1.8" fill="#fff"/></g>
          <path d="M91 113q10 8 20 0" fill="none" stroke="#7a6340" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="74" cy="108" r="6" fill="#f3b48f" opacity=".5"/><circle cx="128" cy="108" r="6" fill="#f3b48f" opacity=".5"/>
        </g>
      </svg>`;
  }

  /* ---------- Hills: one 1600x400 picture, scaled to cover and anchored to the bottom ---------- */
  function hills() {
    const rnd = seeded(3);
    const ridge = (x) => 118 + 34 * Math.sin(x / 210 + 1) + 14 * Math.sin(x / 83);
    let line = 'M-10 400';
    for (let x = -10; x <= 1620; x += 30) line += `L${x} ${n(ridge(x))}`;
    let pines = '';
    for (let x = 8; x < 1600; x += 16 + rnd() * 46) {
      const h = 24 + rnd() * 34;
      const y = ridge(x) + 8;
      pines += `<path d="M${n(x)} ${n(y - h)}l${n(h * 0.17)} ${n(h * 0.4)}h${n(-h * 0.06)}l${n(h * 0.17)} ${n(h * 0.6)}h${n(-h * 0.56)}l${n(h * 0.17)} ${n(-h * 0.6)}h${n(-h * 0.06)}z"/>`;
    }
    return `
      <svg viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="g-h1" x2="0" y2="1"><stop stop-color="#5d4fa0"/><stop offset="1" stop-color="#7d6fc0"/></linearGradient>
          <linearGradient id="g-h2" x2="0" y2="1"><stop stop-color="#9a94da"/><stop offset="1" stop-color="#8d86d2"/></linearGradient>
          <linearGradient id="g-h3" x2="0" y2="1"><stop stop-color="#e3e6ff"/><stop offset=".55" stop-color="#b9bdf0"/><stop offset="1" stop-color="#9ea3e2"/></linearGradient>
        </defs>
        <g fill="#33276e">${pines}</g>
        <path d="${line}L1620 400Z" fill="url(#g-h1)"/>
        <path d="M-10 230Q180 130 420 196T860 186T1290 176T1620 206V400H-10Z" fill="url(#g-h2)"/>
        <path d="M-10 236Q240 178 520 244T1000 238T1400 214T1620 240V400H-10Z" fill="url(#g-h3)"/>
        <path d="M120 300q160-34 330 4M700 320q180-30 340 6M1120 292q150-22 300 8" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35" fill="none"/>
      </svg>`;
  }

  /** Gradients shared by every drawing. */
  function defs() {
    const glow = (id, color, a) => `<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity="${a}"/><stop offset=".35" stop-color="${color}" stop-opacity="${a * 0.45}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
    return `
      <svg class="sr-only" aria-hidden="true" focusable="false"><defs>
        ${glow('g-star', '#ffe08a', 0.95)}${glow('g-warm', '#ffb84d', 0.75)}${glow('g-nose', '#ff2d3d', 0.95)}${glow('g-moon', '#ffeec2', 0.6)}
        <radialGradient id="g-ball" cx=".38" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".6" stop-color="#e9edff"/><stop offset="1" stop-color="#b3bbec"/></radialGradient>
        <clipPath id="c-box"><path d="M-30-80h160v180H-30z"/></clipPath>
      </defs></svg>`;
  }

  X.art = { tree, house, snowman, gift, sleigh, deer, moon, hills, defs };
}());
