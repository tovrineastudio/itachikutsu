/* Itachikutsu Bilingual Localization Layer (JA / EN)
   - Preserves canonical Japanese prose untouched when lang === 'ja'
   - Literary, understated noir English tailored to each character's voice
   - Syncs language preference across outer shell (index.html) and game iframe (desktop-game.html)
   - Keeps all existing save data 100% compatible */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ItachikutsuI18n = api;
})(typeof window !== 'undefined' ? window : globalThis, (win) => {
  'use strict';

  const LANG_KEY = 'itachikutsu-lang-v1';
  const listeners = new Set();

  function normalizeLang(value) {
    return value === 'en' ? 'en' : 'ja';
  }

  let currentLang = 'ja';
  try {
    const saved = win && win.localStorage ? win.localStorage.getItem(LANG_KEY) : null;
    if (saved === 'en' || saved === 'ja') currentLang = saved;
  } catch {
    currentLang = 'ja';
  }

  // Exact Japanese -> English dictionary for the entire game script, UI, and shell.
  const EN = {
    // --- Speakers ---
    '地の文': 'Narration',
    '千夜': 'Chiya',
    'お辰': 'Otatsu',
    'マサル': 'Masaru',
    'ミコ姐': 'Miko',
    'ヤブ先生': 'Dr. Yabu',
    '鴨下': 'Kamoshita',
    'あかり': 'Akari',
    'ラジオ': 'Radio',

    // --- Title / Brand / Core UI ---
    '鼬窟 ― 千夜のある一日 ―': "Itachikutsu — A Day in Chiya's Life",
    '鼬窟': 'Itachikutsu',
    'いたちくつ': '鼬窟  /  THE WEASEL DEN',
    '千夜のある一日': "Chiya's Day",
    '千夜の棲む街': 'The City Chiya Calls Home',
    '壊れていたって、生きていける。': 'Even broken things go on living.',
    'はじめる': 'New Game',
    '続きから': 'Continue',
    '回想': 'Gallery',
    'Ver.87の記録をコピーして試す': 'Copy Ver.87 Save',
    ' / 検証版': ' / Review Build',
    '記録を読み込めませんでした': 'Could Not Load Save',
    '元の記録は変更していません。': 'Your original save data was not changed.',

    // --- Navigation Rail & Topbar (kept concise for 112-128px rail) ---
    '街へ': 'Map',
    '探索アシスト': 'Assist',
    '持ち物': 'Items',
    '依頼帳': 'Notes',
    '保存': 'Save',
    '♪ 音': '♪ Audio',
    '表示・操作': 'Text',
    '☰ メニュー': '☰ Menu',
    'タイトル画面へ戻る': 'Return to Title Screen',
    'タイトルへ戻る': 'Return to Title',
    '現在の進行を保存して、タイトル画面へ戻りますか？': 'Save your current progress and return to the title screen?',
    'プレイを続ける': 'Keep Playing',

    // --- Sound & Reading Panels ---
    '音の設定': 'Audio',
    '音モード': 'Sound',
    '効果音': 'SFX',
    'SE音量': 'SFX Vol',
    'BGM音量': 'BGM Vol',
    '音楽は最初の操作後に再生されます。': 'Music starts after your first tap or key press.',
    '表示と操作の設定': 'Display & Text Settings',
    '会話履歴を見る': 'Dialogue Log',
    '文字速度': 'Text Speed',
    'ゆっくり': 'Slow',
    '標準': 'Normal',
    '速い': 'Fast',
    '瞬間': 'Instant',
    '言語': 'Language',
    '会話の履歴': 'Dialogue Log',
    'まだ記録はありません。': 'No entries yet.',
    '次へ ›': 'Next ›',
    '次へ ▶': 'Next ›',
    '閉じる ×': 'Close ×',
    '閉じる': 'Close',
    '駄菓子屋へ ›': 'To Shop ›',
    '駄菓子屋へ ▶': 'To Shop ›',
    'SKIP »': 'SKIP »',
    '現在の文章をスキップ': 'Skip current scene',
    'やめる ×': 'Cancel ×',
    '戻る': 'Back',
    '詳しく観察する ›': 'Inspect closely ›',
    '詳しく観察する': 'Inspect closely',
    'レジを操作する ›': 'Use the register ›',
    'レジを操作する': 'Use the register',
    '義足を組み立てる ›': 'Assemble the leg ›',
    '義足を組み立てる': 'Assemble the leg',
    '対象を選んで使用': 'Select a target to use',

    // --- Scenes & Status ---
    'お辰の駄菓子屋': "Otatsu's Shop",
    'マサルの屋台': "Masaru's Stall",
    '鴨下の倉庫': "Kamoshita's",
    'スナック〈白露〉': 'Bar Shiratsuyu',
    '人体改造クリニック': 'Mod Clinic',
    '小さな公園': 'Small Park',
    'この街では、壊れたものが人の姿をして歩いている。': 'In this city, broken things walk around wearing human shapes.',
    '砂糖と機械油の匂いが、同じ店に満ちている。': 'The scents of sugar and machine oil fill the same cramped room.',
    '大鍋の湯気の向こうで、古いラジオが鳴っている。雑音に混じる女の歌声が一瞬だけ鮮明になり、すぐにかすれた。千夜はカウンターの端に目を向けた。': 'Beyond the steam rising from the stockpot, an old radio crackles. A woman’s singing voice breaks cleanly through the static for a second, then fades. Chiya glances toward the end of the counter.',
    '紙と金属に、名前と値段がつけられる場所。': 'A place where paper and metal are given names—and prices.',
    '桃色の光が古い壁紙を染めている。': 'Pale pink light stains the peeling wallpaper.',
    '冷たい蛍光灯の下に、義肢が並んでいる。': 'Prosthetic limbs stand in neat rows beneath cold fluorescent light.',
    '青白い蛍光灯と、雨に濡れたベンチ。': 'A pale fluorescent lamp and a rain-soaked bench.',
    '日暮れ': 'Dusk',
    '配達中': 'On Delivery',
    '夜の帰り道': 'Night Walk Home',
    '帰路': 'Heading Back',
    '仕事終わり': 'Shift Done',
    '荷物を届ける': 'Deliver the parcel',
    '受領伝票を返す': 'Return the receipt',

    // --- Hotspots ---
    '飴の瓶': 'Candy Jar',
    '義指': 'Prosthetic Finger',
    'レジ': 'Register',
    '火鉢': 'Hibachi',
    'ラムネ瓶': 'Ramune Bottle',
    '紙袋・伝票': 'Bag & Slip',
    '奥の作業場': 'Back Workshop',
    '大鍋': 'Stockpot',
    'ラーメン': 'Ramen',
    '赤い提灯': 'Red Lantern',
    '義眼': 'Prosthetic Eye',
    '再刻印装置': 'Re-Stamping Unit',
    '都市地図': 'City Map',
    '伝票台': 'Ledger Desk',
    '医療用保管箱': 'Medical Case',
    '倉庫の奥': 'Back of Warehouse',
    '化粧ポーチ': 'Makeup Pouch',
    'Re:naのポスター': 'Re:na Poster',
    'カラオケ機': 'Karaoke Machine',
    'グラス': 'Glass',
    'カウンターの花': 'Counter Flowers',
    '料金表': 'Price List',
    '手術台': 'Operating Table',
    '義足': 'Prosthetic Leg',
    '診療記録': 'Medical Charts',
    '蛍光灯': 'Streetlamp',
    'ゴミ箱': 'Trash Bin',
    '水たまり': 'Puddle',
    'ベンチ': 'Bench',
    '携帯ラジオ': 'Pocket Radio',

    // --- Prologue ---
    '鼬窟《いたちくつ》――都市の片隅に見捨てられ、行き場を失った建物たちが、互いに寄りかかるようにひしめく一画。': 'Itachikutsu—a forgotten pocket at the edge of the city, where unwanted buildings lean into one another just to stay standing.',
    '光化学スモッグに陽は翳り、折り重なる屋根の下には薄闇が澱んでいる。軒先には義体の部品が日用品と並び、継ぎ接ぎだらけの身体が狭い路地を行き交う。どこまでが生身で、どこからが機械なのか。そんなことを気に留める者は、もういなかった。': 'Photochemical smog dims the sky, and twilight pools beneath the layered roofs. Prosthetic parts sit beside groceries under the eaves, while patchwork bodies pass through narrow alleys. Where flesh ends and metal begins—nobody bothers asking anymore.',
    'そんな鼬窟で暮らす者のひとりに、千夜がいた。幼い頃にお辰に拾われ、この街で育った。今では駄菓子屋の手伝いや、表には出せない荷物の配達をしながら日々を過ごしている。': 'Chiya is one of the people who live here. Taken in by Otatsu as a child, she grew up in these alleys. These days she helps out at the candy shop and runs off-the-books deliveries.',
    '錆びた屋根も、入り組んだ路地も、そこに暮らす人々も、千夜にとっては当たり前の日常だった。': 'The rusted roofs, the tangled lanes, the people living in them—to Chiya, it was just another ordinary day.',

    // --- Static Inspection Notes ---
    '青いガラスの奥に裸電球が歪んで映っている。瓶の口には古い傷がある。昔、誰かが無理にビー玉を取り出そうとしたのだろう。お辰に見つかれば、ひどく叱られたに違いない。': 'A bare bulb warps behind the blue glass. The mouth of the bottle is chipped—someone tried to pry the marble out years ago. Otatsu would’ve raised hell if she’d caught them.',
    '湯の表面が白く泡立っている。麺を上げるたび、義手の関節が低く鳴った。マサルは音がするたび、ほんの少し手首の角度を変えている。壊れた道具に、人間の方が合わせているようだった。': 'White foam simmers across the pot. Every time he lifts the noodles, his prosthetic arm gives a low click, and Masaru tilts his wrist a fraction to compensate. Like the human is adjusting to the broken tool, not the other way around.',
    '古い画面には、光だらけの都市が映っている。窓も道路も、ここよりずっと明るい。こんな場所を毎晩眺めていたら、自分のいる街が嫌になる人間もいるのかもしれない。': 'The old CRT flickers with a city drowned in light—windows and avenues far brighter than anything down here. Stare at a place like that every night, and you might start hating where you live.',
    '氷はすっかり小さくなっている。縁には口紅が残り、底には薄い酒が溜まっていた。楽しむための酒だったのか、忘れるための酒だったのか、千夜には分からない。': 'The ice has nearly melted away. Lipstick marks the rim, with a watered-down swallow left at the bottom. Chiya can’t tell if it was poured to celebrate something or forget it.',
    '留め具には、何度も取り外した跡がある。白い布の下から古い金属が覗いている。ここで身体を変えた人間は、起き上がったとき、最初に何を確かめるのだろう。': 'The straps are worn from being buckled and unbuckled too many times. Old steel peeks from under the white sheet. When someone wakes up on this table with a different body, what’s the first thing they check?',
    '青白い光が街の夜を四角く切り取っている。ここだけが特別明るいわけではない。ただ、他の明かりが遠くにあるせいで、ひどく目立っていた。': 'Pale blue-white light carves a sharp rectangle out of the night. It isn’t especially bright—it only stands out because every other light is so far away.',
    '水たまりには建物の窓明かりと蛍光灯が映っている。千夜が足を動かすと、二つの光は一緒に砕けた。': 'Window lights and the fluorescent lamp float together in the puddle. Chiya shifts her foot, and both shatter at once.',
    '錆びた金網の底に、雨を吸った紙くずが貼りついている。誰かにとって不要だったものが、誰にも拾われずに残っていた。ここでは、捨てられたものがすべて使い直されるわけではないらしい。': 'Rain-soaked scraps of paper cling to the bottom of the rusted wire bin. Things somebody threw away, left unclaimed. Not everything discarded in this city gets a second use.',

    // --- Scene Entry & Post-Event Shorts ---
    '奥では、お辰が義指を磨いている。': 'In the back, Otatsu is polishing a prosthetic finger.',
    '紙袋と伝票を受け取ろう。': 'Better take the paper bag and the delivery slip.',
    '受領印が押された。公園の方から、遠いラジオの音がする。': 'The receipt is stamped. From somewhere toward the park, a faint radio drifts through the rain.',
    '古いラジオのそばには、使いかけの部品や小さな箱が置かれている。もう少し調べてみてもよさそうだ。': 'Beside the old radio sit spare parts and a small cardboard box. Might be worth another look.',
    '雨は少し弱まっていた。帰れば、お辰がまだ起きているだろう。': 'The rain has thinned out. Otatsu’s probably still awake back at the shop.',
    '店には誰もいない。飲みかけのグラスと、開いた化粧ポーチが残されている。': 'Nobody’s in. Just a half-finished glass and an open makeup pouch left on the counter.',
    '奥から金属を削る音が聞こえる。医者はまだ手が離せないらしい。': 'The rasp of filed metal carries from the back room. Looks like the doctor’s busy.',
    '濡れたベンチには誰もいない。青白い蛍光灯が空いた座面を照らしている。': 'No one’s on the wet bench. The pale lamp shines down on empty wood.',
    '青白い灯りの下、セーラー服の少女が古いラジオを胸に抱いている。': 'Under the pale lamp, a girl in a sailor uniform holds an old radio to her chest.',

    // --- Otatsu Dialogue ---
    '火鉢の炭は小さくなっていた。お辰はまだ義指を磨いている。千夜が戸を開けると、お辰は振り返らずに口を開いた。': 'The coals in the hibachi have burned low. Otatsu is still polishing the prosthetic finger. When Chiya slides the door open, she speaks without turning around.',
    '……帰ったのかい。随分と道草を食ったもんだね': '…Back already? Took the scenic route, didn’t you.',
    'ちゃんと届けたよ。ほら、受領印': 'I delivered it. Look—got the stamp.',
    '見れば分かるよ。あんたが真っ直ぐ帰ってくるほど、面白みのない子じゃないってこともね': 'I can see that. And I know you’re not dull enough to walk straight back.',
    '鴨下、今週中に上物をまとめろってさ': 'Kamoshita says he wants a batch of prime stock by the end of the week.',
    'お辰の手が止まる。': 'Otatsu’s hand stops.',
    '……昔から、人に頼むときだけは景気のいい男だよ': '…Always talks big when he’s asking someone else to do the work.',
    '断れねぇのか': 'Can’t you just turn him down?',
    '断るのは簡単さ。そのあと誰が困るかを考えなきゃいいんだからね': 'Saying no is easy—long as you don’t care who pays for it after.',
    '……面倒くせぇ商売だな': '…What a pain in the neck.',
    'あたしも、もう少し楽な仕事がしたかったよ。……それで、ほかには？': 'Believe me, I’d have liked an easier trade too. …Anything else?',
    '……別に': '…Nah.',
    'そうかい。じゃあ、無理に聞かないよ。話したくなったら話しな': 'Suit yourself. I won’t pry. Talk when you feel like it.',
    '千夜は火鉢のそばに座る。お辰は義指を持ち上げ、一度だけ曲げた。関節は滑らかに動いた。': 'Chiya sits beside the hibachi. Otatsu lifts the prosthetic finger and flexes it once. The joint moves cleanly.',
    'ほら。まだ働ける。あんたも、もう少し働きな': 'See? Still got work left in it. And so do you.',
    '帰ってきたばっかだろ': 'I literally just got back.',
    '配達は終わったさ。でも奥の解体はこれからだよ。……見習いなら、見るのも仕事だ': 'The delivery’s done, sure. Disassembly in the back’s just starting. …You’re an apprentice—watching’s part of the job.',
    'お辰は火箸で灰を返している。「……今日はもう休みな。仕事は明日もあるんだから」': 'Otatsu turns the ash with iron tongs. “…Rest up for tonight. Plenty of work waiting tomorrow.”',
    '「受領印はもらったんだろうね。……少し休んでおいで。今夜はもう急ぐ仕事もないさ」': '“Got the stamp, didn’t you? …Go take a breather. Nothing else urgent tonight.”',
    '「袋を忘れて、何を届ける気だい。台の上を見な」': '“Planning to deliver thin air? Check the counter.”',
    '「紙一枚でも、ないと困る世の中なんだよ。伝票を持っていきな」': '“Even a scrap of paper matters in this world. Take the delivery slip.”',
    '「何をうろうろしてるんだい。鴨下を待たせると、あいつはその分だけ喋るよ」': '“What’re you loitering for? Keep Kamoshita waiting and he’ll only talk twice as much.”',
    '鼬窟の日暮れは早い。配管が軋み、どこかで鍋が鳴る。お辰の店には砂糖と機械油の匂いが満ちていた。': 'Dusk comes early in Itachikutsu. Pipes groan overhead; somewhere a pot clatters. Inside Otatsu’s shop, sugar and machine oil hang heavy in the air.',
    '……来たね。戸を開けたら、まず言うことがあるだろうに': '…There you are. You walk through a door, you’re supposed to say something.',
    'おはよう': 'Morning.',
    '聞こえたよ。死人を起こすみたいな声だねぇ。ちゃんと寝たのかい': 'I heard you. Sound like you’re waking the dead. Did you sleep at all?',
    '寝たよ。婆さんこそ、その指、まだいじってんのか': 'I slept. You’re still messing with that finger, old lady?',
    'まだ、じゃないよ。今日も、だ。昨日直したところが今日まで持つとは限らないからね': 'Not “still”—“again.” What you fix yesterday doesn’t always hold till today.',
    '買い替えた方が早いだろ': 'Wouldn’t buying a new one be faster?',
    'そりゃ、あんたが買ってくれるならね。……ほら、この関節。前の持ち主がずいぶん酷使したんだろうさ。捨てるにゃ早すぎる': 'Sure, if you’re paying. …Look at this joint. Last owner worked it half to death. Too early to throw it out.',
    '物好きだな': 'You’ve got weird tastes.',
    'そうだよ。あんたを拾ったときから、あたしゃ物好きさ': 'Damn right I do. Been that way since the day I picked you up.',
    '千夜が黙ると、お辰は何事もなかったように紙袋を指した。': 'Chiya goes quiet. As if nothing happened, Otatsu points at the paper bag.',
    '鴨下のところへ持っていきな。いつもの倉庫だよ': 'Run this over to Kamoshita’s. The usual warehouse.',
    'またあいつかよ': 'Him again?',
    'そんな顔するんじゃないよ。あたしだって好きで付き合ってるわけじゃないんだから': 'Don’t give me that face. Think I deal with him for fun?',
    'じゃあ断れよ': 'Then say no.',
    '断って済む商売ばかりなら、こんな年まで働いてないさ。……伝票も忘れるんじゃないよ。表だけ見て仕事をした気になるんじゃない': 'If saying no paid the bills, I wouldn’t still be working at my age. …And don’t forget the slip. Don’t just glance at the front and call it a job.',
    '分かってる': 'Yeah, I know.',
    'その口が一番信用ならないねぇ。……鴨下が何を言っても、真に受けるんじゃないよ。あいつは、人の欲しがる言葉をよく知ってる': 'That’s the least trustworthy answer in the book. …Whatever Kamoshita says, don’t take it to heart. He’s got a knack for telling people what they want to hear.',
    '別に、欲しいもんなんかねぇよ': 'Not like there’s anything I want anyway.',
    '……そうだといいけどね': '…I hope you’re right.',

    // --- Masaru Dialogue ---
    '……まだ腹減ってんのか': '…Still hungry?',
    '違ぇよ。さっきのラジオ、何時までやってんだ': 'No. That radio show earlier—how late does it run?',
    '……さあな。気になるなら、自分で聴いてけ': '…Beats me. Care that much, listen yourself.',
    '別に、あたしが聴きたいわけじゃねぇよ': 'It’s not for me.',
    '……そうか': '…Uh-huh.',
    'マサルは顎だけで挨拶した。「……鍋の火を見るだけなら、金は取らねぇ」': 'Masaru gives a curt nod. “…Watching the pot’s free.”',
    '鍋が煮える音が路地の雨音をかき消している。安物の義手が柄杓を握り、湯気の向こうでマサルが顔を上げた。': 'The boiling pot drowns out the rain in the alley. A cheap prosthetic hand grips the ladle as Masaru looks up through the steam.',
    '……なんだ。腹減ったのか': '…What. Hungry?',
    '客に向かって、なんだはねぇだろ': 'Nice way to greet a customer.',
    '金は': 'Got money?',
    'ない': 'Nope.',
    'なら、客じゃねぇな': 'Then you’re not a customer.',
    '相変わらず愛想の悪い店だな': 'Friendly place as ever.',
    '愛想で腹は膨れねぇ。……婆さんの使いか': 'Smiles don’t fill stomachs. …Errand for the old lady?',
    '愛想で腹は膨れねぇ。……まあ座れ': 'Smiles don’t fill stomachs. …Sit down.',
    '分かるのかよ': 'You can tell?',
    'その袋、もう何度も見た。お前の顔より覚えてる': 'Seen that bag a hundred times. Know it better than your face.',
    'ひでぇな': 'Harsh.',
    'マサルは義手で麺を引き上げる。関節が一度だけ引っかかった。': 'Masaru lifts the noodles with his prosthetic arm. The joint catches once.',
    '……腕、大丈夫か': '…Your arm okay?',
    '動いてる': 'It moves.',
    'そういうことじゃねぇよ': 'That’s not what I meant.',
    'なら、どういうことだ': 'Then what did you mean?',
    'だったら、黙って座ってろ': 'Then shut up and sit.',
    'しばらくして、カウンターに丼が置かれる。': 'A moment later, a bowl slides onto the counter.',
    '頼んでねぇぞ': 'Didn’t order anything.',
    '余りもんだ。捨てるのも面倒でな': 'Leftovers. Too much trouble to toss.',
    'そんなに余るなら、作りすぎんなよ': 'Don’t make so much if it’s left over.',
    'お前が来ると思ってなかったからな': 'Didn’t expect you to show up.',
    '……嘘つけ': '…Yeah, right.',
    '伸びるぞ': 'Noodles’ll get soggy.',

    // --- Miko Dialogue ---
    'また来たの？　あんた、うちの常連になりたいわけ？': 'Back again? Trying to become a regular?',
    '鴨下のところから帰る途中だよ': 'Just passing by on my way back from Kamoshita’s.',
    'ああ、あの人。……あんまり真面目に話聞かない方がいいよ。聞いてるうちに、何でも買える気になっちゃうから': 'Oh, him. …Don’t listen too closely to that man. Before you know it, he’ll have you believing anything can be bought.',
    '何か買ったのかよ': 'Did you buy something from him?',
    '……買えなかったものの方が、多いかな。ほら、そういう顔しない。せっかく可愛い顔してんだから': '…More things I couldn’t afford, probably. Hey, quit making that face. Wastes a cute look.',
    'ミコ姐は金属の指先を撫でた。「なに、また覗きに来たの？　ただで飲めるのはお茶までよ」': 'Miko strokes her metal fingertips. “Peeking in again? Tea’s the only thing on the house.”',
    '桃色の光が古い壁紙を照らしている。ミコ姐は鏡の前で、金属製の指先の位置を直していた。': 'Pink light washes over the faded wallpaper. In front of the mirror, Miko adjusts the alignment of her metal fingertips.',
    'あら、千夜じゃん。どうしたの、こんなところに。迷子？': 'Well, look who wandered in. Lost, Chiya?',
    '違ぇよ。ちょっと覗いただけ': 'Not lost. Just poking my head in.',
    'なーんだ。客なら一杯くらい奢らせようと思ったのに': 'Aw. If you were a customer, I’d have talked you into buying me a drink.',
    '客でも奢らせるのかよ': 'You make customers buy you drinks?',
    '商売上手って言って。……あ、そこ座んないで。さっきの客がこぼしたから': 'Call it good business sense. …Oh, not that stool. Last guy spilled his glass.',
    '拭けばいいだろ': 'Why not wipe it?',
    '拭いたわよ。三回も。匂いは取れないの。……こういうの、慣れると自分じゃ分かんなくなるのよね': 'I did—three times. The smell stays. …Funny how once you get used to a place, you stop noticing.',
    'ミコ姐は指先の義体を曲げる。': 'Miko flexes her prosthetic fingertips.',
    'ねえ、あんたさ。外に出たいとか思わないの？': 'Hey, Chiya… you ever want to get out of here?',
    '別に。ここで困ってねぇし': 'Not really. I get by fine here.',
    '……そっか。いいね、そういうの': '…Yeah? Must be nice.',
    '何が': 'What is?',
    '帰る場所があるってこと。あたしなんか、この店が家なんだか職場なんだか、とっくに分かんなくなっちゃった': 'Having a place to go home to. Me, I lost track of whether this bar’s my job or my house a long time ago.',
    '二十歳だろ。まだ若ぇじゃん': 'You’re twenty. You’re still young.',
    'ちょっと、そこだけ覚えてんじゃないわよ。……ま、ありがと。慰め方は下手だけどね': 'Hey, don’t just memorize that part. …Still, thanks. Even if you’re terrible at cheering people up.',
    'ミコ姐は笑ってみせる。その笑顔は、鏡に向かって何度も練習したもののように見えた。': 'Miko smiles—the kind of smile that looks practiced a hundred times in front of a mirror.',

    // --- Dr. Yabu Dialogue ---
    '……番号を替えた部品って、普通に使えんのか': '…Parts with their serials swapped—do they actually work the same?',
    '番号で神経がつながるなら、俺の仕事も楽になる': 'If serial numbers connected nerves, my job would be a lot easier.',
    'じゃあ、何で替えるんだよ': 'Then why bother changing them?',
    '紙の上じゃ、別物にしたいんだろう。身体は紙の通りには動かんがな': 'To turn them into something else on paper. Shame a body doesn’t care what’s written on paper.',
    'ヤブ先生は器具の先を布で拭った。「治すものがないなら帰れ。ここは見世物小屋じゃない」': 'Dr. Yabu wipes the tip of an instrument with a rag. “Nothing broken on you? Then leave. This isn’t a sideshow.”',
    '消毒液の奥に、熱した金属の匂いがある。棚には義肢が並び、ヤブ先生は作業用の器具を片手に千夜を見た。': 'Beneath the antiseptic lingers the smell of hot metal. Prosthetics line the shelves as Dr. Yabu eyes Chiya, tool in hand.',
    '患者か': 'Patient?',
    '違う。ちょっと見てただけだ': 'No. Just looking.',
    '見物料は取っていない。出ていけ': 'I don’t charge admission. Get out.',
    'ずいぶん愛想がねぇな': 'Real warm bedside manner.',
    '愛想で神経はつながらん。……そこを触るな。消毒したばかりだ': 'Pleasantries don’t reconnect nerves. …Don’t touch that. Just sterilized it.',
    '千夜は棚の義足を見る。': 'Chiya looks at the prosthetic leg on the shelf.',
    'これ、いくらすんだ': 'How much for this one?',
    'お前の小遣いで買うものじゃない': 'More than your pocket money.',
    '小遣いじゃねぇよ。稼いでんだ': 'It’s not pocket money. I earn it.',
    'なら、なおさら大切に使え。金は、身体を取り替えても戻ってこん': 'All the more reason to hold onto it. Money doesn’t come back after you trade in your body.',
    'でも、取り替えりゃ動くようになるんだろ': 'Yeah, but swap it out and you can walk again, right?',
    '動くさ。動いたあと、どう生きるかまでは俺の仕事じゃない': 'It walks. How you live once it does isn’t my department.',
    '……冷てぇ医者だな': '…Cold bastard of a doctor.',
    '温かい言葉で治るなら、俺も楽ができる。……お前は今の足で帰れ。まだ使える': 'If warm words cured anything, I’d have an easy life. …Walk out on the legs you’ve got. They still work.',

    // --- Kamoshita Dialogue ---
    '鴨下は扇子を開いた。「おや、手ぶらかい。商売かい、世間話かい？　どっちも料金は相談に乗るよ」': 'Kamoshita snaps open his folding fan. “Oh, empty-handed? Business, or small talk? Either way, we can negotiate a rate.”',
    'おや、機械が気になるかい。君もなかなか目が高いねぇ': 'Oh, curious about the machine? You’ve got a sharp eye.',
    '……名前を消して、楽しいかよ': '…Erasing names—that fun for you?',
    '楽しくはないさ。でも、名前が残ってちゃ困る人間もいるんだよ。売る方にも、買う方にもね': 'Hardly fun. Still, plenty of folks get into trouble when old names stick around—sellers and buyers alike.',
    '……ふーん': '…Huh.',
    'その顔。婆さんが若いころにそっくりだ': 'That look on your face—spitting image of the old lady when she was young.',
    '鴨下は帳面をめくる。「婆さんによろしく。商売はね、顔を見せるところから始まるのさ」': 'Kamoshita flips through his ledger. “Give the old lady my regards. Good business always starts with showing your face.”',
    '再刻印装置が低く唸っている。鴨下は扇子で首筋をあおぎながら、千夜を見つけると商売用の笑みを浮かべた。': 'The re-stamping machine hums low. Fanning his neck, Kamoshita spots Chiya and puts on his salesman’s smile.',
    'おやおや。お辰のところの千夜ちゃんじゃないか。よく来たねぇ、わざわざこんな湿っぽいところまで': 'Well, well… if it isn’t little Chiya from Otatsu’s. Good of you to come all the way into this damp old place.',
    '荷物。受け取れよ': 'Delivery. Take it.',
    'おっと、急ぐねぇ。挨拶も値段のうちだよ。もっとも、君から挨拶料を取ったら婆さんに叱られそうだ': 'Whoa, in a hurry? Even a greeting’s part of the price. Though the old lady’d chew me out if I billed you for manners.',
    'じゃあ黙って受け取れ': 'Then take it quietly.',
    'はいはい。……ほう、いい重さだ。婆さん、相変わらず手を抜かないねぇ': 'Easy, easy. …Oh, nice weight to it. The old lady never cuts corners.',
    '鴨下は伝票を裏返す。': 'Kamoshita flips the slip over.',
    '同じ部品でも、番号一つで値段が変わる。面白いもんだよ。昨日まで誰かの使い古しだったものが、今日からは立派な商品になる': 'Same part, different number, completely different price. Funny thing, isn’t it? Yesterday it was somebody’s worn-out hand-me-down; today it’s respectable merchandise.',
    '中身は変わんねぇだろ': 'Inside’s still the same.',
    'そう、中身はね。そこに気づくとは、千夜ちゃんも商売の才能がある。……ただし、世の中は中身より札を信じるんだ。名前のついてないものには、値段もつけられない': 'Inside, yes. Catching onto that? You’ve got a head for business, Chiya. …Thing is, the world trusts the tag more than what’s underneath. Without a name on it, you can’t even put a price on it.',
    'くだらねぇな': 'What a load of crap.',
    'くだらないと思えるうちは幸せだよ。紙一枚に泣かされたことがないってことだからね': 'Enjoy thinking that while you can. Means a single sheet of paper has never made you cry.',
    '鴨下の笑顔は変わらなかった。': 'Kamoshita’s smile doesn’t waver.',
    'ところで千夜ちゃん。君、自分の名前がどこに登録されてるか知ってるかい？': 'By the way, Chiya… do you know where your own name is registered?',
    '……仕事と関係ねぇだろ': '…That’s got nothing to do with the job.',
    'そうとも。関係ない話だから、ただで聞いてるんだよ。仕事なら料金をいただかなくちゃ': 'Quite right. That’s why I’m asking for free. If it were business, I’d have to charge.',
    '回りくどいんだよ': 'You talk in circles.',
    'いやあ、商売人ってのはね、相手が何を知らないかを知るのが仕事なのさ。……安心しなよ。君の値段をつけようって話じゃない。まだね': 'Ah, well—a merchant’s real job is knowing what the other person doesn’t. …Relax. I’m not putting a price tag on you. Not yet, anyway.',
    '千夜は受領済みの伝票を奪うように受け取った。': 'Chiya snatches the stamped receipt from his hand.',
    '婆さんによろしく。上物の件、今週中に頼むって伝えておくれ': 'Give Otatsu my best. Tell her I’ll need that prime stock by the end of the week.',
    '自分で言えよ': 'Tell her yourself.',
    '君には運ぶ仕事があるだろう？　働けるうちが花だよ。……ま、婆さんには昔から頭が上がらなくてね': 'You’re the courier, aren’t you? Best to work while you can. …Besides, I’ve never been any match for that old woman.',
    '嘘くせぇ': 'Like hell you aren’t.',
    'はは。そこは信じてくれてもいいんだけどなぁ': 'Haha. You could give me the benefit of the doubt on that one.',

    // --- Akari Dialogue ---
    'あかりはラジオを抱き直した。「ねえ、千夜。……もう少しだけ、ここにいてもいい？」': 'Akari hugs the radio closer. “Hey, Chiya… is it okay if we stay here just a little longer?”',
    '雨が細くなっていた。青白い蛍光灯の下、セーラー服の少女が一人、古いラジオを胸に抱えている。雑音に埋もれた歌声を、少女は懸命に聴こうとしていた。': 'The rain has thinned to a drizzle. Beneath the pale lamp, a girl in a sailor uniform clutches an old radio to her chest, straining to catch a song buried in static.',
    '……こんな時間に、何してんだ': '…What’re you doing out here this late?',
    'あ、びっくりした。……ねえ、このラジオ、聴こえる？　Re:naの歌が流れてるの。さっきまで、もう少しちゃんと入ってたんだけど……': 'Oh—you scared me. …Hey, can you hear it? Re:na’s singing on the radio. It was coming in a little clearer just a minute ago…',
    '……Re:naって、さっき屋台でも言ってたな': '…Re:na? They mentioned her at the ramen stall earlier.',
    '……よく分かんねぇな': '…Can’t really make it out.',
    'そっか。ここ、少しだけ電波が届くの。だから、いつも探してるんだ。いちばんよく聴こえる場所': 'Oh. A tiny bit of signal reaches this spot. So I’m always hunting for the place where it comes in clearest.',
    '……あれ。また音が小さくなった。つまみは動かしてないのに': '…Huh? It got quiet again. I didn’t even touch the dial.',
    '……電波だけじゃねぇだろ。電池もへたってんじゃねぇの': '…Not just the signal. Sounds like your battery’s dying too.',
    'えっ、電池？　電波が悪いんだとばっかり……。でも替えなんて持ってないよ': 'Wait, the battery? I thought it was just bad reception… I don’t have a spare, though.',
    '試さなきゃ分かんねぇけどな': 'Won’t know unless you swap it.',
    'そんなに聴きてぇのか': 'You want to hear it that badly?',
    'うん。……向こうで歌ってる人の声が、ここまで来るんだよ。すごくない？': 'Yeah. …Someone’s singing all the way over there, and her voice reaches all the way down here. Isn’t that amazing?',
    '千夜は青白い蛍光灯を見上げる。': 'Chiya looks up at the pale fluorescent lamp.',
    '鴨下の壁に貼られた地図には、外へ続く赤い線があった。紙の上では、あんなに簡単そうだった。': 'On the map pinned to Kamoshita’s wall, a red road led straight out of here. It looked so simple on paper.',
    'ねえ、あなた、この辺の人？': 'Hey… do you live around here?',
    '見た通り': 'Obviously.',
    'そっか。……私は、あかり。あかりっていうの': 'Oh. …I’m Akari. My name’s Akari.',
    '……千夜': '…Chiya.',
    '千夜。夜が入ってるんだ。……いい名前だね': 'Chiya… “a thousand nights.” That’s a lovely name.',
    '普通だろ': 'It’s just a normal name.',
    'そうかな。私は好き。……あ、ごめん。初めて会ったのに、勝手なこと言って': 'You think so? I like it. …Oh, sorry. We just met, and here I am rambling.',
    '雨粒が蛍光灯を横切った。': 'Raindrops drift across the fluorescent glow.',
    '……濡れるぞ': '…You’re gonna get soaked.',
    'うん。もうちょっとだけ。歌が終わるまで、ここにいたいの': 'Yeah. Just a little longer. I want to stay until the song finishes.',

    // --- Item Events & Use Mode ---
    '飴を口に入れると、思っていたよりずっと甘かった。': 'She pops the candy into her mouth. It’s far sweeter than she expected.',
    '……食うか': '…Want one?',
    'え、いいの？': 'Wait—really?',
    '婆さんにもらった。別に、あたしが食わなきゃいけないもんじゃねぇし': 'Old lady gave it to me. Not like I have to eat it.',
    '……ありがと。なんだか、もらってばっかりだね': '…Thanks. Feels like I’m always taking things from you.',
    '別に。安もんだよ': 'Don’t sweat it. It’s cheap stuff.',
    'そういうことじゃないよ': 'That’s not what I mean.',
    'あかりは包み紙を丁寧に開き、飴を口に入れる。': 'Akari carefully unfolds the wrapper and slips the candy into her mouth.',
    '……甘い': '…Sweet.',
    '飴だからな': 'Well, it’s candy.',
    'うん。……なんか、久しぶり': 'Yeah. …Feels like it’s been a long time.',
    '……電池、替えてみるか': '…Wanna try swapping the battery?',
    'え、持ってるの？': 'Wait, you have one?',
    '屋台の親父に押しつけられた。使えるかは知らねぇぞ': 'The ramen guy dumped it on me. No idea if it’s still good.',
    'やってみたい。……だめだったら、ちゃんと返すから': 'I want to try. …If it doesn’t work, I’ll give it right back.',
    'いらねぇって。返されても困る': 'Keep it. What would I do with it?',
    '電池を交換すると雑音が一瞬途切れ、遠くから歌声が流れてきた。「空のない街でも、声はまだ遠くへ行ける――」': 'The new battery clicks in. Static breaks for a heartbeat, and a distant singing voice carries through: “Even in a city without a sky, a voice can still travel far—”',
    '……聴こえた。今、ちゃんと聴こえたよね？': '…I heard it. That came through clear just now, didn’t it?',
    '……ああ。ちょっとだけな': '…Yeah. Just a little.',
    'ちょっとでも、嬉しい。ありがとう、千夜': 'Even a little makes me happy. Thank you, Chiya.',
    'あかりの携帯ラジオ': "Akari's Pocket Radio",
    '歌声が細く途切れる。持っている乾電池を試せそうだ。': 'The singing breaks into a thin thread. The battery you’re carrying might fit.',
    '電池を交換する': 'Replace Battery',
    'そのままにする': 'Leave It',
    '……まずは、あいつに声をかけてみるか。': '…Should probably talk to her first.',
    '……ここで使うものじゃねぇな。': '…Not the place to use this.',

    // --- Register, Candy, Battery, Leg Puzzle ---
    '古い卓上レジ': 'Old Countertop Register',
    '小銭、紙片と飴玉のある引き出し': 'Drawer holding coins, a folded slip, and a piece of candy',
    '開いた古いレジ': 'Open old cash register',
    'レジの数字操作盤': 'Register numeric keypad',
    '小銭と折り畳まれた紙片。端には古い飴玉が一つ残っている。': 'Loose coins and a folded scrap of paper. One old candy rests in the corner.',
    '引き出しが、重い金属音を立てて開いた。': 'The drawer slides open with a heavy metallic clunk.',
    '使い込まれたキーには手垢が染みている。': 'Years of fingerprints stain the well-worn keys.',
    '中身を見る': 'Look Inside',
    '引き出しを閉じる': 'Close Drawer',
    '引き出しを開く': 'Open Drawer',
    '包み紙にくるまれた琥珀色の飴玉': 'Amber candy in a teal wrapper',
    '手元の飴玉': 'Amber Candy',
    '飴玉を手に入れた': 'Got Amber Candy',
    'さっき手に入れた飴玉が、包み紙の中で光っている。': 'The candy you took earlier catches the light inside its wrapper.',
    '持ち物に追加された。': 'Added to your items.',
    '古い乾電池': 'Old D-Cell Battery',
    '乾電池を手に入れた': 'Got Old Battery',
    '太ももの外装': 'Thigh Shell',
    '膝関節ユニット': 'Knee Joint',
    'すねの駆動部': 'Shin Actuator',
    '足首・足部': 'Ankle & Foot',
    '部品を選び、輪郭の対応する位置に置いてください。': 'Select a part and place it on the matching slot on the board.',
    '部品がかみ合い、義足はひとつの形になった。膝の関節が、かすかに音を立てる。': 'The parts lock together into a single prosthetic leg. The knee joint gives a faint mechanical click.',
    '義足の組み立て': 'Prosthetic Leg Assembly',
    '組み上がった義足': 'Assembled prosthetic leg',
    'クリニックへ戻る': 'Back to Clinic',
    '義足の輪郭が描かれた組み立て台': 'Assembly board with prosthetic leg outline',
    '部品': 'Parts',
    'ヒント': 'Hint',
    '部品の形が合わないようだ。': 'That part doesn’t seem to fit there.',
    '位置が違うようだ。もう一度試そう。': 'Wrong spot. Try placing it again.',

    // --- Interactive Object Inspector & Karaoke ---
    '琥珀色の飴玉': 'Amber Candy',
    'お辰が持たせた小さな飴玉。まだ包み紙にくるまっている。': 'A small candy from Otatsu’s shop, still twisted inside its wrapper.',
    '手書き伝票': 'Handwritten Slip',
    '表は菓子、裏には義体部品の内訳が書かれている。': 'Front: “Baby Castella — 1 Pack” delivery note. Flip it over to inspect the prosthetic parts list on the back.',
    '受領済み伝票': 'Stamped Receipt',
    '鴨下の受領印が押された薄い紙。': 'A thin slip stamped by Kamoshita. Proof the delivery is complete.',
    '人差し指ほどの小さな義指。何度も油を差した跡があり、金属の表面は部分的に磨り減っている。': 'A small prosthetic finger about index size. Stained with old oil, its metal worn smooth in places.',
    '青い虹彩の義眼が布の上に一つだけ置かれている。': 'A single prosthetic eye with a pale blue iris rests on the cloth.',
    '古いラジオ': 'Old Radio',
    '古いラジオのつまみは、回すたびに小さく引っかかる。': 'The old radio’s tuning knob catches slightly with every turn.',
    '人工皮膚の手': 'Synthetic Hand',
    '人間の手と見分けがつかないほど精巧な人工皮膚だ。爪の形まで丁寧に作られている。': 'Synthetic skin crafted so finely it’s indistinguishable from a real hand—even down to the cuticles.',
    '手首の内側には、機械的な接続端子が覗いている。どれほど人間に似せても、そこだけは機械のままだった。': 'Inside the wrist, mechanical connector pins sit exposed. No matter how human it looks, that part stays machine.',
    '夜霧の街角': 'Night Fog Corner',
    'ネオンの向こう側': 'Beyond the Neon',
    '帰らぬ灯': 'Unreturning Light',
    '停止しました': 'Stopped',
    '再生中': 'Playing',
    '再生終了': 'Finished',
    '001〜003から選んでください': 'Enter 001–003',
    '番号を入力してください': 'Enter track number',
    '001〜003を入力': 'Enter 001–003',
    '受領済': 'RECEIVED',
    '表を見る': 'View Front',
    '裏返す': 'Flip Over',
    '関節を動かす': 'Flex Joint',
    'つまみを回す': 'Turn Dial',
    '選曲ボタン': 'Play Track',
    '原寸': '100%',
    '包みを戻す': 'Re-wrap',
    '包みを開いて見る': 'Unwrap Candy',
    'ラジオの音を聴く': 'Listen to Radio',
    '依頼帳に記録した': 'Added to Notes',
    '手首の接続端子を確認した': 'Noted the wrist connector',
    '医療用保管箱を開いた': 'Opened the medical case',
    '人工皮膚の手を観察した': 'Examined the synthetic hand',
    '閉じた医療用保管箱': 'Closed medical storage case',
    '人工皮膚の手を観察': 'Inspect synthetic hand',
    '金属の留め具が小さく鳴った。': 'The metal clasps click open.',
    '人工皮膚の手が収められた開いた保管箱': 'Open case holding a synthetic hand',
    '柔らかな布の上に、人間のものと見まがう手が収められている。': 'Resting on soft cloth lies a hand you’d swear was human.',
    '古い画面には、光だらけの都市が映っている。': 'A city drowned in light flickers across the old CRT screen.',
    '開いた包み紙と飴玉': 'Unwrapped amber candy on teal foil',
    '品物': 'Item',
    ' / 検証版': ' / Review Build',
    '記録を読み込めませんでした': 'Could Not Load Save',
    '元の記録は変更していません。': 'Your original save data has not been modified.',
    'Ver.87の記録をコピーして試す': 'Copy Ver.87 Save',

    // --- Act / Exploration Descriptions & Dialogues ---
    '菓子の袋に見えるが、中には冷たい金属が収まっている。まず、お辰の話を聞こう。': 'Looks like a candy bag, but cold metal sits inside. Better talk to Otatsu first.',
    'ベビーカステラの紙袋と手書き伝票を受け取った。菓子にしては硬いものが袋の底で触れ合った。': 'Picked up the baby castella bag and delivery slip. Something far too hard for cake clinks at the bottom.',
    'ガラス瓶の底に、飴玉が残っている。砂糖が裸電球の光を返していた。': 'A few candies remain at the bottom of the glass jar, sugar catching the bare bulb’s glow.',
    '義指が小さく曲がる。朝には引っかかっていた関節が、今は滑らかに動いていた。お辰は得意そうな顔をしない。': 'The prosthetic finger curls slightly. The joint that caught this morning now moves smoothly. Otatsu doesn’t even look smug about it.',
    '鴨下なら、この指にも新しい番号を打つのだろう。お辰は前の持ち主の癖を残したまま直していた。同じ部品を扱っていても、二人の見ているものは違うらしい。': 'Kamoshita would stamp a fresh serial on a finger like this. Otatsu fixes it while leaving the last owner’s quirks intact. Same parts, two very different ways of seeing them.',
    '人差し指ほどの小さな義指。何度も油を差した跡があり、金属の表面は部分的に磨り減っている。新品にはない、人間の手に似た不揃いさがあった。': 'A small prosthetic finger, worn smooth where oil’s been worked in over the years. It has an uneven warmth you never see on factory-new parts.',
    '炭は小さくなったが、灰の下に赤い火が残っている。お辰は火箸で一度だけ灰を返した。': 'The charcoal’s shrunk, but red embers still breathe under the ash. Otatsu turns them once with the tongs.',
    '炭が赤く燃えている。お辰はこの火を消さない。店の客が途絶えても、修理の仕事は終わらないからだ。': 'Red coals glow steady. Otatsu never lets this fire go out—even when customers stop coming, repair work never ends.',
    '奥の作業場には、瓶や工具が青い明かりの下に並んでいる。油を拭った布が一枚、戸口に掛けられていた。店先の甘い匂いは、ここまでは届かない。': 'Jars and tools line the back workshop under a cold blue bulb. An oil-stained rag hangs by the doorway. The sweet smell from the shopfront doesn’t reach back here.',
    '路地に面した赤い提灯が、熱い湯気に揺れている。煤けた紙の継ぎ目から灯りが漏れ、雨に濡れた壁をぼんやり染めていた。': 'A red paper lantern facing the alley sways in the rising steam. Warm light leaks through sooty seams, softly staining the rain-slicked wall.',
    'カウンターに生けられた小さな花。花弁の端は乾きかけているのに、水だけは新しい。誰かが今夜も替えたのだろう。': 'Small flowers in a glass on the counter. The petal edges are starting to curl, yet the water’s fresh—someone changed it again tonight.',
    '鴨下の背後には、青い灯りの残る倉庫の奥が続いている。積まれた木箱には番号しかなく、何が入っているのかは書かれていない。向こうで金属の触れ合う音がした。': 'Behind Kamoshita, the warehouse stretches back into dim blue light. Stacked crates carry only serial numbers—no contents listed. Somewhere deeper inside, metal clinks against metal.',
    '湯気の立つ醤油ラーメン。マサルに何を言われるか分からない。': 'Steaming soy-sauce ramen. No telling what Masaru’ll say if she touches it uninvited.',
    '丼の中で醤油色のスープが揺れている。千夜は箸を取ると、しばらく喋らずに食べ続けた。マサルはそれを急かさない。': 'Dark soy broth ripples in the bowl. Chiya picks up her chopsticks and eats in silence for a while. Masaru doesn’t rush her.',
    '……いただきます': '…Thanks for the food.',
    '……ああ': '…Yeah.',
    '空の丼には、まだ醤油の香りが残っていた。': 'The empty bowl still holds the warm scent of soy broth.',
    '……今夜の特集は、Re:na。新曲からお届けします……空のない街でも、声はまだ遠くへ行ける――': '“…Tonight’s feature: Re:na, starting with her latest single… Even in a city without a sky, a voice can still travel far—”',
    '……何だよ、いいところで': '…Aw, right at the good part.',
    '聴いてたのか': 'You were listening?',
    '別に。勝手に切れただけだろ': 'Not really. Just cut out on its own.',
    'そりゃ悪かったな。ラジオに言っとく': 'My bad. I’ll have a word with the radio.',
    '……ラジオが気になるのか。さっきから妙に見てるな': '…Something wrong with the radio? Been staring at it.',
    '音、途中で切れただろ。電池か？': 'It cut out earlier. Dead battery?',
    'こいつは配線が怪しい。……替えの乾電池なら、横の箱に一本転がってるがな': 'Wiring’s shot on this one. …There’s a spare D-cell rolling around in that box over there, though.',
    '使わねぇのかよ': 'You don’t use it?',
    'このラジオには合わねぇ。捨てるのも面倒でな': 'Wrong size for this set. Too much hassle to throw out.',
    'ラジオの隣に古い乾電池が転がっている。表面の文字はほとんど消えているが、まだ使えるようだった。': 'An old D-cell battery lies beside the radio. The label’s nearly rubbed off, but it looks like it still holds a charge.',
    'これ、まだ使えんのか': 'Still got juice in it?',
    'たぶんな。うちのラジオにゃ合わねぇ': 'Probably. Doesn’t fit mine anyway.',
    '捨てりゃいいだろ': 'Why not toss it?',
    '婆さんに聞かせてやりてぇ台詞だな。持ってけ': 'Would love to hear you say that to the old lady. Take it.',
    '古いラジオから、途切れ途切れに街のニュースが聞こえてくる。替えの乾電池は、もうポケットの中にある。': 'Snippets of city news crackle from the old radio. The spare battery is already in your pocket.',
    '古いラジオから、途切れ途切れに街のニュースが聞こえてくる。': 'Snippets of city news crackle in and out from the old radio.',
    '化粧は顔を飾るためだけのものではない。この店では、疲れていない顔を作るためにも使うのだろう。': 'Makeup isn’t just for looking pretty. In a bar like this, it’s how you build a face that doesn’t look tired.',
    '使いかけの口紅が何本も並んでいる。色は違うのに、どれも同じくらい減っていた。': 'Half-used lipsticks sit in a row. Different shades, yet every single one is worn down to the same nub.',
    'Re:na。さっき屋台のラジオで聞いた名前だ。声は雑音に隠れていたのに、顔だけはこんなにはっきり見える。': 'Re:na—the name from the radio at the stall. Her voice was buried in static, yet her face shines down crystal clear.',
    '壁の女は欠点のない顔で笑っている。街のどこにもいない種類の人間に見えた。': 'The woman on the wall smiles with a flawless face—the kind of person you never see anywhere in these alleys.',
    '声帯チップ交換、48,000。顔面皮膜補正、72,000。感情波安定化補助、15,000。分割払いの利息についても細かな字で書かれている。': 'Vocal chip swap: 48,000. Facial dermal graft: 72,000. Affect-wave stabilizer: 15,000. Tiny fine print spells out installment interest rates.',
    '声帯チップ交換、48,000。顔面皮膜補正、72,000。感情波安定化補助、15,000。分割払いの利息についても細かな字で書かれている。 ミコ姐は口紅で顔を作っていた。ここでは顔そのものを作り替える。': 'Vocal chip swap: 48,000. Facial dermal graft: 72,000. Affect-wave stabilizer: 15,000. Tiny fine print spells out installment interest rates. Miko puts on a face with lipstick; in here, they replace the whole thing.',
    '部品が組み上がった義足が、棚の明かりを受けている。膝の関節は静かに収まっていた。': 'The newly assembled prosthetic leg catches the shelf light, its knee joint resting cleanly in place.',
    '机に古い記録が重ねられている。名前の部分には紙が被せてあった。千夜は誰のものか確かめずに離れた。': 'Old charts are stacked on the desk, slips of paper covering the names. Chiya steps back without peeking.',
    '「……そこは見せもんじゃない。人の身体のことは、本人が話すまで知らん顔をしてやれ」': '“…Not for display. Leave other people’s bodies alone until they choose to tell you.”',
    '金属に刻まれた番号を削り、新しい番号を打つための機械。床には細かな削り屑が落ちている。昨日までの名前を消し、新しい名前を与える仕事だ。': 'A machine built to grind off old serial numbers and punch in new ones. Fine metal shavings dust the floor. Erasing yesterday’s name to mint a new one.',
    '壁には古い都市地図が貼られている。鼬窟は地図の端に小さく描かれていた。外の都市まで道路が伸びている。紙の上では、どこへ行くのも簡単そうだった。': 'An old city map hangs on the wall. Itachikutsu is just a cramped smudge at the margin, with roads stretching toward the outer city. On paper, going anywhere looks easy.',
    '青い虹彩の義眼が布の上に一つだけ置かれている。昔は何を見ていた目なのだろう。': 'A single prosthetic eye with a pale blue iris rests on the cloth. What did it used to look at?',
    '青い虹彩の義眼が布の上に一つだけ置かれている。昔は何を見ていた目なのだろう。 この目にも前の持ち主の癖が残っているのだろうか。': 'A single prosthetic eye with a pale blue iris rests on the cloth. What did it used to look at? Does this eye still hold onto its last owner’s habits too?',
    'ベンチの木材が、誰かの重みを受けて小さく軋んでいる。': 'The damp wooden slats give a soft creak under someone’s weight.',
    '古い木の表面には雨が細い筋を作っている。誰かが座るたびに軋みそうなベンチだった。': 'Rain draws thin silver streaks down the weathered wood. Looks like it’d creak the second anyone sat down.',
    '少女はラジオに耳を澄ませている。先に声をかけた方がよさそうだ。': 'The girl is listening closely to her radio. Better speak to her first.',
    'つまみの周りは擦り減り、裏蓋には何度も開け閉めした跡がある。つまみは動いていないのに音が痩せ、歌声が消えかける。電池も弱っているのかもしれない。': 'The dial is worn smooth, and the battery cover is scarred from being pried open too many times. Even untouched, the sound thins until the singing nearly vanishes. The battery must be dying.',
    '義眼について記録した': 'Noted the prosthetic eye',
    '義指について記録した': 'Noted the prosthetic finger',
    '再刻印装置について記録した': 'Noted the re-stamping unit',
    '都市地図について記録した': 'Noted the city map',
    '料金表について記録した': 'Noted the clinic price list',

    // --- Items & Inventory ---
    'ベビーカステラの紙袋': 'Baby Castella Bag',
    '「ベビーカステラ」と印刷された紙袋。金属がかすかに鳴る。': 'A yellow bag printed “Baby Castella.” Cold metal clinks faintly inside.',
    'マサルの屋台でもらった替えの乾電池。まだ使えそうだ。小型のラジオなどに入れられる。': 'A spare D-cell battery from Masaru’s stall. Still holds a charge—should fit a small radio.',
    '品物を選ぶと、調べたり使ったりできる。': 'Select an item to examine or use it.',
    'ポケットには何も入っていない。': 'Your pockets are empty.',
    '誰かに渡す': 'Give to Someone',
    '使う': 'Use',
    '食べる': 'Eat',
    '持ち物へ戻る': 'Back to Items',
    '公園のラジオに使えそうだ。': 'Might work on the radio in the park.',
    '誰かに渡せるかもしれない。': 'Maybe someone would want this.',

    // --- Re:na Song Lyrics ---
    'ガラスの夜に踊れ': 'Dance in the Glass Night',
    '作詞・作曲：Re:na': 'Words & Music: Re:na',
    '割れたショーウィンドウにネオンが散って笑う。\nひび割れた未来でも、今は眩しすぎて。\n触れたら切れる光の粒、指先から零れてもいい。\n壊れるほどに、自由を信じたい。': 'Neon shatters and laughs across the cracked display glass.\nEven a fractured future burns too bright tonight.\nShards of light sharp to the touch—let them slip from my fingertips.\nEnough to break me, I still want to believe in being free.',
    'ガラスの夜に踊れ。砕けるまで構わない。\n痛みより強いリズム、この瞬間だけ生きたい。\nガラスの夜に踊れ。夢が血に変わるまで、\n声を枯らし叫んで、光の中で消えたい。': 'Dance in the glass night—I don’t care if we shatter.\nA pulse louder than pain; let me live just for this heartbeat.\nDance in the glass night, till every dream turns to blood.\nScream my throat raw, and vanish inside the light.',
    '流れるテールライトが星座みたいに繋がる。\n止まらない心拍を、街に刻みつけて。\n触れたら消える泡のように、永遠は望まなくていい。\n壊れるほどに、輝きを選びたい。': 'Drifting taillights link like constellations in the dark,\nCarving an unstoppable pulse into the city streets.\nLike foam that fades on contact—I don’t need forever.\nEven if it breaks me, I’ll choose the glow.',
    '眠らない街で、誰かを探す。\n届かない光でも、触れたいと願う。\n──砕けてもいい、光の中で踊るだけ。': 'Searching for someone in a city that never sleeps,\nReaching for a light I know I’ll never hold.\n—Let it shatter; all we do is dance inside the glow.',

    // --- Journal / Quest Modal ---
    'お辰の話を聞く': 'Talk to Otatsu',
    '紙袋と伝票を受け取る': 'Take the bag & slip',
    '鴨下の倉庫へ届ける': "Deliver to Kamoshita's",
    '受領伝票を持ち帰る': 'Bring back the receipt',
    'お辰に受領伝票を返す': 'Return the receipt to Otatsu',
    '今日の仕事は終わった': "Today's shift is done",
    '駄菓子屋の店主は、何か仕事を用意しているようだ。': 'The candy shop owner looks like she has an errand for you.',
    '店先に用意された荷物を確かめよう。': 'Check the parcel waiting on the counter.',
    '倉庫の主人なら荷物の行き先を知っている。': 'The warehouse boss is expecting the delivery.',
    '受領印のある伝票を、お辰に見せよう。': 'Show the stamped receipt to Otatsu back at the shop.',
    '仕事はひと区切り。まだ街を歩いてもいい。': 'Work’s wrapped up for now. You can still wander the alleys.',
    '鴨下への届け物': 'Delivery to Kamoshita',
    'お辰への配達報告': 'Reported back to Otatsu',
    '現在の目的': 'Current Objective',
    '次の行動のヒント': 'Hint',
    '完了': 'Done',
    '未完了': 'Pending',
    '完了した依頼': 'Completed Jobs',
    '見聞きしたこと': 'Things Seen & Heard',
    'まだ何も書かれていない。': 'Nothing written down yet.',
    'お辰は古い義指を直している': 'Otatsu still repairs old prosthetic fingers',
    '紙袋の中身は菓子ではない': 'The candy bag isn’t carrying candy',
    '屋台でRe:naの歌が流れた': 'Heard Re:na on the stall radio',
    'マサルにラーメンをごちそうになった': 'Masaru slid over a bowl of ramen',
    '〈白露〉では笑顔も仕事になる': 'At Shiratsuyu, even a smile is part of the job',
    'Re:naのポスターを見た': 'Saw Re:na’s poster on the wall',
    '身体を変えるには高い金がかかる': 'Changing a body costs steep money',
    '再刻印装置は識別番号を変える': 'The re-stamping unit overwrites serial numbers',
    '外の都市と鼬窟を結ぶ道を見た': 'Saw the road linking Itachikutsu to the outer city',
    '公園の青白い蛍光灯': 'The pale fluorescent lamp in the park',
    '公園であかりと出会った': 'Met Akari in the small park',
    'あかりのラジオは電池が弱っているらしい': 'Akari’s pocket radio is low on battery',
    'マサルの屋台には替えの電池がある': 'There’s a spare battery at Masaru’s stall',
    'マサルから替えの電池をもらった': 'Got a spare battery from Masaru',
    'あかりのラジオを直した': 'Fixed Akari’s pocket radio',
    'あかりに飴玉を渡した': 'Gave Akari the amber candy',
    'ENDING A「解体」を見届けた': 'Witnessed ENDING A: “Disassembly”',
    'ENDING B「ありふれた日々」を見届けた': 'Witnessed ENDING B: “Ordinary Days”',

    // --- Endings & Recollection ---
    '解体': 'Disassembly',
    'ありふれた日々': 'Ordinary Days',
    '解体台の前で、千夜は小さな金属の指関節を見つめていた。': 'Standing before the disassembly bench, Chiya stares down at a small metal finger joint.',
    '天井には三つの裸電球。冷たい白光がコンクリートの壁を照らし、湿った空気には鉄と薬品の臭気が漂っている。台の上には分解途中の義体が横たわり、剥き出しになった人工筋肉から透明な潤滑液が滴っていた。': 'Three bare bulbs hang overhead. Cold white light washes over concrete walls while iron and chemical fumes hang in the damp air. A half-stripped prosthetic frame lies on the table, clear lubricant dripping from exposed synthetic muscle.',
    '先ほどまで、その指は誰かの身体に繋がっていた。\n千夜が手の中の部品を傾けると、磨かれた爪の表面に自分の顔がかすかに映る。額に張りついた髪も、油に汚れた頬も、歪んだ金属の中ではひどく曖昧だった。': 'Minutes ago, that finger belonged to somebody’s body.\nWhen Chiya tilts the part in her palm, her own reflection blurs faintly across the polished nail—hair plastered to her forehead, a smudge of oil on her cheek, indistinct inside warped metal.',
    '背後では年配の作業員が、外した部品を仕分けている。\n《都市流通》《部品再生》《処分待ち》\n金属片が箱の底に落ちるたび、乾いた響きが室内を渡った。壁際の端末には、短い文字列が並んでいる。': 'Behind her, an older worker sorts the stripped pieces.\n[CITY CIRCULATION]  [REFURBISH]  [SCRAP]\nEach time a piece hits the bottom of a crate, a dry clatter echoes across the room. On the wall terminal, brief tags scroll past.',
    '《適合B級》《再刻印可》《識別痕なし》\n最後の項目に、千夜の視線が留まった。\n識別痕なし。\nかつて誰のものだったのか、それを知る手がかりはもう残されていない。名前を失った部品は、いずれ別の身体に組み込まれ、また誰かの指として動き始めるのだろう。': '[GRADE-B FIT]  [RE-STAMPABLE]  [NO ID TRACE]\nChiya’s eyes stop on the last line.\nNo ID trace.\nNothing left to say whose hand it once was. Stripped of its name, it’ll be fitted onto someone else soon enough, curling around some stranger’s life.',
    '千夜は金属の爪を、親指の腹でそっと撫でた。\nそのとき、背後の扉がわずかに開いた。隙間から赤い光が差し込み、床に細長い筋を描く。戸口にはお辰が立っていた。': 'Chiya runs the pad of her thumb gently over the metal nail.\nBehind her, the door slides open a crack. Red light spills across the concrete in a thin blade. Otatsu stands in the doorway.',
    '「……どうだい。少しは目が慣れたかね」\n千夜は振り返らず、手元の部品を眺めたまま答える。\n「……まだ、よく見えねぇ」\nお辰は小さく鼻を鳴らした。笑ったようにも、ため息をついたようにも聞こえた。\n「それでいいのさ。慣れるんじゃないよ。慣れたら壊れる」': '“…Well? Eyes adjusting yet?”\nChiya doesn’t turn, keeping her gaze on the part in her hand.\n“…Still can’t see it clear.”\nOtatsu lets out a small sound through her nose—half chuckle, half sigh.\n“Good. Don’t get used to it. The day you get used to it is the day you break.”',
    '年老いた声が、金属の匂いの中に静かに沈んだ。お辰は台の上に残された義体へ目を向けた。その皺の深い顔には、いつもの商売人めいた笑みがない。\n「どれだけ綺麗に磨いたってね、誰かの一部だったことまで消しちゃいけないよ」': 'Her weathered voice settles quietly into the smell of iron. Otatsu looks at the frame resting on the table, her usual merchant’s grin gone from her lined face.\n“No matter how clean you polish a thing, you never wipe away the fact that it used to be part of somebody.”',
    '千夜は答えず、手の中の指関節をもう一度傾けた。爪の縁に残された小さな傷が、白い光を受けて浮かび上がった。': 'Chiya says nothing. She tilts the finger joint one more time. Along the rim of the nail, a tiny old scratch catches the white light.',
    'マサルの屋台には、まだ明かりが灯っていた。\n雨上がりの路地を抜け、千夜と暁里が暖簾をくぐる。煮立ったスープの匂いが湿った空気に混じり、冷えた頬を撫でた。鍋の前に立っていたマサルは、二人の顔を交互に見て、わずかに眉を上げる。': 'The lantern at Masaru’s stall is still lit.\nCutting through the rain-washed alley, Chiya and Akari duck under the curtain. The scent of simmering broth rises into the damp air, warming their chilled cheeks. Standing by the pot, Masaru glances from one face to the other and lifts an eyebrow.',
    '「……おいおい、今日は連れがいるのか」\n「醤油、二つ」\n千夜が短く告げると、マサルは呆れたように鼻を鳴らした。\n「聞いちゃいねぇな。まあいい、そこ座ってろ」\n暁里が小さく笑う。千夜は構わずカウンターに腰を下ろし、濡れた袖口を払った。': '“…Hey now. Brought company tonight?”\n“Two soy ramens.”\nMasaru huffs in mild disbelief.\n“Didn’t even answer me. Fine—sit down.”\nAkari lets out a quiet laugh. Chiya ignores them both, taking a stool and shaking rain off her sleeve.',
    'マサルはそれ以上何も聞かず、鍋に向き直った。湯の中で麺がほぐれ、白い湯気が裸電球の光を曇らせる。義手が鍋の縁に触れるたび、かすかな金属の響きがした。やがて、二杯のラーメンが並んだ。': 'Masaru asks nothing else and turns back to the pot. Noodles loosen in the boiling water, white steam fogging the bare bulb. Whenever his prosthetic hand brushes the rim, it gives a faint metallic tap. Before long, two bowls sit side by side.',
    '千夜はさっさと箸を割り、麺をすすり始める。暁里は丼から立ちのぼる湯気を眺め、それから隣の横顔に目を向けた。\n「……何だよ。食わねぇのか」\n「ううん、食べる」\n暁里も箸を取った。熱い麺を少しずつ口に運ぶと、目元がふわりと緩む。': 'Chiya snaps her chopsticks apart and digs right in. Akari watches the steam curl up from her bowl, then glances at the profile beside her.\n“…What. You gonna eat or what?”\n“No, I am.”\nAkari picks up her chopsticks too. After a careful mouthful of hot noodles, the corners of her eyes soften.',
    '「……おいしい。あったかいね」\n「そりゃ、ラーメンだからな」\n暁里は小さく笑った。千夜は何も言わず、残った麺をすすった。': '“…It’s good. So warm.”\n“Well, yeah. It’s ramen.”\nAkari laughs softly. Chiya says nothing and goes back to her bowl.',
    'カウンターの端には、古い携帯ラジオが置かれている。さっきまで流れていたRe:naの歌は、もう聞こえない。今は鍋の煮える気配と、ときおり触れ合う食器の響きばかりが、狭い屋台を満たしていた。': 'At the end of the counter sits the old pocket radio. Re:na’s song is over now. Only the gentle boil of the pot and the occasional clink of bowls fill the narrow stall.',
    '暁里はラジオに一度だけ目をやると、再び千夜の方を向いた。\n「……ねえ、また来てもいいかな。こうして、二人で」\n千夜は麺をすすり、ゆっくりと飲み込んだ。\n「……好きにしろよ。別に、減るもんじゃねぇし」\n暁里は一瞬きょとんとして、それから嬉しそうに笑った。': 'Akari glances once at the radio, then turns back to Chiya.\n“…Hey, can we come back sometime? Just the two of us, like this?”\nChiya finishes her mouthful and swallows slowly.\n“…Do whatever you want. Not like it costs me anything.”\nAkari blinks in surprise, then breaks into a bright smile.',
    '頭上の裸電球が、二人の横顔を橙色に照らしていた。路地の向こうでは誰かが怒鳴り、古い配管からは相変わらず水が滴っている。': 'Overhead, the bare bulb bathes their faces in warm amber light. Somewhere down the alley somebody shouts, and water keeps dripping steadily from the old pipes.',
    '届け物の報告を終えた': 'Delivery Reported',
    '奥の部屋で、解体が始まる。': 'Disassembly begins in the back room.',
    'お辰は作業場の方へちらりと目を向けた。': 'Otatsu glances briefly toward the workshop.',
    '奥の解体室へ行く': 'Go to Disassembly Room',
    'まだ街を歩く': 'Walk the Alleys',
    '“解体”の作業が始まる合図だった。お辰は視線を上げずに言う。': 'That was the cue—disassembly was starting. Otatsu speaks without looking up.',
    '行ってみな。見習いなら、目で覚えな。': 'Go take a look. An apprentice learns with her eyes.',
    '千夜は無言でうなずき、奥の部屋へ向かう。提灯の赤が背に映り、扉の隙間で揺れた。一歩、闇に吸い込まれる。': 'Chiya nods silently and walks toward the back room. Red lantern light flickers across her back through the crack in the door. One step, and the dark takes her in.',
    'あかりは、もう音のしないラジオを大切そうに抱えている。': 'Akari cradles the silent radio carefully in her arms.',
    'ラーメンに誘う': 'Invite her for ramen',
    'もう少し街を歩く': 'Walk the alleys a bit more',
    '……腹、減ったな。ラーメンでも食うか。おごってやるよ': '…I’m starving. Wanna grab ramen? My treat.',
    'えっ、いいの？　会ったばかりなのに、悪いよ': 'Wait—really? We just met, I couldn’t—',
    '別に。嫌ならいいけど': 'Whatever. Forget it if you don’t want to.',
    '嫌じゃない！　……じゃあ、お言葉に甘えちゃおうかな': 'I do want to! …Okay, I’ll take you up on it.',
    'ラジオから流れていた歌が終わっても、あかりはしばらく黙っていた。千夜がラーメンに誘うと、あかりは弾むように立ち上がった。二人は濡れた路地を、マサルの屋台へ向かって歩き出す。': 'Even after the song fades out, Akari sits quietly for a while. When Chiya invites her for ramen, she springs to her feet. Together, they set off down the rain-wet alley toward Masaru’s stall.',
    '一度見届けた結末を読み返せる。': 'Revisit any ending you have already witnessed.',
    '読み返す ›': 'Replay ›',
    '未到達の結末': 'Locked Ending',
    '？？？': '???',
    'まだ記録されていない': 'Not yet witnessed',
    '残りのエンディングをスキップ': 'Skip remaining ending pages',
    'スチル準備中': 'Still image',
    '回想一覧へ': 'Back to Gallery',
    '街へ戻る': 'Return to Map',

    // --- Save / Load / Reset ---
    '記録を残した': 'Progress Saved',
    '街を歩いた道と、交わした言葉をこのブラウザに保存した。': 'The paths you walked and the words spoken have been saved in this browser.',
    '次はタイトルの「続きから」で再開できる。': 'Choose “Continue” on the title screen next time to resume.',
    '保存データがありません': 'No Save Data Found',
    '読み込めるVer.3.0の記録がありません。': 'No compatible Ver.3.0 save record was found in this browser.',
    'はじめから': 'Start Over',
    'Ver.3.0の現在の進行が失われます。やり直しますか？　以前の試作版の保存データは残ります。': 'Current Ver.3.0 progress will be lost. Start from the beginning? Older prototype saves will remain untouched.',
    'やめる': 'Cancel',

    // --- Outer Shell (index.html, whole-canvas.js, pwa-manager.js) ---
    '◆ 全画面でのプレイ推奨': '◆ Fullscreen recommended',
    'アプリとしてインストール': 'Install App',
    'セーブデータ引継ぎ': 'Transfer Save',
    '横画面でのプレイをおすすめします': 'Landscape mode recommended',
    '端末を横向きにすると、画面いっぱいに見やすく快適にプレイできます。': 'Rotate your device sideways for the clearest, full-size experience.',
    '端末を横向きにしてください': 'Please rotate your device to landscape',
    '横画面・全画面で快適にプレイできます。': 'Play comfortably in landscape fullscreen.',
    'このまま続ける': 'Continue anyway',
    '全体': 'Fit',
    'オフライン動作中（キャッシュ使用）': 'Offline Mode (Cached)',
    '◆ 新しいバージョンが利用可能です（セーブデータは維持されます）': '◆ A new version is ready (save data is preserved)',
    '今すぐ更新': 'Update Now',
    'あとで': 'Later',
    '更新中...': 'Updating...',
    '大画面（全画面）でプレイする方法': 'How to Play in Fullscreen',
    'iPhone / iPad のブラウザーではボタンからの全画面切替に対応していないため、ホーム画面に追加して起動するとアドレスバーなしの大画面でプレイできます。': 'iPhone and iPad browsers do not support button-triggered fullscreen. Add the game to your Home Screen to play without the address bar.',
    '画面下の共有ボタン（□↑）をタップ': 'Tap the Share button (□↑) in Safari',
    '「ホーム画面に追加」を選択して追加': 'Choose “Add to Home Screen” and tap Add',
    'ホーム画面の「鼬窟」アイコンから起動': 'Launch from the “Itachikutsu” icon on your Home Screen',
    'このまま通常表示でプレイを続けることもできます。': 'You can also keep playing in regular browser view.',
    '閉じてプレイを続ける': 'Close & Keep Playing',
    'セーブデータの引継ぎ・バックアップ': 'Save Data Backup & Transfer',
    '進行状況・エンディング解放・音量や文字設定をまとめて書き出し／復元できます。iPhone の Safari とホーム画面アプリ間のデータ移行にも使えます。': 'Export or restore your progress, unlocked endings, audio, and text preferences. Useful for moving saves between iPhone Safari and the Home Screen app.',
    '書き出したバックアップ内容がここに表示されます。復元時はバックアップ文字列を貼り付けてください。': 'Exported backup text appears here. To restore, paste your backup text and tap Restore.',
    'JSON保存': 'Save JSON',
    'コピー': 'Copy',
    'ファイル読込': 'Load File',
    '貼り付けから復元': 'Restore Text',
    '全画面表示を解除': 'Exit Fullscreen',
    '全画面表示に切り替え（全画面でのプレイ推奨）': 'Switch to Fullscreen (Recommended)',
    '全画面表示に切り替え': 'Switch to Fullscreen',
    '全画面表示の解除に失敗しました。ESCキーでも解除できます。': 'Could not exit fullscreen. You can also press ESC.',
    'ホーム画面のWebアプリとして大画面表示中です。': 'Running in full Home Screen Web App mode.',
    'お使いのブラウザーは全画面表示に対応していません。通常表示のままプレイできます。': 'Fullscreen is not supported in this browser. You can play normally.',
    'この環境では全画面表示を開始できませんでした。通常表示のままプレイできます。': 'Could not enter fullscreen here. You can keep playing normally.',
    '全画面表示に切り替えられませんでした。通常表示のままプレイできます。': 'Could not toggle fullscreen. You can keep playing normally.',
    'アプリのインストールを開始しました。ホーム画面から起動できます。': 'Installation started. You can launch from your Home Screen.',
    '「鼬窟」をアプリとしてインストールしました。': 'Itachikutsu has been installed as an app.',
    'オフライン準備：端末容量制限のため一部のみ保存': 'Offline cache: partially saved (storage limit)',
    'オフラインプレイ準備完了': 'Ready for offline play',
    '保存されたセーブデータはまだありません。読み込み欄にバックアップを貼り付けて復元できます。': 'No saved data found yet. Paste a backup above to restore.',
    '保存領域の読み込みに失敗しました。': 'Could not read browser storage.',
    '書き出せるセーブデータがありません。': 'No save data to export.',
    'セーブデータをファイルに書き出しました。': 'Save data exported to a JSON file.',
    '書き出しに失敗しました。': 'Export failed.',
    'コピーできるセーブデータがありません。': 'No save data to copy.',
    'バックアップ文字列をコピーしました。': 'Backup text copied to clipboard.',
    'コピーできませんでした。テキスト欄から手動でコピーしてください。': 'Could not copy automatically. Please copy from the box manually.',
    '形式が正しくないため読み込めませんでした。正しいバックアップ内容を確認してください。': 'Invalid backup format. Please check the pasted text.',
    '選択したファイルを読み込めませんでした。': 'Could not read the selected backup file.',
    'iPhone / iPad にアプリとして追加': 'Add to Home Screen (iPhone / iPad)',
    'アプリとしてインストールする方法': 'How to Install as an App',
  };

  function getLang() {
    return currentLang;
  }

  function applyDocumentLang(doc) {
    if (!doc || !doc.documentElement) return;
    doc.documentElement.lang = currentLang;
    doc.documentElement.setAttribute('data-lang', currentLang);
    if (doc.title) {
      doc.title = currentLang === 'en' ? EN['鼬窟 ― 千夜のある一日 ―'] : '鼬窟 ― 千夜のある一日 ―';
    }
  }

  function notify(broadcast = true) {
    if (win && win.document) applyDocumentLang(win.document);
    for (const cb of listeners) {
      try {
        cb(currentLang);
      } catch {
        // Ignore subscriber errors.
      }
    }
    if (!broadcast || !win) return;
    try {
      if (win.parent && win.parent !== win) {
        win.parent.postMessage({ type: 'itachikutsu-lang-change', lang: currentLang }, win.location.origin);
      }
      const frame = win.document && win.document.getElementById('game-frame');
      if (frame && frame.contentWindow) {
        frame.contentWindow.postMessage({ type: 'itachikutsu-lang-change', lang: currentLang }, win.location.origin);
      }
    } catch {
      // Ignore messaging failures.
    }
  }

  function setLang(lang, broadcast = true) {
    const next = normalizeLang(lang);
    const changed = next !== currentLang;
    currentLang = next;
    try {
      if (win && win.localStorage) win.localStorage.setItem(LANG_KEY, currentLang);
    } catch {
      // Storage may be unavailable.
    }
    if (changed || !broadcast) notify(broadcast);
    else if (win && win.document) applyDocumentLang(win.document);
  }

  function onChange(cb) {
    if (typeof cb === 'function') listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function t(jaText) {
    if (jaText === null || jaText === undefined) return '';
    const str = String(jaText);
    if (currentLang !== 'en') return str;
    if (Object.prototype.hasOwnProperty.call(EN, str)) return EN[str];
    return str;
  }

  function tf(key, vars = {}) {
    if (currentLang !== 'en') {
      switch (key) {
        case 'useModeName': return `${vars.item || '品物'}を使用中`;
        case 'registerKeyAria': return `${vars.digit}を入力`;
        case 'legSlotAria': return `${vars.name}の配置位置`;
        case 'legPlaced': return `${vars.name}が、かちりと収まった。`;
        case 'legSelected': return `${vars.name}を選択中。台の輪郭をタップしてください。`;
        case 'paperAlt': return `伝票の${vars.back ? '裏' : '表'}面`;
        case 'paperDetail': return vars.detail;
        case 'karaokeReadout': return `入力番号：${vars.code}`;
        case 'karaokeBtnAria': return `${vars.label}ボタン`;
        case 'endingStillAlt': return `${vars.title}のスチル`;
        case 'autoLabel': return `AUTO：${vars.on ? 'ON' : 'OFF'}`;
        case 'journalStatus': return `配達：${vars.delivery ? '完了' : '未完了'}　／　報告：${vars.report ? '完了' : '未完了'}`;
        case 'backupCount': return `現在 ${vars.count} 件の記録・設定が見つかりました。`;
        case 'backupRestored': return `${vars.count} 件のデータを復元しました。再読み込みします...`;
        case 'cacheProgress': return `オフライン用データ取得中… ${vars.pct}%`;
        default: return '';
      }
    }
    switch (key) {
      case 'useModeName': return `Using: ${vars.item || 'Item'}`;
      case 'registerKeyAria': return `Enter ${vars.digit}`;
      case 'legSlotAria': return `Slot for ${vars.name}`;
      case 'legPlaced': return `${vars.name} clicks cleanly into place.`;
      case 'legSelected': return `${vars.name} selected. Tap the matching spot on the board.`;
      case 'paperAlt': return vars.back ? 'Back of delivery slip (prosthetic parts list)' : 'Front of delivery slip (confectionery invoice)';
      case 'paperDetail':
        return vars.back
          ? 'Back — Parts Ledger: Ocular housing, neural terminal cover, raw chip (0.7 units). Fine handwritten figures line the page.'
          : 'Front — Confectionery Invoice: Baby Castella (1 pack), Assorted Candies. A faint smell of sugar clings to the paper.';
      case 'karaokeReadout': return `Entered: ${vars.code}`;
      case 'karaokeBtnAria': return `${vars.label} button`;
      case 'endingStillAlt': return `${vars.title} still illustration`;
      case 'autoLabel': return `AUTO: ${vars.on ? 'ON' : 'OFF'}`;
      case 'journalStatus': return `Delivery: ${vars.delivery ? 'Done' : 'Pending'}  /  Report: ${vars.report ? 'Done' : 'Pending'}`;
      case 'backupCount': return `Found ${vars.count} saved record/setting entries.`;
      case 'backupRestored': return `Restored ${vars.count} entries. Reloading...`;
      case 'cacheProgress': return `Caching offline assets… ${vars.pct}%`;
      default: return '';
    }
  }

  function installGuideHtml(mode) {
    if (currentLang !== 'en') {
      if (mode === 'ios') {
        return (
          '<p>iPhone / iPad では Safari の「ホーム画面に追加」からアプリとしてインストールできます。</p>' +
          '<ol>' +
          '<li>Safari 画面下（または右上）の共有ボタン（□↑）をタップ</li>' +
          '<li>「ホーム画面に追加」を選択して「追加」をタップ</li>' +
          '<li>ホーム画面の「鼬窟」アイコンから起動すると、アドレスバーなしの全画面で遊べます</li>' +
          '</ol>' +
          '<p class="pwa-note">※ iPhone / iPad では Safari とホーム画面アプリでセーブデータの保存場所が分かれます。すでにプレイ済みの場合は、下の「セーブデータ引継ぎ」からデータを移せます。</p>'
        );
      }
      return (
        '<p>お使いのブラウザーではボタンからの直接インストールが利用できないか、すでにインストール済みです。</p>' +
        '<ol>' +
        '<li>PC（Chrome / Edge）: アドレスバー右端のインストールアイコン、またはメニューの「アプリとしてインストール」を選択</li>' +
        '<li>Android（Chrome）: 右上メニュー（⋮）→「アプリをインストール」または「ホーム画面に追加」を選択</li>' +
        '<li>非対応ブラウザー（Firefox 等）: 通常のブラウザーのまま快適にプレイできます</li>' +
        '</ol>'
      );
    }
    if (mode === 'ios') {
      return (
        '<p>On iPhone and iPad, install the game via Safari’s “Add to Home Screen” menu.</p>' +
        '<ol>' +
        '<li>Tap the Share button (□↑) at the bottom (or top right) of Safari</li>' +
        '<li>Choose “Add to Home Screen” and tap Add</li>' +
        '<li>Launch from the “Itachikutsu” icon on your Home Screen to play fullscreen without the address bar</li>' +
        '</ol>' +
        '<p class="pwa-note">Note: On iOS, Safari and Home Screen apps store save data separately. Use “Transfer Save” below to move existing progress.</p>'
      );
    }
    return (
      '<p>Direct installation from this button isn’t available in your browser, or the app is already installed.</p>' +
      '<ol>' +
      '<li>PC (Chrome / Edge): Click the install icon in the address bar, or open the menu and select “Install app”</li>' +
      '<li>Android (Chrome): Tap the menu (⋮) → “Install app” or “Add to Home Screen”</li>' +
      '<li>Other browsers (Firefox, etc.): You can play right in the browser with no issues</li>' +
      '</ol>'
    );
  }

  if (win && win.addEventListener) {
    win.addEventListener('message', (e) => {
      if (e.origin !== win.location.origin) return;
      const d = e.data;
      if (d && d.type === 'itachikutsu-lang-change' && (d.lang === 'ja' || d.lang === 'en')) {
        if (d.lang !== currentLang) {
          currentLang = d.lang;
          try {
            if (win.localStorage) win.localStorage.setItem(LANG_KEY, currentLang);
          } catch {
            // Ignore storage errors.
          }
          notify(false);
        }
      }
    });
    win.addEventListener('storage', (e) => {
      if (e.key === LANG_KEY && (e.newValue === 'ja' || e.newValue === 'en') && e.newValue !== currentLang) {
        currentLang = e.newValue;
        notify(false);
      }
    });
    if (win.document) applyDocumentLang(win.document);
  }

  return { LANG_KEY, EN, getLang, setLang, onChange, t, tf, installGuideHtml };
});
