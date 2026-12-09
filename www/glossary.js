// Word-by-word glosses for every word in the course sentences (used by the offline tutor).
// Format: "kana": "meaning|kind"   kinds: n noun, v verb, a adjective, p particle, x expression/ending, w question word, d adverb, c connector
window.GLOSS = (function () {
  const raw = {
    // particles
    "は": "topic marker: “as for …”|p", "が": "subject marker (also: likes/has …)|p", "を": "object marker: the thing acted on|p",
    "に": "to / at / on (destination, time, place of existence)|p", "で": "at / in (place of action); by (means)|p", "へ": "toward (direction)|p",
    "の": "’s / of (links nouns); also turns a verb into a noun|p", "も": "also / too|p", "と": "and; with; quote marker (“that…”)|p",
    "か": "question marker|p", "ね": "“isn’t it?” – seeks agreement|p", "よ": "“you know” – tells new info|p", "から": "from; because|p",
    "まで": "until / as far as|p", "より": "than|p", "ごろ": "around (a time)|p", "ぐらい": "about (amount)|p", "ので": "since / because (softer)|p",
    // copula & endings
    "です": "is / am / are (polite)|x", "でした": "was / were (polite)|x", "じゃない": "is not|x", "でしょう": "probably|x", "ん": "explains a situation (んです)|x",
    "だ": "is (casual)|x", "ください": "please (give / do)|x", "いけません": "must not (てはいけません)|x", "つもり": "intention, plan|n", "こと": "thing, matter (たことがある = have done)|n",
    "ほう": "side, direction (ほうがいい = had better)|n",
    // people & pronouns
    "わたし": "I, me|n", "たなかさん": "Mr./Ms. Tanaka|n", "せんせい": "teacher|n", "がくせい": "student|n", "アメリカじん": "an American|n",
    "にほんじん": "a Japanese person|n", "ともだち": "friend|n", "あね": "(my) older sister|n", "ちち": "(my) father|n", "かれ": "he; boyfriend|n",
    "かのじょ": "she; girlfriend|n", "ひと": "person|n", "だれ": "who|w",
    // demonstratives & question words
    "これ": "this (near me)|n", "それ": "that (near you)|n", "あれ": "that over there|n", "この": "this … (before a noun)|n", "その": "that … (before a noun)|n",
    "あの": "that … over there (before a noun)|n", "ここ": "here|n", "あそこ": "over there|n", "どこ": "where|w", "なん": "what|w", "なに": "what|w",
    "いくら": "how much (price)|w", "なんじ": "what time|w", "どちら": "which (of two)|w", "どの": "which …|w", "どう": "how|w",
    // nouns
    "なまえ": "name|n", "ゆき": "Yuki (a name); snow|n", "せんこう": "major (field of study)|n", "にほんご": "Japanese language|n", "いま": "now|n",
    "いちじ": "one o’clock|n", "かさ": "umbrella|n", "かばん": "bag|n", "とけい": "watch, clock|n", "ほん": "book|n", "さんぜんえん": "3,000 yen|n",
    "トイレ": "toilet, restroom|n", "ぎんこう": "bank|n", "ゆうびんきょく": "post office|n", "くつ": "shoes|n", "にほん": "Japan|n", "コーヒー": "coffee|n",
    "まいにち": "every day|n", "べんきょう": "study|n", "あした": "tomorrow|n", "がっこう": "school|n", "うち": "home, house|n", "テレビ": "TV|n",
    "しちじ": "seven o’clock|n", "にく": "meat|n", "としょかん": "library|n", "いっしょ": "together (いっしょに)|n", "ひるごはん": "lunch|n",
    "ねこ": "cat|n", "つくえ": "desk|n", "うえ": "on top, above|n", "いぬ": "dog|n", "いす": "chair|n", "した": "under, below; (also: did)|n",
    "テスト": "test|n", "きのう": "yesterday|n", "しゅうまつ": "weekend|n", "えいが": "movie|n", "にちようび": "Sunday|n", "じゅうじ": "ten o’clock|n",
    "しゃしん": "photo|n", "えき": "station|n", "ちかく": "nearby|n", "ラーメン": "ramen|n", "きょう": "today|n", "へや": "room|n", "りょこう": "trip|n",
    "やさい": "vegetables|n", "いえ": "house|n", "まち": "town|n", "てんき": "weather|n", "たばこ": "cigarette|n", "あさ": "morning|n",
    "シャワー": "shower|n", "ばんごはん": "dinner|n", "まど": "window|n", "しゅくだい": "homework|n", "でんき": "light, electricity|n", "あめ": "rain|n",
    "とうきょう": "Tokyo|n", "めがね": "glasses|n", "けっこん": "marriage|n", "かみ": "hair|n", "デパート": "department store|n", "かいもの": "shopping|n",
    "りょうり": "cooking|n", "うた": "song|n", "じかん": "time|n", "パーティー": "party|n", "シャツ": "shirt|n", "でんしゃ": "train|n", "バス": "bus|n",
    "くだもの": "fruit|n", "なか": "inside; among|n", "なつやすみ": "summer vacation|n", "じてんしゃ": "bicycle|n", "じゅっぷん": "ten minutes|n",
    "すし": "sushi|n", "そうじ": "cleaning|n", "せんたく": "laundry|n", "ふじさん": "Mt. Fuji|n", "しょうらい": "future|n", "アニメ": "anime|n",
    "まんが": "manga, comics|n", "きょうと": "Kyoto|n", "あたま": "head|n", "しけん": "exam|n", "くすり": "medicine|n", "かぜ": "a cold; wind|n",
    "りんご": "apple|n", "あい": "(stem of あう) to meet → “in order to meet”|v",
    // adverbs & expressions
    "はい": "yes|x", "そう": "so, that way|d", "いいえ": "no|x", "はじめまして": "nice to meet you (first meeting)|x",
    "よろしく": "please treat me well|x", "おねがいします": "please (request)|x", "たくさん": "a lot|d", "あまり": "(not) very|d", "ちょっと": "a little; a moment|d",
    "ゆっくり": "slowly|d", "もう": "already; more|d", "いちど": "once|n", "まだ": "(not) yet; still|d", "はやく": "early, quickly|d", "いちばん": "the most, number one|d",
    "いつか": "someday|d", "うん": "yeah (casual yes)|x", "だいじょうぶ": "okay, all right|a",
    // adjectives
    "いい": "good|a", "おいしい": "delicious|a", "あつい": "hot|a", "むずかしくない": "not difficult (むずかしい)|a", "しずか": "quiet (な-adj.)|a",
    "さむかった": "was cold (さむい)|a", "たのしかった": "was fun (たのしい)|a", "すき": "liked (な-adj.)|a", "おおきい": "big|a", "きれい": "pretty, clean (な-adj.)|a",
    "な": "links a な-adjective to a noun|p", "おもしろくなかった": "wasn’t interesting (おもしろい)|a", "ながい": "long|a", "おもしろい": "interesting|a",
    "じょうず": "skillful, good at (な-adj.)|a", "ない": "not exist; don’t have (casual)|a", "あおい": "blue|a", "さむい": "cold|a", "はやい": "fast; early|a",
    "さむく": "cold (adverb form: さむくなる = get cold)|a", "いたい": "painful, hurts|a",
    // verbs
    "のみます": "drink (のむ)|v", "します": "do (する)|v", "いきます": "go (いく)|v", "みます": "watch, see (みる)|v", "おきます": "get up (おきる)|v",
    "たべません": "don’t eat (たべる)|v", "よみます": "read (よむ)|v", "かえります": "return home (かえる)|v", "います": "there is (living thing) / is …ing|v",
    "あります": "there is (thing); have|v", "あいました": "met (あう)|v", "みました": "watched, saw|v", "ねました": "went to bed (ねる)|v", "とりました": "took (a photo) (とる)|v",
    "まって": "wait (て-form of まつ)|v", "はなして": "speak (て-form of はなす)|v", "いって": "say (て-form of いう); go (て-form of いく)|v", "とって": "take (て-form of とる)|v",
    "すって": "smoke, inhale (て-form of すう)|v", "おきて": "get up and… (て-form)|v", "あびます": "take (a shower) (あびる)|v", "かえって": "go home and… (て-form)|v",
    "つくりました": "made (つくる)|v", "あけて": "open (て-form of あける)|v", "わすれないで": "don’t forget (わすれる)|v", "けして": "turn off (て-form of けす)|v",
    "して": "doing (て-form of する)|v", "ふって": "falling (rain) (て-form of ふる)|v", "すんで": "living (て-form of すむ)|v", "はたらいて": "working (て-form of はたらく)|v",
    "かけて": "wearing (glasses) (て-form of かける)|v", "いきました": "went|v", "しって": "knowing (て-form of しる)|v", "ふる": "fall (rain) (casual)|v",
    "おもいます": "think (おもう)|v", "こない": "won’t come (くる)|v", "ある": "there is; have (casual)|v", "いました": "was saying / was (いる)|v", "する": "do (casual)|v",
    "うたう": "sing|v", "たべる": "eat (casual)|v", "いく": "go (casual)|v", "みた": "watched (casual past)|v", "たべました": "ate|v", "たべて": "eating (て-form)|v",
    "いません": "is not …ing / not there (いる)|v", "つかれた": "got tired (つかれる)|v", "ねます": "go to bed|v", "きて": "wearing (て-form of きる)|v", "いる": "is …ing; exists (casual)|v",
    "かった": "bought (casual past of かう)|v", "しめて": "close (て-form of しめる)|v", "なりました": "became (なる)|v", "なりたい": "want to become|v",
    "かかります": "takes (time/money)|v", "あるいて": "walking, on foot (て-form of あるく)|v", "たべたい": "want to eat|v", "いきたくない": "don’t want to go|v",
    "したり": "doing things like… (たり-form of する)|v", "いった": "went (casual past of いく)|v", "のぼった": "climbed (のぼる)|v", "みたり": "doing things like watching|v",
    "よんだり": "doing things like reading|v", "すみたい": "want to live (すむ)|v", "ねた": "slept, went to bed (casual past)|v", "しなければ": "if (I) don’t do → しなければいけません = must do|v",
    "はれる": "clear up (weather)|v", "のんだ": "drank, took (medicine) (casual past)|v", "ひいた": "caught (a cold) (casual past of ひく)|v", "やすみます": "rest, take the day off (やすむ)|v",
    "たべすぎました": "ate too much|v", "たかすぎます": "is too expensive|v", "ください": "please|x",
  };
  const out = {};
  for (const k in raw) { const [en, kind] = raw[k].split("|"); out[k] = { en, kind }; }
  return out;
})();
