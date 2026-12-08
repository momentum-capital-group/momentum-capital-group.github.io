/* The WhatsApp chat with Itai (client, 2026-11-24, wording approved the same day), on all six pages. A floating
   WhatsApp button opens a short chat: three taps and an optional name, then WhatsApp opens with a message that already
   tells Itai all of it. Everything is written in real time, as on a phone:
   - Itai "types": the header says so, three dots bounce, then his line writes itself letter by letter;
   - the visitor's tap types itself into the message box, is sent, and its ticks turn teal once "read";
   - at the end of the page (the consultation) a bubble rises by the button and Itai starts typing the first question.
   Reads its settings from its own script tag: data-lang (he/en), data-base (the path to the site root), data-wa. */
(() => {
  const me = document.currentScript, HE = me.dataset.lang === 'he', BASE = me.dataset.base || '', WA = me.dataset.wa || '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = HE ? {
    name: 'איתי חזן', online: 'מחובר עכשיו', typing: 'מקליד…', box: 'הודעה', close: 'סגירת הצ׳אט', open: 'שיחה בוואטסאפ עם איתי',
    steps: [
      { key: 'goal', q: 'היי! מה מעניין אתכם?', opts: ['נדל״ן בקפריסין', 'נדל״ן מסחרי בישראל', 'הצטרפות לקבוצת רוכשים', 'עוד לא החלטתי'] },
      { key: 'budget', q: 'מה ההון העצמי להשקעה?', opts: ['עד 500 אלף ₪', '500 אלף עד 1 מיליון ₪', '1 עד 2 מיליון ₪', '2 עד 5 מיליון ₪', 'מעל 5 מיליון ₪'] },
      { key: 'when', q: 'מתי תרצו להתחיל?', opts: ['כמה שיותר מהר', 'תוך 1-3 חודשים', 'תוך 3-6 חודשים', 'בהמשך'] }
    ],
    askName: 'איך קוראים לכם? (לא חובה)', namePh: 'שם פרטי', send: 'שליחה', skip: 'דילוג', go: 'פתיחת וואטסאפ', again: 'להתחיל מחדש',
    message: a => `היי איתי${a.name ? `, שמי ${a.name}` : ''}.\nמעניין אותי: ${a.goal}\nהון עצמי: ${a.budget}\nמתי: ${a.when}`
  } : {
    name: 'Itai Hazan', online: 'online', typing: 'typing…', box: 'Message', close: 'Close the chat', open: 'Chat with Itai on WhatsApp',
    steps: [
      { key: 'goal', q: 'Hi! What are you interested in?', opts: ['Property in Cyprus', 'Commercial real estate in Israel', 'Joining a buyers’ group', 'Not sure yet'] },
      { key: 'budget', q: 'How much equity do you have to invest?', opts: ['Up to ₪500,000', '₪500,000 to ₪1 million', '₪1 to 2 million', '₪2 to 5 million', 'Over ₪5 million'] },
      { key: 'when', q: 'When would you like to start?', opts: ['As soon as possible', 'Within 1–3 months', 'Within 3–6 months', 'Later on'] }
    ],
    askName: 'What’s your name? (optional)', namePh: 'First name', send: 'Send', skip: 'Skip', go: 'Open WhatsApp', again: 'Start over',
    message: a => `Hi Itai${a.name ? `, my name is ${a.name}` : ''}.\nI’m interested in: ${a.goal}\nEquity: ${a.budget}\nTiming: ${a.when}`
  };
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z"/></svg>';
  const TICKS = '<svg class="tk" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6.5l3 3L10 2.5M7 9.5l1 1L15 2.5"/></svg>';
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const now = () => new Date().toTimeString().slice(0, 5);

  /* the markup */
  const float = document.createElement('button');
  float.type = 'button'; float.className = 'wa-float'; float.setAttribute('aria-label', T.open); float.innerHTML = ICON;
  const peek = document.createElement('button');
  peek.type = 'button'; peek.className = 'wa-peek'; peek.setAttribute('aria-hidden', 'true'); peek.tabIndex = -1;
  peek.innerHTML = `<img src="${BASE}assets/itai-portrait.jpg" alt=""><span class="pk"><b>${T.name}</b><span class="pk-t"></span></span>`;
  const dlg = document.createElement('dialog');
  dlg.className = 'wachat'; dlg.setAttribute('aria-label', T.open);
  dlg.innerHTML = `<div class="wc-head"><span class="ava"><img src="${BASE}assets/itai-portrait.jpg" alt=""><i class="dot" aria-hidden="true"></i></span>
    <span class="who"><b>${T.name}</b><small class="st">${T.online}</small></span>
    <button class="wc-x" type="button" aria-label="${T.close}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <span class="wc-prog" aria-hidden="true"><i></i></span></div>
    <div class="wc-body" aria-live="polite"></div>
    <div class="wc-foot"></div>
    <div class="wc-bar"><span class="wc-box" aria-hidden="true"><span class="wc-tx"></span><span class="wc-ph">${T.box}</span></span><span class="wc-mic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3.4 20.4l17.4-7.5a1 1 0 0 0 0-1.8L3.4 3.6a1 1 0 0 0-1.4 1.2L4.3 12l-2.3 7.2a1 1 0 0 0 1.4 1.2z"/></svg></span></div>`;
  document.body.append(peek, float, dlg);
  const body = dlg.querySelector('.wc-body'), foot = dlg.querySelector('.wc-foot'), bar = dlg.querySelector('.wc-prog i');
  const st = dlg.querySelector('.st'), tx = dlg.querySelector('.wc-tx'), boxEl = dlg.querySelector('.wc-box'), sendEl = dlg.querySelector('.wc-mic');

  let answers = {}, timers = [], run = 0;
  const wait = ms => new Promise(r => timers.push(setTimeout(r, ms)));
  const down = () => body.scrollTo({ top: body.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  const bubble = (html, cls = '') => { const m = document.createElement('div'); m.className = 'wm ' + cls; m.innerHTML = html; body.appendChild(m); down(); return m; };
  /* letters appear one by one into an element (with a caret while it writes) */
  const typeInto = async (el, text, speed, id) => {
    if (reduce) { el.textContent = text; return; }
    el.classList.add('caret');
    for (let i = 1; i <= text.length; i++) { if (id !== run) return; el.textContent = text.slice(0, i); if (i % 3 === 0) down(); await wait(speed + (text[i - 1] === ' ' ? speed : 0)); }
    el.classList.remove('caret');
  };
  /* Itai: "typing…", the dots, then the line writes itself */
  const say = async (text, id) => {
    st.textContent = T.typing; st.classList.add('on');
    const m = bubble('<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span>', 'him');
    await wait(reduce ? 0 : 650 + Math.min(text.length * 14, 900));
    if (id !== run) return;
    m.innerHTML = '<span class="tw"></span><time>' + now() + '</time>';
    await typeInto(m.querySelector('.tw'), text, 22, id);
    st.textContent = T.online; st.classList.remove('on');
  };
  /* the visitor: the answer types itself into the box, then it's sent, then read */
  const reply = async (text, id) => {
    boxEl.classList.add('busy'); sendEl.classList.add('ready');
    await typeInto(tx, text, 26, id);
    if (id !== run) return;
    await wait(reduce ? 0 : 180);
    sendEl.classList.add('press'); tx.textContent = ''; boxEl.classList.remove('busy'); sendEl.classList.remove('ready');
    setTimeout(() => sendEl.classList.remove('press'), 260);
    const m = bubble(esc(text) + '<time>' + now() + TICKS + '</time>', 'me');
    await wait(reduce ? 0 : 650); m.classList.add('read');
  };
  const progress = n => { bar.style.width = (n / (T.steps.length + 1) * 100) + '%'; };

  const ask = async (i, id) => {
    foot.innerHTML = ''; progress(i);
    if (i === T.steps.length) return askName(id);
    const s = T.steps[i];
    await say(s.q, id);
    if (id !== run) return;
    s.opts.forEach((o, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'wc-opt'; b.textContent = o; b.style.animationDelay = k * 0.05 + 's';
      b.addEventListener('click', async () => { answers[s.key] = o; foot.innerHTML = ''; await reply(o, id); if (id === run) ask(i + 1, id); });
      foot.appendChild(b);
    });
  };
  const askName = async id => {
    await say(T.askName, id);
    if (id !== run) return;
    foot.innerHTML = `<form class="wc-name"><input name="n" autocomplete="given-name" placeholder="${T.namePh}" aria-label="${T.namePh}" maxlength="40"><button class="wc-send" type="submit">${T.send}</button></form><button class="wc-skip" type="button">${T.skip}</button>`;
    const f = foot.querySelector('form'), inp = f.n;
    if (matchMedia('(hover:hover)').matches) inp.focus();
    const done = async name => { answers.name = name.trim(); foot.innerHTML = ''; if (answers.name) await reply(answers.name, id); if (id === run) finish(id); };
    f.addEventListener('submit', e => { e.preventDefault(); done(inp.value); });
    foot.querySelector('.wc-skip').addEventListener('click', () => done(''));
  };
  /* the end: the message Itai will get writes itself out as a WhatsApp preview, then the button */
  const finish = async id => {
    progress(T.steps.length + 1);
    const text = T.message(answers);
    const card = bubble(`<span class="wa-mark">${ICON}</span><span class="tw"></span>`, 'wa');
    await wait(reduce ? 0 : 300);
    await typeInto(card.querySelector('.tw'), text, 16, id);
    if (id !== run) return;
    foot.innerHTML = `<button class="wc-go" type="button">${ICON}${T.go}</button><button class="wc-again" type="button">${T.again}</button>`;
    foot.querySelector('.wc-go').addEventListener('click', () => window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'));
    foot.querySelector('.wc-again').addEventListener('click', start);
  };
  const start = () => {
    const id = ++run; timers.forEach(clearTimeout); timers = []; answers = {};
    body.innerHTML = ''; foot.innerHTML = ''; tx.textContent = ''; st.textContent = T.online; st.classList.remove('on');
    ask(0, id);
  };

  const openChat = () => {
    peek.classList.remove('show'); peekDone = true;
    if (!dlg.open) { dlg.showModal(); document.documentElement.classList.add('wa-open'); start(); }
  };
  const closeChat = () => { run++; timers.forEach(clearTimeout); dlg.close(); };
  dlg.addEventListener('close', () => document.documentElement.classList.remove('wa-open'));
  dlg.querySelector('.wc-x').addEventListener('click', closeChat);
  dlg.addEventListener('click', e => { if (e.target === dlg) closeChat(); });
  float.addEventListener('click', openChat);
  peek.addEventListener('click', openChat);
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-wachat]'); if (a) { e.preventDefault(); openChat(); } });

  /* the button shows once the visitor is past the first screen and no opening film is playing */
  let atEnd = false;
  const showFloat = () => float.classList.toggle('show', !atEnd && scrollY > innerHeight * 0.6 && !document.documentElement.classList.contains('opener-on'));
  addEventListener('scroll', showFloat, { passive: true }); showFloat();

  /* the live card in the consultation (home pages): when it comes into view, the header says "typing…", three dots
     bounce, then Itai's message writes itself letter by letter, gets a time, and the reply button wakes up. It plays
     the peek's part, so the peek stays away on pages that have it. */
  const live = document.querySelector('.wa-live');
  /* home pages: the consultation has its own WhatsApp card, so the button steps aside there and never sits on the form */
  if (live && 'IntersectionObserver' in window) {
    const seen = new Set();
    const eo = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)); atEnd = seen.size > 0; showFloat(); }, { rootMargin: '0px 0px -12% 0px' });
    [document.getElementById('consult'), document.querySelector('footer')].filter(Boolean).forEach(el => eo.observe(el));
  }
  if (live) {
    live.querySelectorAll('.wl-ico').forEach(e => { e.innerHTML = ICON; });
    const card = live.querySelector('.wl-card'), st = live.querySelector('.wl-who small'), msg = live.querySelector('.wl-msg'), text = msg.dataset.text;
    const play = async () => {
      card.classList.add('wl-typing'); st.textContent = st.dataset.typing; st.classList.add('on');
      await new Promise(r => setTimeout(r, reduce ? 0 : 1700));
      card.classList.remove('wl-typing'); card.classList.add('wl-said');
      if (reduce) msg.textContent = text;
      else for (let i = 1; i <= text.length; i++) { msg.textContent = text.slice(0, i); await new Promise(r => setTimeout(r, 34)); }
      st.textContent = st.dataset.on; st.classList.remove('on');
      live.querySelector('.wl-bub time').textContent = now();
      card.classList.add('wl-done');
    };
    if ('IntersectionObserver' in window) {
      const lio = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { lio.disconnect(); setTimeout(play, reduce ? 0 : 500); } }, { threshold: 0.6 });
      lio.observe(card);
    } else play();
  }

  /* the end of the page: once per visit, Itai starts typing the first question in a bubble by the button */
  let peekDone = !!live;
  try { peekDone = peekDone || sessionStorage.getItem('mm-wa-peek') === '1'; } catch (e) {}
  const end = document.getElementById('consult') || document.querySelector('footer');
  if (end && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(async es => {
      if (peekDone || !es.some(x => x.isIntersecting) || dlg.open) return;
      peekDone = true; io.disconnect();
      try { sessionStorage.setItem('mm-wa-peek', '1'); } catch (e) {}
      float.classList.add('show');
      const t = peek.querySelector('.pk-t');
      t.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
      peek.classList.add('show');
      await new Promise(r => setTimeout(r, reduce ? 0 : 1400));
      t.textContent = '';
      const id = run, text = T.steps[0].q;
      if (reduce) t.textContent = text;
      else for (let i = 1; i <= text.length; i++) { if (!peek.classList.contains('show') || id !== run) break; t.textContent = text.slice(0, i); await new Promise(r => setTimeout(r, 45)); }
      setTimeout(() => peek.classList.remove('show'), 9000);
    }, { threshold: 0.25 });
    io.observe(end);
  }
})();
