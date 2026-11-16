/**
 * App intro: the logo arrives, the name rises letter by letter, the slogan settles,
 * then the curtain lifts onto the app. About 2.8 seconds; any click or key skips it.
 *
 * One file, no imports, so the same copy works in every app (plain JS, TypeScript, React,
 * a static page). It plays once per app start: reloads inside the same window skip it.
 * With "reduce motion" switched on in the system it does not play at all.
 *
 * playIntro({
 *   id: 'narrato',                 // remembers "already played" for this window
 *   logo: '/favicon.svg',          // image address
 *   name: ['Narr', 'ato'],         // second part is drawn in the accent colour
 *   slogan: 'Your books, read aloud.',
 *   accent: '#e9b85c',
 *   display: "'Fraunces', serif",  // optional: font for the name (default: the page's)
 *   handoff: { logo: '.lobby-mark', name: '.lobby-title', rest: '.lobby-panel > .cards' },
 *                                  // optional: when the app opens on a screen that shows the
 *                                  // same logo and name, the intro's logo and name glide into
 *                                  // those elements instead of the curtain lifting; `rest` is
 *                                  // what else is on that screen, faded in after they pass
 * })
 */

const STYLE_ID = 'app-intro-style';
const TOTAL_MS = 2800;
const LEAVE_MS = 620;
const HANDOFF_MS = 820;

