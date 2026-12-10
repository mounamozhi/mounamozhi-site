// All page behaviour, through one delegated listener so it survives page swaps.
const root = document.documentElement;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const lang = () => (root.dataset.lang || 'ta') as 'ta' | 'hi' | 'en' | 'rom';
const HTML_LANG = { ta: 'ta', hi: 'hi', en: 'en', rom: 'ta-Latn' } as const;
const store = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };

function setLang(l: keyof typeof HTML_LANG) {
  root.dataset.lang = l;
  root.lang = HTML_LANG[l];
  store('mm-lang', l);
  stopListen();
}

/* ---------- மௌனம் mode: bars hide, lines arrive one breath at a time ---------- */
let mounamTimer: number | undefined;
let mounamSince = 0;
function mounamOn() {
  const box = document.querySelector<HTMLElement>(`#poem .l-${lang()}`);
  if (!box) return;
  stopListen();
  root.classList.add('mounam');
  mounamSince = Date.now();
  window.scrollTo({ top: 0 });
  const lines = [...box.querySelectorAll<HTMLElement>('.ln')];
  lines.forEach((l) => l.classList.remove('shown'));
  if (reduce()) { lines.forEach((l) => l.classList.add('shown')); return; }
  let i = 0;
  const step = () => { if (i < lines.length) { lines[i++].classList.add('shown'); mounamTimer = window.setTimeout(step, 1500); } };
  step();
}
function mounamOff() {
  clearTimeout(mounamTimer);
  root.classList.remove('mounam');
  document.querySelectorAll('.ln.shown').forEach((l) => l.classList.remove('shown'));
}

/* ---------- Listen bar: reviewed audio only, lines light up as they are read ---------- */
const poemAudio = new Audio();
let listenEl: HTMLElement | null = null;
function stopListen() {
  poemAudio.pause();
  if (!listenEl) return;
  listenEl.classList.remove('playing');
  document.querySelector('#poem')?.classList.remove('speaking');
  document.querySelectorAll('#poem .ln.now').forEach((l) => l.classList.remove('now'));
  listenEl = null;
}
function toggleListen(bar: HTMLElement) {
  if (listenEl === bar) { stopListen(); return; }
  const tracks = JSON.parse(bar.dataset.listen || '{}');
  const l = lang();
  const t = tracks[l === 'rom' ? 'ta' : l];
  if (!t) return;
  stopListen();
  listenEl = bar;
  bar.classList.add('playing');
  bar.querySelector<HTMLElement>('.voice-tag')!.hidden = t.voice !== 'ai';
  const poem = document.getElementById(bar.dataset.target || 'poem');
  const lines = [...(poem?.querySelectorAll<HTMLElement>(`.l-${l} .ln`) ?? [])];
  poem?.classList.add('speaking');
  poemAudio.src = t.src;
  poemAudio.ontimeupdate = () => {
    const s = poemAudio.currentTime;
    const idx = (t.timings || []).reduce((acc: number, start: number, i: number) => (s >= start ? i : acc), -1);
    lines.forEach((ln, i) => ln.classList.toggle('now', i === idx));
    const fill = bar.querySelector<HTMLElement>('.fillbar');
    if (fill && poemAudio.duration) fill.style.width = `${(s / poemAudio.duration) * 100}%`;
  };
  poemAudio.onended = stopListen;
  poemAudio.play().catch(stopListen);
}

