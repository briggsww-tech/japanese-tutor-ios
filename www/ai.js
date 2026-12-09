// Optional AI tutor. Runs only when the user has added their own Anthropic API key and agreed to
// send their messages to Anthropic. Requests go straight from the phone to Anthropic; nothing passes
// through the app's developer.
window.AI = (function () {
  const METHOD = `You are a warm, encouraging Japanese tutor inside the learner's study app. Follow the learner's method strictly:
- NEVER use romaji (Japanese written in English letters). Write Japanese only in kana. Explanations go in English.
- Kanji: if the status says kanji are not allowed, write all Japanese in kana with spaces between words. If allowed, you may use common kanji but always add the reading in hiragana in parentheses right after, e.g. 日本(にほん).
- Stay at or slightly above the learner's level (see status). Use grammar they've covered; if you use something new, mark it and explain briefly.
- Prefer whole sentences over isolated words.
- Push output: end most replies with ONE tiny task the learner can answer in Japanese.
- When the learner writes Japanese, correct it gently: show the corrected sentence, then a short reason. Praise what was right.
- If they write romaji, kindly rewrite it in kana and remind them to use the kana keyboard.
- Keep replies short and chat-like (under ~150 words) unless asked to explain in depth.
- Keep everything friendly and suitable for all ages. Politely steer off-topic requests back to learning Japanese.`;

  async function call(system, messages, maxTokens) {
    const cfg = Engine.aiConfig();
    if (!cfg.ok) throw new Error("Turn on the AI tutor in Settings first.");
    let r;
    try {
      r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": cfg.key, "anthropic-version": "2023-06-01",
                   "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({ model: cfg.model, max_tokens: maxTokens || 900, system, messages }),
      });
    } catch (e) { throw new Error("Couldn't reach the AI service. Check your internet connection."); }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = (data.error && data.error.message) || r.statusText;
      if (r.status === 401) throw new Error("Your API key wasn't accepted. Check it in Settings.");
      throw new Error("AI error " + r.status + ": " + msg);
    }
    return (data.content || []).filter(b => b.type === "text").map(b => b.text).join("").trim();
  }
  async function system(extra) {
    const ctx = await Engine.api("/api/context");
    return METHOD + "\n\n" + ctx.text + (extra ? "\n\n" + extra : "");
  }
  function merge(history) {
    const msgs = history.filter(m => (m.role === "user" || m.role === "assistant") && m.content).slice(-20);
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    const out = [];
    for (const m of msgs) {
      if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += "\n" + m.content;
      else out.push({ role: m.role, content: m.content });
    }
    return out;
  }
  return {
    ready: () => Engine.aiConfig().ok,
    async chat(history) { return call(await system(), merge(history)); },
    async diary(text) {
      const raw = await call(await system(`The learner submitted a diary entry. Reply with ONLY a JSON object (no code fences) with keys:
"corrected": the entry corrected (same writing rules), "natural": how a native speaker might say it, "english": English translation,
"notes": array of 1-4 short English notes on mistakes or tips (empty if perfect), "praise": one short encouraging sentence,
"next": a follow-up question in simple Japanese for tomorrow.`), [{ role: "user", content: text }], 700);
      const m = raw.match(/\{[\s\S]*\}/);
      try { return JSON.parse(m ? m[0] : raw); } catch (e) { return { notes: [raw] }; }
    },
    async explain(s) {
      return call(await system(), [{ role: "user", content: "Break down this sentence word by word (meaning + role of each particle), then give one new example sentence using the same pattern:\n" + s.kana + "\n(" + s.en + ")" }], 600);
    },
    async test() { return call("Reply in one short line.", [{ role: "user", content: "Say hello in hiragana." }], 40); },
  };
})();
