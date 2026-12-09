// Study engine: everything runs on the phone. Progress is saved on the device only.
(function () {
  const C = window.COURSE;
  const KEY = "jt-progress-v1";
  let P = null;

  // ---------- storage (Capacitor Preferences when available, localStorage otherwise) ----------
  const Prefs = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences) || null;
  async function loadRaw() {
    try { const p = Prefs(); if (p) { const r = await p.get({ key: KEY }); if (r && r.value) return r.value; } } catch (e) {}
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      const s = JSON.stringify(P);
      try { localStorage.setItem(KEY, s); } catch (e) {}
      try { const p = Prefs(); if (p) await p.set({ key: KEY, value: s }); } catch (e) {}
    }, 150);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden && P) { clearTimeout(saveTimer); const s = JSON.stringify(P); try { localStorage.setItem(KEY, s); } catch (e) {} try { const p = Prefs(); if (p) p.set({ key: KEY, value: s }); } catch (e) {} } });

  // ---------- dates ----------
  const pad2 = n => String(n).padStart(2, "0");
  const iso = d => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  const today = () => iso(new Date());
  const addDays = (s, n) => { const [y, m, d] = s.split("-").map(Number); return iso(new Date(y, m - 1, d + n)); };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function fresh() {
    return { created: today(), stage_override: null, max_stage: 1, kana: {}, kana_intro: [], lessons_done: [], srs: {},
             new_today: { date: today(), n: 0 }, days: {}, diary: [], listen_log: [], kanji_on: false,
             settings: { new_cards_per_day: 10, speech_rate: 0.85, ai_key: "", ai_model: "claude-sonnet-5-5", ai_consent: false }, chat: [] };
  }
  function dayRec(d) {
    d = d || today();
    const r = P.days[d] = P.days[d] || {};
    for (const k of ["kana", "write", "reviews", "listen_min", "immerse_min", "speak"]) r[k] = r[k] || 0;
    for (const k of ["lesson", "diary"]) r[k] = !!r[k];
    return r;
  }
  function active(r) { return r && (r.kana || r.reviews || r.lesson || r.listen_min || r.diary || r.immerse_min || r.speak || r.write); }
  function streak() {
    let n = 0, d = today();
    if (!active(P.days[d])) d = addDays(d, -1);
    while (active(P.days[d])) { n++; d = addDays(d, -1); }
    return n;
  }

  // ---------- kana ----------
  const INTERVALS = [0, 0, 1, 3, 7, 14, 30];
  const lvl = ch => (P.kana[ch] || {}).lvl || 0;
  const groupLearned = g => P.kana_intro.includes(g.id) && g.chars.every(c => lvl(c) >= 2);
  function unlockedGroups() {
    const out = [];
    for (let i = 0; i < C.KANA_GROUPS.length; i++) {
      const g = C.KANA_GROUPS[i];
      if (i === 0 || groupLearned(C.KANA_GROUPS[i - 1]) || P.kana_intro.includes(g.id)) out.push(g.id); else break;
    }
    return out;
  }
  const nextGroup = () => unlockedGroups().find(id => !P.kana_intro.includes(id)) || null;
  const kanaDone = () => C.KANA_GROUPS.every(groupLearned);
  function stage() {
    if (P.stage_override) return P.stage_override;
    let st = !kanaDone() ? 1 : (P.lessons_done.length >= 6 ? 3 : 2);
    st = Math.max(st, P.max_stage || 1);   // missing one kana later never sends you back
    P.max_stage = st;
    return st;
  }
  const introduced = () => C.KANA_GROUPS.filter(g => P.kana_intro.includes(g.id)).flatMap(g => g.chars);
  function kanaAnswer(ch, ok) {
    const st = P.kana[ch] = P.kana[ch] || { lvl: 0, due: today() };
    let l = st.lvl;
    if (ok) { if (l < 2 || st.due <= today()) l = Math.min(l + 1, INTERVALS.length - 1); }
    else l = l > 0 ? 1 : 0;
    st.lvl = l; st.due = addDays(today(), INTERVALS[l]);
    dayRec().kana++;
  }
  function distractors(ch, pool, n = 3) {
    pool = pool.filter(c => c !== ch && c.length === ch.length);
    let looks = [];
    for (const s of C.LOOKALIKES) if (s.includes(ch)) looks.push(...[...s].filter(c => c !== ch && C.KANA[c]));
    let picks = shuffle(pool.length >= 4 ? looks.filter(c => pool.includes(c)) : looks).slice(0, 2);
    picks.push(...shuffle(pool.filter(c => !picks.includes(c))).slice(0, n - picks.length));
    if (picks.length < n) {
      const script = C.KANA[ch].script;
      const extra = shuffle(Object.keys(C.KANA).filter(c => C.KANA[c].script === script && c !== ch && !picks.includes(c) && c.length === ch.length));
      picks.push(...extra.slice(0, n - picks.length));
    }
    return picks.slice(0, n);
  }
  const plainMeaning = m => m.split(" (")[0];
  function makeQuestion(ch, kinds) {
    const info = C.KANA[ch];
    let intro = introduced(); if (!intro.length) intro = C.KANA_GROUPS[0].chars;
    const pool = intro.filter(c => C.KANA[c].script === info.script);
    kinds = [...kinds];
    if (info.word.includes("(") || "ヲー".includes(ch)) kinds = kinds.filter(k => k !== "word");
    const other = C.H2K[ch] || C.K2H[ch];
    if (!(other && intro.includes(other))) kinds = kinds.filter(k => k !== "match");
    if (!kinds.length) kinds = ["listen"];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    if (kind === "listen") return { kind, char: ch, say: ch, prompt: "Listen, then pick the kana you heard.", options: shuffle([...distractors(ch, pool), ch]), answer: ch };
    if (kind === "match") {
      const others = distractors(ch, pool).map(c => C.H2K[c] || C.K2H[c]).filter(Boolean).slice(0, 3);
      return { kind, char: ch, show: ch, say: ch, prompt: "Pick the same sound in the other script.", options: shuffle([...others, other]), answer: other };
    }
    const cands = shuffle(Object.keys(C.KANA).filter(c => C.KANA[c].script === info.script && c !== ch && C.KANA[c].meaning !== info.meaning && !C.KANA[c].word.includes("(")));
    const opts = [...new Set(cands.map(c => plainMeaning(C.KANA[c].meaning)))].filter(m => m !== plainMeaning(info.meaning)).slice(0, 3);
    return { kind: "word", char: ch, show: info.word, say: info.word, emoji: info.emoji, prompt: "Read the word. What does it mean?",
             options: shuffle([...opts, plainMeaning(info.meaning)]), answer: plainMeaning(info.meaning) };
  }
  function kanaQuiz({ n = 12, kinds = ["listen", "word", "match"], group = null } = {}) {
    let chars;
    if (group) chars = (C.KANA_GROUPS.find(g => g.id === group) || { chars: [] }).chars;
    else {
      const intro = introduced();
      const due = intro.filter(c => ((P.kana[c] || {}).due || today()) <= today());
      const weak = intro.filter(c => lvl(c) < 2);
      chars = [...new Set([...weak, ...due])];
      if (chars.length < n) chars.push(...shuffle(intro.filter(c => !chars.includes(c))).slice(0, n - chars.length));
    }
    if (!chars.length) return [];
    let seq = [];
    while (seq.length < n) { seq.push(...shuffle([...chars])); if (chars.length >= n) break; }
    return seq.slice(0, n).map(c => makeQuestion(c, kinds));
  }

  // ---------- sentence SRS (SM-2 style) ----------
  function availableLessons() {
    const done = new Set(P.lessons_done);
    const nxt = C.LESSONS.find(l => !done.has(l.id));
    if (nxt) done.add(nxt.id);
    return done;
  }
  function srsQueue() {
    if (stage() === 1) return { locked: true, due: [], new: [], due_count: 0, new_left: 0 };
    const t = today();
    if (P.new_today.date !== t) P.new_today = { date: t, n: 0 };
    const due = Object.keys(P.srs).filter(id => P.srs[id].due <= t).sort((a, b) => P.srs[a].due.localeCompare(P.srs[b].due));
    const left = Math.max(0, (+P.settings.new_cards_per_day || 0) - P.new_today.n);
    const avail = availableLessons();
    const nw = C.SENTENCES.filter(s => avail.has(s.lesson) && !P.srs[s.id]).slice(0, left).map(s => s.id);
    return { locked: false, due, new: nw, due_count: due.length, new_left: nw.length };
  }
  function srsGrade(id, g) {
    const t = today();
    let s = P.srs[id];
    if (!s) {
      s = P.srs[id] = { interval: 0, ease: 2.5, reps: 0, lapses: 0, due: t };
      if (P.new_today.date !== t) P.new_today = { date: t, n: 0 };
      P.new_today.n++;
    }
    if (g === 0) { s.reps = 0; s.lapses++; s.interval = 0; s.ease = Math.max(1.3, s.ease - 0.2); }
    else {
      let iv;
      if (s.reps === 0) iv = { 1: 1, 2: 1, 3: 3 }[g];
      else if (s.reps === 1) iv = { 1: 2, 2: 3, 3: 6 }[g];
      else iv = s.interval * { 1: 1.2, 2: s.ease, 3: s.ease * 1.3 }[g];
      s.ease = Math.max(1.3, s.ease + { 1: -0.15, 2: 0, 3: 0.15 }[g]);
      s.interval = Math.max(1, Math.round(iv));
      s.reps++;
    }
    s.due = addDays(t, s.interval);
    dayRec().reviews++;
  }

  // ---------- daily plan ----------
  function plan() {
    const st = stage(), r = dayRec(), tasks = [];
    if (st === 1) {
      tasks.push({ id: "kana", title: "Kana: learn & review", tab: "kana", detail: "Learn the next row, then a review round (20+ answers).", done: r.kana >= 20 });
      tasks.push({ id: "write", title: "Write kana by hand", tab: "kana", detail: "5 characters from memory on the writing pad (or on paper).", done: r.write >= 5 });
      tasks.push({ id: "listen", title: "Listen for 10 minutes", tab: "listen", detail: "A beginner podcast like Nihongo con Teppei. Catching a few words is a win.", done: r.listen_min >= 10 });
    } else {
      const q = srsQueue();
      tasks.push({ id: "srs", title: "Sentence reviews", tab: "review", detail: q.due_count + " due · " + q.new_left + " new", done: r.reviews > 0 && q.due_count === 0 && q.new_left === 0 });
      const nxt = C.LESSONS.find(l => !P.lessons_done.includes(l.id));
      if (nxt) tasks.push({ id: "lesson", title: "Grammar: Lesson " + nxt.id, tab: "lessons", detail: nxt.title, done: r.lesson });
      const lm = st === 2 ? 15 : 10;
      tasks.push({ id: "listen", title: "Listen for " + lm + " minutes", tab: "listen", detail: "Beginner podcast or video, every day.", done: r.listen_min >= lm });
      if (st === 3) tasks.push({ id: "immerse", title: "Native content for 20 minutes", tab: "listen", detail: "A show or vlog with dual subtitles. Log it when you're done.", done: r.immerse_min >= 20 });
      tasks.push({ id: "diary", title: "Diary: write " + (st === 2 ? "one sentence" : "2–3 sentences") + " in Japanese", tab: "output", detail: "Then read it out loud.", done: r.diary });
      tasks.push({ id: "speak", title: "Say 3 sentences out loud", tab: "review", detail: "Play a review card, then repeat it after the audio. Tap “I said it”.", done: r.speak >= 3 });
      if (Object.values(P.kana).some(v => v.due <= today())) tasks.push({ id: "kana", title: "Kana top-up", tab: "kana", detail: "A few kana are due for review.", done: r.kana >= 10 });
    }
    return tasks;
  }
  function summary() {
    const st = stage();
    return { stage: st, stage_info: C.STAGES[String(st)], streak: streak(), plan: plan(),
             kana_known: Object.keys(C.KANA).filter(c => lvl(c) >= 2).length, kana_total: Object.keys(C.KANA).length,
             lessons_done: [...P.lessons_done].sort((a, b) => a - b), lessons_total: C.LESSONS.length,
             cards_learned: Object.keys(P.srs).length, cards_total: C.SENTENCES.length,
             kanji_on: !!P.kanji_on && st >= 3, kanji_unlocked: st >= 3, day: dayRec(), date: today(),
             stage_override: P.stage_override,
             settings: { ...P.settings, ai_key: P.settings.ai_key ? "••••" + P.settings.ai_key.slice(-4) : "" },
             ai_ready: !!(P.settings.ai_key && P.settings.ai_consent) };
  }

  // ---------- the same request/response shape the desktop app uses ----------
  const routes = {
    "GET /api/state": () => summary(),
    "GET /api/kana": () => {
      const unl = unlockedGroups();
      const groups = C.KANA_GROUPS.map(g => ({ ...g, unlocked: unl.includes(g.id), introduced: P.kana_intro.includes(g.id), learned: groupLearned(g),
        levels: Object.fromEntries(g.chars.map(c => [c, lvl(c)])) }));
      const due = introduced().filter(c => ((P.kana[c] || {}).due || today()) <= today()).length;
      return { groups, kana: C.KANA, next: nextGroup(), due, done: kanaDone() };
    },
    "GET /api/lessons": () => ({ lessons: C.LESSONS, done: P.lessons_done, stage: stage() }),
    "GET /api/srs": () => { const q = srsQueue(); return { ...q, cards: [...q.due, ...q.new].map(id => ({ ...C.SENTENCES.find(s => s.id === id), new: q.new.includes(id) })) }; },
    "GET /api/resources": () => ({ resources: C.RESOURCES, stage: stage(), log: P.listen_log.slice(-15).reverse() }),
    "GET /api/diary": () => ({ entries: P.diary.slice(-30).reverse() }),
    "POST /api/kana/intro": b => { if (!P.kana_intro.includes(b.group)) P.kana_intro.push(b.group); return { ok: true }; },
    "POST /api/kana/quiz": b => ({ questions: kanaQuiz(b) }),
    "POST /api/kana/answer": b => { kanaAnswer(b.char, !!b.correct); return { lvl: lvl(b.char), learned_next: nextGroup() }; },
    "POST /api/kana/write": b => { dayRec().write++; if ("correct" in b) kanaAnswer(b.char, !!b.correct); return { ok: true }; },
    "POST /api/kana/skip": () => { for (const g of C.KANA_GROUPS) { if (!P.kana_intro.includes(g.id)) P.kana_intro.push(g.id); for (const c of g.chars) P.kana[c] = { lvl: 3, due: addDays(today(), 3) }; } return { ok: true }; },
    "POST /api/srs/grade": b => { srsGrade(b.id, +b.grade); return { ok: true }; },
    "POST /api/speak": () => { dayRec().speak++; return { ok: true }; },
    "POST /api/lessons/done": b => {
      const id = +b.id;
      if (b.undo) P.lessons_done = P.lessons_done.filter(x => x !== id);
      else if (!P.lessons_done.includes(id)) { P.lessons_done.push(id); dayRec().lesson = true; }
      return { ok: true };
    },
    "POST /api/listen": b => {
      const r = dayRec(), m = Math.max(0, parseInt(b.minutes, 10) || 0);
      if (b.native) r.immerse_min += m; else r.listen_min += m;
      P.listen_log.push({ date: today(), min: m, what: b.what || "", native: !!b.native });
      return { ok: true };
    },
    "POST /api/diary": b => {
      const text = (b.text || "").trim();
      if (!text) return { error: "Write something first." };
      P.diary.push({ date: today(), text, feedback: b.feedback || null });
      dayRec().diary = true;
      return { ok: true };
    },
    "POST /api/settings": b => {
      if (b.new_cards_per_day !== undefined && b.new_cards_per_day !== "") P.settings.new_cards_per_day = Math.max(0, Math.min(50, parseInt(b.new_cards_per_day, 10) || 0));
      if (b.speech_rate !== undefined && b.speech_rate !== "") P.settings.speech_rate = parseFloat(b.speech_rate) || 0.85;
      if ("kanji_on" in b) P.kanji_on = !!b.kanji_on;
      if (typeof b.ai_key === "string") P.settings.ai_key = b.ai_key.trim();
      if (typeof b.ai_model === "string" && b.ai_model.trim()) P.settings.ai_model = b.ai_model.trim();
      if ("ai_consent" in b) P.settings.ai_consent = !!b.ai_consent;
      if ("stage_override" in b) { P.stage_override = b.stage_override || null; if (P.stage_override) P.max_stage = P.stage_override; }
      return { ok: true };
    },
    "GET /api/chat": () => ({ chat: P.chat.slice(-40) }),
    "POST /api/chat": b => {
      if (b.reset) P.chat = [];
      if (b.add) { P.chat.push(...b.add); P.chat = P.chat.slice(-40); if (b.add.some(m => m.role === "user" && /[ぁ-んァ-ン]/.test(m.content))) dayRec().speak++; }
      return { chat: P.chat };
    },
    "GET /api/context": () => {
      const st = stage(), nxt = C.LESSONS.find(l => !P.lessons_done.includes(l.id));
      const hira = C.KANA_GROUPS.filter(g => g.script === "hiragana").every(groupLearned), kata = C.KANA_GROUPS.filter(g => g.script === "katakana").every(groupLearned);
      return { text: "Learner status: Step " + st + " (" + C.STAGES[String(st)].name + "). Hiragana " + (hira ? "done" : "in progress") + ", katakana " + (kata ? "done" : "in progress") +
        ". Grammar lessons completed: " + ([...P.lessons_done].sort((a, b) => a - b).join(", ") || "none") + ". Next lesson: " + (nxt ? nxt.id + " – " + nxt.title : "all done") +
        ". Kanji allowed: " + (st >= 3 ? "yes, with readings in parentheses" : "no — kana only") + "." };
    },
    "POST /api/reset": () => { P = fresh(); return { ok: true }; },
  };

  window.Engine = {
    async init() {
      const raw = await loadRaw();
      try { P = raw ? JSON.parse(raw) : fresh(); } catch (e) { P = fresh(); }
      const f = fresh();
      for (const k in f) if (P[k] === undefined) P[k] = f[k];
      for (const k in f.settings) if (P.settings[k] === undefined) P.settings[k] = f.settings[k];
      save();
    },
    api(path, body) {
      const fn = routes[(body === undefined ? "GET " : "POST ") + path];
      if (!fn) return Promise.resolve({ error: "unknown " + path });
      const out = fn(body || {});
      if (body !== undefined || path === "/api/state") save();
      return Promise.resolve(JSON.parse(JSON.stringify(out)));
    },
    exportData: () => JSON.stringify({ ...P, settings: { ...P.settings, ai_key: "" } }),
    aiConfig: () => ({ key: P.settings.ai_key, model: P.settings.ai_model || "claude-sonnet-5-5", ok: !!(P.settings.ai_key && P.settings.ai_consent) }),
    importData(s) { const d = JSON.parse(s); if (!d || !d.kana || !d.days) throw new Error("That doesn't look like a Japanese Tutor backup."); const keep = P && P.settings; P = d; P.settings = { ...fresh().settings, ...d.settings }; if (keep && keep.ai_key && !P.settings.ai_key) { P.settings.ai_key = keep.ai_key; P.settings.ai_consent = keep.ai_consent; } P.chat = P.chat || []; save(); },
  };
})();