/* ---------- Reply: no login to type; name asked after; held for review ---------- */
document.addEventListener('input', (e) => {
  const t = e.target as HTMLElement;
  const form = t.closest<HTMLFormElement>('form[data-reply]');
  if (form && t.tagName === 'TEXTAREA') form.querySelector<HTMLElement>('.more')!.hidden = false;
  if (t.matches('[data-action=split]')) {
    const v = Number((t as HTMLInputElement).value);
    const split = t.closest('.section, .wrap')?.querySelector<HTMLElement>('[data-split]');
    const o = Math.min(1, Math.max(0, (v - 30) / 40));
    split?.style.setProperty('--then', String(o));
    split?.classList.toggle('show-then', o > .5);
  }
});
document.addEventListener('submit', async (e) => {
  const form = (e.target as HTMLElement).closest<HTMLFormElement>('form[data-reply]');
  if (!form) return;
  e.preventDefault();
  const fd = new FormData(form);
  const text = String(fd.get('text') || '').trim();
  if (!text) return;
  const status = form.querySelector<HTMLElement>('.status')!;
  const btn = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const body = { question: form.dataset.question, text, handle: String(fd.get('handle') || '').trim(), lang: lang() };
  btn.disabled = true;
  try {
    if (form.dataset.endpoint) {
      const r = await fetch(form.dataset.endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error(String(r.status));
    } else {
      status.textContent = 'Preview: not sent anywhere yet.';
    }
    form.querySelectorAll('label, .more, .meta:not(.status), .row button').forEach((el) => ((el as HTMLElement).hidden = true));
    form.querySelector<HTMLElement>('.done')!.hidden = false;
  } catch {
    status.textContent = 'Could not send. Try again in a bit?';
    btn.disabled = false;
  }
});

/* ---------- Share card: one poem on its land's colour, glyph as watermark ---------- */
async function makeCard(targetId: string) {
  const dlg = document.getElementById('card-dialog') as HTMLDialogElement | null;
  const c = document.getElementById('card-canvas') as HTMLCanvasElement | null;
  const box = document.querySelector<HTMLElement>(`#${targetId} .l-${lang()}`);
  if (!dlg || !c || !box) return;
  const page = document.querySelector<HTMLElement>('[data-poem-page]');
  const ground = page?.dataset.cardGround || '#0F0E0C';
  const accent = page?.dataset.cardAccent || '#B9AEE0';
  const lines = [...box.querySelectorAll('.ln')].map((l) => l.textContent || '');
  const script = box.classList.contains('f-hi') ? 'Noto Serif Devanagari' : box.classList.contains('f-ta') ? 'Noto Serif Tamil' : 'Anek Latin';
  try { await document.fonts.load(`54px "${script}"`, lines.join('')); } catch {}
  const x = c.getContext('2d')!;
  x.fillStyle = ground; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = accent; x.globalAlpha = .18;
  [[540, 300], [400, 540], [680, 540]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 70, 0, Math.PI * 2); x.fill(); });
  x.globalAlpha = 1; x.fillStyle = '#EDE6D8'; x.font = `54px "${script}", serif`; x.textBaseline = 'top';
  const wrapped: string[] = [];
  lines.forEach((ln) => {
    let cur = '';
    ln.split(' ').forEach((w) => { const t = cur ? `${cur} ${w}` : w; if (x.measureText(t).width > 900 && cur) { wrapped.push(cur); cur = w; } else cur = t; });
    wrapped.push(cur);
  });
  const lh = 92, top = Math.max(260, (1350 - wrapped.length * lh) / 2);
  wrapped.forEach((ln, i) => x.fillText(ln, 90, top + i * lh));
  x.fillStyle = accent; x.font = '32px "Anek Latin", sans-serif';
  x.fillText('mounamozhi.in', 90, 1230);
  try { (document.getElementById('card-save') as HTMLAnchorElement).href = c.toDataURL('image/png'); } catch {}
  dlg.showModal();
}