const CSS = `
.app-intro {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: grid;
  place-items: center;
  overflow: hidden;
  color: var(--intro-ink);
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
}
/* The backdrop is its own layer so it can fade while the logo and name stay. */
.app-intro__back {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: var(--intro-bg);
}
.app-intro__back::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 46%;
  width: min(120vw, 1100px);
  aspect-ratio: 1;
  transform: translate(-50%, -50%) scale(0.5);
  background: radial-gradient(closest-side, color-mix(in srgb, var(--intro-accent) 26%, transparent), transparent 70%);
  opacity: 0;
  animation: app-intro-glow 2.6s cubic-bezier(0.2, 0.7, 0.2, 1) forwards;
}
.app-intro__stage {
  position: relative;
  display: grid;
  justify-items: center;
  gap: clamp(14px, 2.4vh, 26px);
  padding: 24px;
  text-align: center;
}
.app-intro__logo {
  position: relative;
  width: clamp(92px, 16vmin, 148px);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
}
.app-intro__logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  opacity: 0;
  transform: scale(0.6) rotate(-8deg);
  /* The shadow follows the icon's own outline. A box shadow would draw a second, larger
     rounded square around icons that already are a tile with a margin. */
  filter: blur(10px) drop-shadow(0 18px 26px rgb(0 0 0 / 0.5));
  animation: app-intro-logo 0.9s cubic-bezier(0.2, 0.9, 0.25, 1.15) 0.15s forwards;
}
/* an outline drawn once around the logo, in the icon's own rounded-square shape */
.app-intro__ring {
  position: absolute;
  inset: -9%;
  overflow: visible;
}
.app-intro__ring rect {
  fill: none;
  stroke: var(--intro-accent);
  stroke-width: 0.9;
  stroke-linecap: round;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0.9;
  animation: app-intro-ring 1.25s cubic-bezier(0.5, 0, 0.2, 1) 0.3s forwards;
}
/* a soft sweep of light across the logo */
.app-intro__logo::after {
  content: '';
  position: absolute;
  inset: 0;
  /* Cut to the icon's own shape, so the light crosses the icon and not a square around it. */
  -webkit-mask: var(--intro-logo) center / contain no-repeat;
  mask: var(--intro-logo) center / contain no-repeat;
  background: linear-gradient(110deg, transparent 35%, rgb(255 255 255 / 0.5) 50%, transparent 65%);
  background-size: 250% 100%;
  background-position: 130% 0;
  mix-blend-mode: soft-light;
  opacity: 0;
  animation: app-intro-shine 1s ease 0.95s forwards;
}
.app-intro__name {
  margin: 0;
  font-family: var(--intro-display);
  font-weight: 600;
  font-size: clamp(38px, 7.2vmin, 76px);
  line-height: 1.05;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.app-intro__name span {
  display: inline-block;
  opacity: 0;
  transform: translateY(0.55em) rotate(4deg);
  filter: blur(6px);
  animation: app-intro-letter 0.6s cubic-bezier(0.2, 0.85, 0.25, 1.1) forwards;
  animation-delay: calc(0.7s + var(--n) * 45ms);
}
.app-intro__name .is-accent {
  color: var(--intro-accent);
}
.app-intro__rule {
  width: min(260px, 46vw);
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent, var(--intro-accent), transparent);
  transform: scaleX(0);
  animation: app-intro-rule 0.7s cubic-bezier(0.3, 0.7, 0.2, 1) 1.2s forwards;
}
.app-intro__slogan {
  margin: 0;
  max-width: 34ch;
  font-size: clamp(14px, 2.2vmin, 19px);
  line-height: 1.4;
  opacity: 0;
  letter-spacing: 0.14em;
  transform: translateY(8px);
  color: color-mix(in srgb, var(--intro-ink) 74%, transparent);
  animation: app-intro-slogan 0.8s ease 1.4s forwards;
}
/* a few motes of light drifting up */
.app-intro__mote {
  position: absolute;
  bottom: -12px;
  width: var(--s);
  height: var(--s);
  left: var(--x);
  border-radius: 50%;
  background: var(--intro-accent);
  opacity: 0;
  animation: app-intro-mote var(--d) linear var(--w) forwards;
}
.app-intro.is-leaving {
  animation: app-intro-leave ${LEAVE_MS}ms cubic-bezier(0.6, 0, 0.3, 1) forwards;
  pointer-events: none;
}
.app-intro.is-leaving .app-intro__stage {
  animation: app-intro-stage-leave ${LEAVE_MS}ms cubic-bezier(0.6, 0, 0.3, 1) forwards;
}
@keyframes app-intro-glow {
  30% { opacity: 1; }
  100% { opacity: 0.75; transform: translate(-50%, -50%) scale(1); }
}
@keyframes app-intro-logo {
  to { opacity: 1; transform: none; filter: blur(0) drop-shadow(0 18px 26px rgb(0 0 0 / 0.5)); }
}
@keyframes app-intro-ring {
  70% { opacity: 0.9; }
  100% { stroke-dashoffset: 0; opacity: 0; }
}
@keyframes app-intro-shine {
  0% { opacity: 1; background-position: 130% 0; }
  100% { opacity: 1; background-position: -60% 0; }
}
@keyframes app-intro-letter {
  to { opacity: 1; transform: none; filter: blur(0); }
}
@keyframes app-intro-rule {
  to { transform: scaleX(1); }
}
@keyframes app-intro-slogan {
  to { opacity: 1; transform: none; letter-spacing: 0.02em; }
}
@keyframes app-intro-mote {
  10% { opacity: 0.7; }
  100% { opacity: 0; transform: translate(var(--drift), -70vh); }
}
@keyframes app-intro-leave {
  to { opacity: 0; clip-path: inset(0 0 100% 0); }
}
@keyframes app-intro-stage-leave {
  to { transform: translateY(-40px) scale(1.04); filter: blur(6px); }
}
`;

let stylesAdded = false;

/**
 * Registers the intro's styles. A constructed style sheet is used first because some apps'
 * security policy (style-src without 'unsafe-inline') silently ignores a <style> element
 * added by a script, which would leave the intro unstyled and invisible.
 */
function addStyles() {
  if (stylesAdded || document.getElementById(STYLE_ID)) return;
  stylesAdded = true;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(CSS);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return;
  } catch {
    /* older webview: fall back to a <style> element */
  }
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.append(style);
}

