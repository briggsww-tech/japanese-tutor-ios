// Offline tutor: practice conversations, diary checks and sentence breakdowns. No internet needed.
window.OfflineTutor = (function () {
  const G = window.GLOSS, C = window.COURSE;

  // ---------- practice conversations ----------
  // Each turn: tutor line, then reply choices [kana, english, ok, feedback]
  const SCENES = [
    { id: "intro", title: "Meeting someone new", lesson: 1, turns: [
      { jp: "はじめまして。わたし は たなか です。", en: "Nice to meet you. I'm Tanaka.", replies: [
        ["はじめまして。わたし は ＿＿ です。", "Nice to meet you. I'm ___.", true, "Perfect. Same pattern Tanaka used: わたし は … です。"],
        ["わたし を ＿＿ です。", "(を instead of は)", false, "を marks an object. For “as for me…”, use は."],
        ["さようなら。", "Goodbye.", false, "That's goodbye! Reply with your own introduction."]] },
      { jp: "がくせい です か。", en: "Are you a student?", replies: [
        ["はい、がくせい です。", "Yes, I'm a student.", true, "Nice. はい + repeat the noun + です."],
        ["いいえ、がくせい じゃない です。", "No, I'm not a student.", true, "Great negative: じゃない です."],
        ["がくせい か。", "Student?", false, "か makes a question. To answer, end with です."]] },
      { jp: "せんこう は なん です か。", en: "What's your major?", replies: [
        ["にほんご です。", "Japanese.", true, "Short and natural — you can drop せんこう は."],
        ["にほんご を です。", "(extra を)", false, "Just にほんご です. を needs an action verb."]] },
      { jp: "よろしく おねがいします。", en: "Nice to meet you (please treat me well).", replies: [
        ["こちら こそ、よろしく おねがいします。", "Likewise, nice to meet you.", true, "こちら こそ = “the pleasure is mine”. Very natural!"],
        ["ありがとう ございます。", "Thank you.", false, "Polite, but the usual reply is こちら こそ よろしく おねがいします."]] }] },
    { id: "shop", title: "Shopping", lesson: 2, turns: [
      { jp: "いらっしゃいませ！", en: "Welcome! (shop greeting)", replies: [
        ["すみません、この とけい は いくら です か。", "Excuse me, how much is this watch?", true, "この + noun, and いくら for price. かんぺき！"],
        ["これ とけい は いくら です か。", "(これ before a noun)", false, "Before a noun use この: この とけい."]] },
      { jp: "それ は いちまんえん です。", en: "That's 10,000 yen.", replies: [
        ["ちょっと たかい です ね。", "That's a bit expensive, isn't it.", true, "ね invites agreement — very natural here."],
        ["たかい じゃない です。", "(wrong negative)", false, "い-adjectives use くない: たかくない です."]] },
      { jp: "こちら は いかが です か。さんぜんえん です。", en: "How about this one? It's 3,000 yen.", replies: [
        ["じゃあ、これ を ください。", "Then I'll take this one, please.", true, "これ を ください — the classic way to buy something."],
        ["これ が ください。", "(が instead of を)", false, "ください takes を: これ を ください."]] }] },
    { id: "day", title: "Your daily routine", lesson: 3, turns: [
      { jp: "まいにち なんじ に おきます か。", en: "What time do you get up every day?", replies: [
        ["しちじ に おきます。", "I get up at seven.", true, "Time + に + verb. Verb last — subject-object-verb!"],
        ["おきます しちじ に。", "(verb first)", false, "In Japanese the verb comes last: しちじ に おきます."]] },
      { jp: "あさごはん を たべます か。", en: "Do you eat breakfast?", replies: [
        ["はい、パン を たべます。", "Yes, I eat bread.", true, "Object を + verb. Nice."],
        ["いいえ、たべません。", "No, I don't.", true, "ません is the polite negative. Good."],
        ["はい、パン で たべます。", "(で instead of を)", false, "で marks where/how. The thing you eat takes を."]] },
      { jp: "どこ で にほんご を べんきょう します か。", en: "Where do you study Japanese?", replies: [
        ["うち で べんきょう します。", "I study at home.", true, "Place of action + で. Exactly right."],
        ["うち に べんきょう します。", "(に instead of で)", false, "に is for destination/existence. For where you DO something, use で."]] }] },
    { id: "weekend", title: "Talking about the weekend", lesson: 4, turns: [
      { jp: "しゅうまつ に なに を しました か。", en: "What did you do on the weekend?", replies: [
        ["えいが を みました。", "I watched a movie.", true, "ました = polite past. Great."],
        ["えいが を みます。", "(present tense)", false, "The question is about the past — use みました."]] },
      { jp: "だれ と みました か。", en: "Who did you watch it with?", replies: [
        ["ともだち と みました。", "With a friend.", true, "と = with (a person)."],
        ["ともだち を みました。", "(を: “I watched my friend”)", false, "That means you watched your friend! Use と for “with”."]] },
      { jp: "えいが は どう でした か。", en: "How was the movie?", replies: [
        ["とても おもしろかった です。", "It was very interesting.", true, "い-adjective past: おもしろい → おもしろかった."],
        ["おもしろい でした。", "(wrong past)", false, "い-adjectives change themselves: おもしろかった です."]] }] },
    { id: "favorite", title: "Likes and dislikes", lesson: 5, turns: [
      { jp: "どんな たべもの が すき です か。", en: "What kind of food do you like?", replies: [
        ["すし が すき です。", "I like sushi.", true, "The liked thing takes が. Perfect."],
        ["すし を すき です。", "(を instead of が)", false, "すき is an adjective, so the liked thing takes が."]] },
      { jp: "やさい は すき です か。", en: "Do you like vegetables?", replies: [
        ["あまり すき じゃない です。", "I don't like them very much.", true, "あまり + negative = “not very”. Natural and polite."],
        ["あまり すき です。", "(あまり with a positive)", false, "あまり only works with a negative: あまり すき じゃない です."]] },
      { jp: "きょう は いい てんき です ね。", en: "Nice weather today, isn't it?", replies: [
        ["そう です ね。あたたかい です ね。", "It is. It's warm, isn't it?", true, "そう です ね is the perfect agreeing reply."],
        ["はい、いい です よ。", "Yes, it's good, you know.", false, "よ sounds like you're informing them. Agree with そう です ね."]] }] },
    { id: "doctor", title: "Not feeling well", lesson: 12, turns: [
      { jp: "どう した ん です か。", en: "What's wrong?", replies: [
        ["あたま が いたい ん です。", "I have a headache.", true, "ん です explains your situation. Spot on."],
        ["あたま を いたい です。", "(を instead of が)", false, "The body part that hurts takes が: あたま が いたい."]] },
      { jp: "ねつ も あります か。", en: "Do you have a fever too?", replies: [
        ["すこし あります。", "A little.", true, "Short and natural."],
        ["すこし います。", "(います for a thing)", false, "A fever is a thing, so あります, not います."]] },
      { jp: "くすり を のんで、はやく ねた ほう が いい です よ。", en: "You'd better take medicine and go to bed early.", replies: [
        ["わかりました。ありがとう ございます。", "Understood. Thank you.", true, "わかりました = “I understand / will do”. おだいじに (get well)!"],
        ["わかります。", "(present tense)", false, "To accept advice, use the past: わかりました."]] }] },
  ];

  // ---------- diary checks (rule-based, gentle) ----------
  function check(text) {
    const notes = [], good = [];
    const t = text.trim();
    if (/[a-zA-Z]{2,}/.test(t)) notes.push("I see English letters. Try writing those words in kana — use the kana keyboard button.");
    if (/(^|\s)お(\s)/.test(t)) notes.push("A lone お between words is usually the object particle を (also pronounced “o”).");
    if (/(^|\s)わ(\s)/.test(t)) notes.push("A lone わ after a word is usually the topic particle は (pronounced “wa”, written は).");
    if (/(^|\s)え(\s)/.test(t)) notes.push("A lone え toward a place is usually the direction particle へ (pronounced “e”).");
    if (/ますです|ましたです/.test(t.replace(/\s/g, ""))) notes.push("Don't add です after a ます verb: ～ます and ～ました already end the sentence politely.");
    if (/いでした/.test(t.replace(/\s/g, "")) && !/きれいでした|ゆうめいでした|きらいでした/.test(t.replace(/\s/g, ""))) notes.push("い-adjectives make their own past: たのしい → たのしかった です (not たのしい でした).");
    if (/いじゃない/.test(t.replace(/\s/g, "")) && !/きれいじゃない|きらいじゃない|ゆうめいじゃない/.test(t.replace(/\s/g, ""))) notes.push("い-adjective negative: たかい → たかくない です (not たかい じゃない).");
    if (/を\s*すき/.test(t)) notes.push("すき takes が: ねこ が すき です.");
    if (/に\s*(べんきょう|たべ|のみ|よみ|み)/.test(t) && !/(じ|ふん|ようび)\s*に/.test(t)) notes.push("For the place where you do something, use で (うち で たべます), not に.");
    const bare = t.replace(/[\s、。？！!?]/g, "");
    if (bare && !/(です|ます|ました|ません|でした|ませんでした|だ|た|る|い|ない|か|ね|よ|う|ください)$/.test(bare)) notes.push("Japanese sentences usually end with the verb or です — check that your sentence ends that way.");
    if (bare && !/[。？！!?]$/.test(t)) notes.push("Small thing: end the sentence with 。");
    if (/ました/.test(t)) good.push("polite past ～ました (lesson 4)");
    if (/ません/.test(t)) good.push("polite negative ～ません (lesson 3)");
    if (/て\s*います/.test(t)) good.push("ongoing ～ています (lesson 7)");
    if (/たい\s*です|たい。/.test(t)) good.push("wanting to ～たい (lesson 11)");
    if (/と\s*おもいます/.test(t)) good.push("opinion ～とおもいます (lesson 8)");
    if (/から/.test(t)) good.push("a reason with から (lesson 9)");
    if (/[ァ-ヴ]{2,}/.test(t)) good.push("katakana for a loanword");
    const known = words(t).filter(w => G[w.k] && G[w.k].kind !== "p").slice(0, 8);
    return { notes, good, known };
  }

  // ---------- word-by-word breakdown ----------
  function words(sentence) {
    return sentence.split(/[\s、。]+/).map(k => k.replace(/[？！?!]/g, "")).filter(Boolean).map(k => ({ k, g: G[k] || null }));
  }
  const KIND = { n: "noun", v: "verb", a: "adjective", p: "particle", x: "ending / expression", w: "question word", d: "adverb", c: "connector" };

  return { SCENES, check, words, KIND };
})();