/* ---------- Mini player: survives page changes ---------- */
let songTimer: number | undefined;
function playSong(data: { title: string; src: string; lyrics: string[]; timings: number[]; bg: string }) {
  const mini = document.getElementById('mini');
  if (!mini) return;
  const audio = mini.querySelector('audio')!;
  const lyric = mini.querySelector<HTMLElement>('.mini-lyric')!;
  mini.hidden = false;
  mini.style.setProperty('--mini-bg', data.bg);
  mini.querySelector<HTMLElement>('.mini-title')!.textContent = data.title;
  mini.classList.add('playing');
  clearInterval(songTimer);
  audio.pause();
  if (data.src) {
    audio.src = data.src;
    audio.ontimeupdate = () => {
      const s = audio.currentTime;
      const i = data.timings.reduce((a, st, k) => (s >= st ? k : a), 0);
      lyric.textContent = `♪ ${data.lyrics[i] ?? ''}`;
    };
    audio.play().catch(() => mini.classList.remove('playing'));
  } else {
    // Sample track with no file yet: walk through the lyrics so the layout can be judged.
    let i = 0;
    lyric.textContent = `♪ ${data.lyrics[0]}`;
    songTimer = window.setInterval(() => { i = (i + 1) % data.lyrics.length; lyric.textContent = `♪ ${data.lyrics[i]}`; }, 2600);
  }
  (mini as any)._song = data;
}
function toggleMini() {
  const mini = document.getElementById('mini');
  if (!mini) return;
  const audio = mini.querySelector('audio')!;
  if (mini.classList.contains('playing')) { mini.classList.remove('playing'); audio.pause(); clearInterval(songTimer); }
  else if ((mini as any)._song) playSong((mini as any)._song);
}

/* ---------- One click handler for everything ---------- */
document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-action]');
  if (root.classList.contains('mounam') && Date.now() - mounamSince > 600 && (!el || el.dataset.action !== 'mounam-on')) { mounamOff(); return; }
  const drawer = document.getElementById('drawer');
  if (!(e.target as HTMLElement).closest('.langs')) document.querySelector('.langs.open')?.classList.remove('open');
  if (drawer && !drawer.hidden && !(e.target as HTMLElement).closest('#drawer, .menu-btn')) drawer.hidden = true;
  if (!el) return;
  const a = el.dataset.action;
  if (a === 'lang') {
    const group = el.closest('.langs')!;
    // On phones the picker shows only the current language; first tap opens it.
    if (matchMedia('(max-width: 520px)').matches && !group.classList.contains('open')) { group.classList.add('open'); return; }
    group.classList.remove('open');
    setLang(el.dataset.l as any);
  }
  else if (a === 'menu' && drawer) { drawer.hidden = !drawer.hidden; el.setAttribute('aria-expanded', String(!drawer.hidden)); }
  else if (a === 'mode') { const m = root.dataset.mode === 'morning' ? 'night' : 'morning'; root.dataset.mode = m; store('mm-mode', m); }
  else if (a === 'mounam-on') mounamOn();
  else if (a === 'mounam-off') mounamOff();
  else if (a === 'listen') toggleListen(el.closest('[data-listen]')!);
  else if (a === 'card') makeCard(el.dataset.target || 'poem');
  else if (a === 'card-close') (document.getElementById('card-dialog') as HTMLDialogElement).close();
  else if (a === 'finish') {
    const box = el.closest<HTMLElement>('[data-finish]')!;
    box.querySelectorAll<HTMLElement>('[data-action=finish]').forEach((b) => (b.style.borderColor = ''));
    el.style.borderColor = el.dataset.i === box.dataset.answer ? '#9DB86A' : '#C9584C';
    box.querySelector<HTMLElement>('.finish-out')!.hidden = false;
  }
  else if (a === 'tempo') {
    const t = el.dataset.tempo;
    document.querySelectorAll<HTMLElement>('[data-action=tempo]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
    document.querySelectorAll<HTMLElement>('.track-row').forEach((r) => (r.hidden = t !== 'all' && r.dataset.tempo !== t));
  }
  else if (a === 'play') {
    document.querySelectorAll('.track-row.cur').forEach((r) => r.classList.remove('cur'));
    el.classList.add('cur');
    playSong(JSON.parse(el.dataset.song || '{}'));
  }
  else if (a === 'mini-toggle') toggleMini();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('mounam')) mounamOff(); });
document.addEventListener('astro:before-swap', () => { stopListen(); mounamOff(); });