/**
 * The smooth ending for apps that open on a screen showing the same logo and name:
 * the intro's logo and name travel to those elements while the backdrop fades, and the
 * real ones take over for the last moment. Returns a function that puts the page back
 * as it was, or null when there is nothing to hand over to (the curtain lifts instead).
 */
function handOver(handoff, { overlay, back, mark, title, fade }) {
  if (!handoff || typeof overlay.animate !== 'function') return null;
  const pairs = [
    [mark, handoff.logo && document.querySelector(handoff.logo), 'width'],
    [title, handoff.name && document.querySelector(handoff.name), 'height'],
  ].filter(([, target]) => target && target.getBoundingClientRect().width > 0);
  if (!pairs.length) return null;

  overlay.style.pointerEvents = 'none';
  const ease = 'cubic-bezier(0.6, 0, 0.2, 1)';
  const restores = [];

  // Everything else on that screen waits until the logo and name have passed, then fades in,
  // so the travelling name never slides across a card or a line of text.
  if (handoff.rest) {
    for (const node of document.querySelectorAll(handoff.rest)) {
      node.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 0, offset: 0.55 },
          { opacity: 1, offset: 1 },
        ],
        { duration: HANDOFF_MS * 1.25, easing: 'ease' }
      );
    }
  }
  back.animate({ opacity: [1, 0] }, { duration: HANDOFF_MS * 0.7, easing: 'ease', fill: 'forwards' });
  for (const node of fade) node.animate({ opacity: [1, 0] }, { duration: 220, easing: 'ease', fill: 'forwards' });

  for (const [source, target, measure] of pairs) {
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const scale = (to[measure] || 1) / (from[measure] || 1);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);

    // The real element stays hidden until the travelling one has almost arrived.
    const before = target.style.visibility;
    target.style.visibility = 'hidden';
    restores.push(() => {
      target.style.visibility = before;
    });
    // The name's accent half takes the colour of the real name on the way, so nothing
    // changes colour at the moment the real one takes over.
    if (source === title) {
      const colour = getComputedStyle(target).color;
      for (const letter of title.querySelectorAll('span')) {
        letter.animate({ color: [getComputedStyle(letter).color, colour] }, { duration: HANDOFF_MS * 0.7, easing: ease, fill: 'forwards' });
      }
    }

    // Arrive, wait while the real element appears underneath at full strength, then fade
    // away on top of it. (Fading one out while the other fades in dims both for a moment.)
    const arrived = `translate(${dx}px, ${dy}px) scale(${scale})`;
    source.animate(
      [
        { transform: 'none', opacity: 1, offset: 0, easing: ease },
        { transform: arrived, opacity: 1, offset: 0.7, easing: 'linear' },
        { transform: arrived, opacity: 1, offset: 0.84, easing: 'ease-out' },
        { transform: arrived, opacity: 0, offset: 1 },
      ],
      { duration: HANDOFF_MS, fill: 'forwards' }
    );
    setTimeout(() => {
      target.style.visibility = before;
    }, HANDOFF_MS * 0.73);
  }
  // Used when the intro is removed, in case a timer above did not run (a hidden window).
  return () => restores.forEach((restore) => restore());
}

function alreadyPlayed(key) {
  try {
    if (sessionStorage.getItem(key)) return true;
    sessionStorage.setItem(key, '1');
  } catch {
    /* storage blocked: play every time */
  }
  return false;
}

/**
 * @param {{ id: string, logo: string, name: string | [string, string], slogan: string, accent?: string, display?: string }} options
 * @returns {Promise<void>} settles when the intro has gone (at once if it does not play)
 */
