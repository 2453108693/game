/* 作品自带的默认文字（爱心标题、贺卡、弹窗祝福等）按界面语言给出；英文界面里不出现中文默认字。
 * 由 scripts/locale-defaults.json 生成，后端 LocalizedDefaultText 使用同一份对照，翻译后的默认字不计为改字。 */
(function () {
  'use strict';
  if (window.WishyDefaults) return;
  var ROWS = [["生日快乐💖", "Happy Birthday 💖", "お誕生日おめでとう💖"], ["生日快乐❤️", "Happy Birthday ❤️", "お誕生日おめでとう❤️"], ["生日快乐", "Happy Birthday", "お誕生日おめでとう"], ["生日快乐呀！", "Happy Birthday!", "お誕生日おめでとう！"], ["愿你新的一岁，继续闪闪发光", "May the year ahead keep you shining", "新しい一年も、キラキラ輝いてね"], ["希望你不用特地成长，\n不需要去理解那些复杂矛盾的东西，\n不用做令人烦恼的选择，\n永远有人跟你说早安\n和\n晚安\n生日快乐啊", "I hope you never have to grow up on purpose,\nnever have to make sense of the complicated, tangled things,\nnever have to make choices that weigh on you,\nand always have someone to say good morning\nand\ngood night\nHappy birthday", "無理に大人にならなくていい、\n複雑で矛盾したことを理解しなくていい、\n悩ましい選択をしなくていい、\nいつも誰かが「おはよう」\nと\n「おやすみ」を言ってくれますように\nお誕生日おめでとう"], ["生日快乐！\n新的一岁\n希望你\n快乐\n平安\n健康", "Happy Birthday!\nIn the year ahead\nI wish you\njoy\npeace\nand good health", "お誕生日おめでとう！\n新しい一年\nあなたが\n楽しく\n穏やかで\n健やかでありますように"], ["写下想对 TA 说的话。", "Write what you want to say to them.", "伝えたい言葉を書いてね。"], ["生日快乐 🎂\n天天开心\n万事顺意\n平安喜乐\n心想事成\n所愿皆成真\n新的一岁继续发光\n要继续相信自己呀\n祝你每天都开心\n好运一直陪着你\n未来越来越好\n愿所有美好如期而至\n生日快乐，要快乐很久很久\n新的一岁也要闪闪发光\n希望你永远做自己\n愿你被世界温柔以待\n今天也要开心呀\n所有期待都能实现\n祝你自由、快乐、闪耀\n愿你一直拥有小小的幸福\n新的一岁也要继续可爱\n愿你每天都有好消息\n愿你的愿望都能实现\n生日快乐呀\n今天你最大\n愿你一直被爱包围", "Happy Birthday 🎂\nBe happy every day\nMay everything go your way\nPeace and joy\nMay your wishes come true\nMay every dream come true\nKeep shining this year\nKeep believing in yourself\nWishing you joy every day\nMay good luck stay with you\nThe best is yet to come\nMay every good thing arrive on time\nHappy birthday, stay happy for a long, long time\nSparkle all year long\nAlways be yourself\nMay the world be gentle with you\nBe happy today, too\nMay everything you hope for happen\nBe free, be happy, shine\nMay little joys always find you\nStay adorable this year\nGood news every day\nMay your birthday wish come true\nHappy birthday!\nToday is all about you\nMay you always be surrounded by love", "お誕生日おめでとう 🎂\n毎日ハッピーに\nすべてが順調でありますように\n平和で楽しい毎日を\n願いが叶いますように\n夢がすべて叶いますように\n新しい一年も輝いて\n自分を信じ続けてね\n毎日が楽しい日でありますように\n幸運がずっとそばに\n未来はもっと素敵に\nすべての素敵なことが訪れますように\nお誕生日おめでとう、ずっとずっと幸せに\n新しい一年もキラキラ輝いて\nいつまでも自分らしく\n世界があなたに優しくありますように\n今日も笑顔でね\n期待がすべて叶いますように\n自由に、楽しく、輝いて\n小さな幸せがいつもありますように\n新しい一年もかわいく\n毎日いい知らせがありますように\nあなたの願いが叶いますように\nお誕生日おめでとう！\n今日の主役はあなた\nいつも愛に包まれていますように"]];
  function norm(value) { return String(value == null ? '' : value).replace(/\s+/g, ' ').trim(); }
  var byText = {};
  ROWS.forEach(function (row, index) { row.forEach(function (text) { byText[norm(text)] = index; }); });
  function locale() {
    try { var chosen = localStorage.getItem('wishy.locale'); if (chosen === 'en' || chosen === 'ja' || chosen === 'zh-CN') return chosen; } catch (e) {}
    try { var visit = JSON.parse(sessionStorage.getItem('wishy.visit') || 'null'); if (visit && (visit.locale === 'en' || visit.locale === 'ja' || visit.locale === 'zh-CN')) return visit.locale; } catch (e) {}
    var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    return lang === 'en' ? 'en' : lang === 'ja' ? 'ja' : 'zh-CN';
  }
  function column(value) { return value === 'en' ? 1 : value === 'ja' ? 2 : 0; }
  /** 某段文字是不是任一语言的出厂默认字；是则返回它在对照表里的行号。 */
  function match(text) { var key = norm(text); return key && Object.prototype.hasOwnProperty.call(byText, key) ? byText[key] : -1; }
  /** 把中文默认字换成指定（缺省为当前）语言的同一句；不是默认字时原样返回。 */
  // 后台「修改作品」编辑的是已成交订单：保持顾客当时的文字，不按管理员的界面语言替换。
  var frozen = /[?&]wishyAdminEdit=1(?:&|$)/.test(location.search);
  function text(value, target) { if (frozen && !target) return value; var row = match(value); return row < 0 ? value : ROWS[row][column(target || locale())]; }
  // 作品画面里画出来的短句（不经过页面翻译），英文 / 日文界面里换成译文。
  var PHRASES = [["平安喜乐", "Peace & Joy", "平安と喜びを"], ["万事胜意", "All the best", "すべてが順調に"], ["生日快乐", "Happy Birthday", "お誕生日おめでとう"], ["好事发生", "Good things ahead", "いいことが起こるよ"], ["今天 · 明天 · 每一天", "Today · Tomorrow · Every day", "今日も · 明日も · 毎日も"], ["生日快乐呀", "Happy birthday!", "お誕生日おめでとう！"], ["愿你被爱包围", "Surrounded by love", "愛に包まれて"], ["新岁闪闪发光", "Shine all year", "新しい一年もキラキラ"], ["好事正在发生", "Good things are coming", "いいことが起きている"], ["今天你最大", "Today is yours", "今日の主役はあなた"], ["愿你永远自由", "Stay free", "いつまでも自由に"], ["期待都能实现", "Dreams come true", "願いが叶いますように"], ["要一直开心呀", "Stay happy", "ずっと笑顔でね"], ["温柔又勇敢", "Gentle and brave", "優しくて勇敢に"], ["美好如期而至", "Good things on time", "素敵なことが訪れますように"], ["日子甜一点", "Sweeter days", "甘い毎日を"], ["快乐不止今天", "Joy beyond today", "今日だけじゃない幸せ"], ["每天都闪亮", "Shine every day", "毎日キラキラ"], ["好运陪着你", "Good luck with you", "幸運がそばに"], ["慢慢来也没关系", "Take your time", "ゆっくりでいいよ"], ["所遇皆温柔", "Kindness all around", "出会うすべてが優しく"], ["有爱也有远方", "Love and adventure", "愛と冒険を"], ["眼里有星光", "Stars in your eyes", "瞳に星の光を"], ["一路繁花", "Flowers all the way", "花いっぱいの道を"], ["星星属于你", "The stars are yours", "星はあなたのもの"], ["做自己的光", "Be your own light", "自分らしく輝いて"], ["年年都胜意", "Better every year", "毎年もっと素敵に"], ["小欢喜不断", "Little joys, always", "小さな幸せがずっと"]];
  var phrases = {};
  PHRASES.forEach(function (row) { phrases[row[0]] = row; });
  function phrase(value, target) { var row = phrases[value]; return row ? row[column(target || locale())] : value; }
  window.WishyDefaults = { locale: locale, text: text, match: match, phrase: phrase, rows: ROWS };
})();