export function playIntro({ id, logo, name, slogan, accent = '#e9b85c', display = '', handoff = null }) {
  if (typeof document === 'undefined' || !document.body) return Promise.resolve();
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || alreadyPlayed(`intro.${id}`)) return Promise.resolve();

  addStyles();

  // Take the app's own colours so the intro belongs to it.
  const page = getComputedStyle(document.body);
  const root = getComputedStyle(document.documentElement);
  const clear = (colour) => !colour || colour === 'transparent' || /rgba?\([^)]*,\s*0\)$/.test(colour);
  const background = !clear(page.backgroundColor) ? page.backgroundColor : !clear(root.backgroundColor) ? root.backgroundColor : '#141110';

  const overlay = document.createElement('div');
  overlay.className = 'app-intro';
  overlay.setAttribute('role', 'presentation');
  overlay.style.setProperty('--intro-bg', background);
  overlay.style.setProperty('--intro-ink', page.color || '#f3e7d6');
  overlay.style.setProperty('--intro-accent', accent);
  overlay.style.setProperty('--intro-display', display || page.fontFamily || 'inherit');
  overlay.style.setProperty('--intro-logo', `url("${String(logo).replace(/["\\\n]/g, '')}")`);

  const back = document.createElement('div');
  back.className = 'app-intro__back';

  const stage = document.createElement('div');
  stage.className = 'app-intro__stage';

  const mark = document.createElement('div');
  mark.className = 'app-intro__logo';
  const image = document.createElement('img');
  image.src = logo;
  image.alt = '';
  image.draggable = false;
  mark.append(image);
  mark.insertAdjacentHTML(
    'beforeend',
    '<svg class="app-intro__ring" viewBox="0 0 36 36" aria-hidden="true"><rect x="2" y="2" width="32" height="32" rx="8.2" pathLength="100"/></svg>'
  );

  const title = document.createElement('h1');
  title.className = 'app-intro__name';
  const parts = Array.isArray(name) ? name : [name, ''];
  title.setAttribute('aria-label', parts.join(''));
  let n = 0;
  parts.forEach((part, index) => {
    for (const letter of part) {
      const span = document.createElement('span');
      span.textContent = letter === ' ' ? ' ' : letter;
      span.style.setProperty('--n', String(n));
      span.setAttribute('aria-hidden', 'true');
      if (index === 1) span.className = 'is-accent';
      title.append(span);
      n += 1;
    }
  });

  const rule = document.createElement('div');
  rule.className = 'app-intro__rule';
  const line = document.createElement('p');
  line.className = 'app-intro__slogan';
  line.textContent = slogan;

  stage.append(mark, title, rule, line);
  overlay.append(back, stage);

  // Motes: fixed positions so every start looks composed, not random.
  [8, 19, 33, 47, 58, 71, 84, 93].forEach((x, i) => {
    const mote = document.createElement('i');
    mote.className = 'app-intro__mote';
    mote.style.setProperty('--x', `${x}%`);
    mote.style.setProperty('--s', `${2 + (i % 3)}px`);
    mote.style.setProperty('--d', `${2.2 + (i % 4) * 0.35}s`);
    mote.style.setProperty('--w', `${0.2 + (i % 5) * 0.18}s`);
    mote.style.setProperty('--drift', `${(i % 2 ? 1 : -1) * (12 + i * 3)}px`);
    back.append(mote);
  });

  document.body.append(overlay);

  return new Promise((resolve) => {
    let finished = false;
    let leaveTimer = 0;
    const remove = () => {
      if (finished) return;
      finished = true;
      clearTimeout(leaveTimer);
      overlay.remove();
      document.removeEventListener('keydown', leave, true);
      resolve();
    };
    let leaving = false;
    function leave() {
      if (leaving) return;
      leaving = true;
      // A timer, not an animation event: a hidden window pauses animations, and the
      // intro must never be left covering the app.
      const restore = handOver(handoff, { overlay, back, mark, title, fade: [rule, line] });
      if (restore) {
        setTimeout(() => {
          restore();
          remove();
        }, HANDOFF_MS + 40);
        return;
      }
      overlay.classList.add('is-leaving');
      setTimeout(remove, LEAVE_MS + 40);
    }
    overlay.addEventListener('pointerdown', leave);
    document.addEventListener('keydown', leave, true);
    leaveTimer = setTimeout(leave, TOTAL_MS);
  });
}
