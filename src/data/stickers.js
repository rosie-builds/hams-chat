// باقة ستيكرات «همس» الأصلية + إيموجي مع كلمات بحث + ردود سريعة.
// الستيكرات كلها مرسومة من الصفر للتطبيق (public/stickers) — مش متاخدة من أي تطبيق تاني.

export const STICKERS = [
  { id: 'hello', src: '/stickers/hello.png', label: 'هلا', keys: 'هلا اهلا مرحبا سلام hi hello' },
  { id: 'laugh', src: '/stickers/laugh.png', label: 'ضحك', keys: 'ضحك هههه فرفشة laugh haha' },
  { id: 'love', src: '/stickers/love.png', label: 'حب', keys: 'حب قلب love heart' },
  { id: 'sad', src: '/stickers/sad.png', label: 'زعل', keys: 'زعل حزين sad' },
  { id: 'angry', src: '/stickers/angry.png', label: 'عصبي', keys: 'عصبي غضب angry mad' },
  { id: 'cool', src: '/stickers/cool.png', label: 'كول', keys: 'كول نظارة cool' },
  { id: 'sleep', src: '/stickers/sleep.png', label: 'نعسان', keys: 'نعسان نوم sleep tired' },
  { id: 'wow', src: '/stickers/wow.png', label: 'واو', keys: 'واو مفاجأة wow omg' },
  { id: 'think', src: '/stickers/think.png', label: 'مفكر', keys: 'مفكر تفكير think hmm' },
  { id: 'party', src: '/stickers/party.png', label: 'حفلة', keys: 'حفلة احتفال party yay' },
  { id: 'ok', src: '/stickers/ok.png', label: 'تمام', keys: 'تمام ماشي ok done' },
  { id: 'bravo', src: '/stickers/bravo.png', label: 'برافو', keys: 'برافو جامد bravo great' },
  { id: 'blush', src: '/stickers/blush.png', label: 'خجل', keys: 'خجل كسوف blush shy' },
  { id: 'cry', src: '/stickers/cry.png', label: 'عياط', keys: 'عياط بكاء cry' },
  { id: 'wink', src: '/stickers/wink.png', label: 'غمزة', keys: 'غمزة wink' },
  { id: 'thanks', src: '/stickers/thanks.png', label: 'شكراً', keys: 'شكرا تسلم thanks thank you' },
  { id: 'sick', src: '/stickers/sick.png', label: 'تعبان', keys: 'تعبان مريض sick ill' },
  { id: 'strong', src: '/stickers/strong.png', label: 'قوي', keys: 'قوي جامد strong power' },
  { id: 'confused', src: '/stickers/confused.png', label: 'مش فاهم', keys: 'مش فاهم استغراب confused what' },
  { id: 'coffee', src: '/stickers/coffee.png', label: 'صباح الخير', keys: 'صباح قهوة coffee morning' },
]

// [إيموجي، كلمات بحث]
const RAW = [
  ['😀', 'ضحك ابتسامة smile'], ['😃', 'ضحك smile'], ['😄', 'ضحك smile'], ['😁', 'ضحك grin'],
  ['😆', 'ضحك haha'], ['😅', 'ضحك عرق sweat'], ['😂', 'ضحك بكاء هههه tears'], ['🤣', 'ضحك هههه rofl'],
  ['😊', 'ابتسامة smile'], ['🙂', 'ابتسامة smile'], ['🙃', 'مقلوب upside'], ['😉', 'غمزة wink'],
  ['😍', 'حب عين heart eyes'], ['🥰', 'حب hearts'], ['😘', 'بوسة kiss'], ['😗', 'بوسة kiss'],
  ['😋', 'لذيذ yum'], ['😜', 'بوز tongue'], ['🤪', 'مجنون crazy'], ['🤨', 'مستغرب eyebrow'],
  ['🧐', 'بيفكر monocle'], ['🤓', 'نيرد nerd'], ['😎', 'كول نظارة cool'], ['🥳', 'حفلة party'],
  ['😏', 'غمزة smirk'], ['😒', 'زهق unamused'], ['😞', 'زعل sad'], ['😔', 'زعل sad'],
  ['😟', 'قلق worried'], ['😕', 'مش فاهم confused'], ['🙁', 'زعل frown'], ['☹️', 'زعل frown'],
  ['😣', 'تعب persevere'], ['😖', 'تعب confounded'], ['😫', 'تعب tired'], ['😩', 'تعب weary'],
  ['🥺', 'رجاء please'], ['😢', 'عياط cry'], ['😭', 'عياط بكاء sob'], ['😤', 'عصبي triumph'],
  ['😠', 'عصبي angry'], ['😡', 'عصبي غضب rage'], ['🤬', 'غضب cursing'], ['🤯', 'مصدوم mind blown'],
  ['😳', 'خجل كسوف flushed'], ['🥵', 'حر hot'], ['🥶', 'برد cold'], ['😱', 'خوف scream'],
  ['😨', 'خوف fear'], ['😰', 'قلق anxious'], ['😥', 'قلق sad'], ['😓', 'تعب sweat'],
  ['🤗', 'حضن hug'], ['🤔', 'تفكير think'], ['🤭', 'ضحك خجل giggle'], ['🤫', 'سكوت shush'],
  ['🤥', 'كذب liar'], ['😶', 'ساكت silent'], ['😐', 'عادي neutral'], ['😑', 'عادي expressionless'],
  ['😬', 'محرج grimace'], ['🙄', 'زهق eyeroll'], ['😯', 'متفاجئ hushed'], ['😲', 'متفاجئ astonished'],
  ['🥱', 'تثاؤب yawn'], ['😴', 'نوم sleep'], ['🤤', 'نعسان drool'], ['😪', 'نعسان sleepy'],
  ['😷', 'مريض كمامة mask'], ['🤒', 'مريض sick'], ['🤕', 'مجروح hurt'], ['🤢', 'مقرف nauseated'],
  ['🤮', 'ترجيع vomit'], ['🥴', 'دوار woozy'], ['😵', 'دوار dizzy'], ['🤠', 'كاوبوي cowboy'],
  ['🥸', 'تنكر disguise'], ['😈', 'شيطان devil'], ['👻', 'شبح ghost'], ['💀', 'جمجمة skull'],
  ['🤖', 'روبوت robot'], ['💩', 'كاكا poop'], ['😺', 'قط cat'], ['🐶', 'كلب dog'],
  ['🐱', 'قط cat'], ['🦊', 'تعلب fox'], ['🐻', 'دب bear'], ['🐼', 'باندا panda'],
  ['🦁', 'أسد lion'], ['🐯', 'نمر tiger'], ['🐮', 'بقرة cow'], ['🐷', 'خنزير pig'],
  ['🐸', 'ضفدع frog'], ['🐵', 'قرد monkey'], ['🐔', 'فرخة chicken'], ['🦄', 'يونيكورن unicorn'],
  ['🌹', 'وردة rose'], ['🌻', 'شمسية sunflower'], ['🌷', 'زهرة tulip'], ['🌸', 'زهرة blossom'],
  ['🍀', 'حظ clover'], ['🌙', 'قمر moon'], ['⭐', 'نجمة star'], ['✨', 'لمعة sparkles'],
  ['🔥', 'نار fire'], ['💧', 'مياه water'], ['☀️', 'شمس sun'], ['🌈', 'قوس rainbow'],
  ['☕', 'قهوة coffee'], ['🍵', 'شاي tea'], ['🧃', 'عصير juice'], ['🥤', 'مشروب drink'],
  ['🍕', 'بيتزا pizza'], ['🍔', 'برجر burger'], ['🍟', 'بطاطس fries'], ['🌮', 'تاكو taco'],
  ['🍫', 'شوكولاتة chocolate'], ['🍰', 'تورتة cake'], ['🍎', 'تفاحة apple'], ['🍌', 'موزة banana'],
  ['❤️', 'قلب أحمر love'], ['🧡', 'قلب برتقالي heart'], ['💚', 'قلب أخضر heart'], ['💙', 'قلب أزرق heart'],
  ['💜', 'قلب بنفسجي heart'], ['🖤', 'قلب أسود heart'], ['🤍', 'قلب أبيض heart'], ['💔', 'قلب مكسور broken'],
  ['💯', 'مية مية hundred'], ['👏', 'تصفيق clap'], ['🙌', 'تحية raised hands'], ['👌', 'تمام ok'],
  ['🤝', 'اتفاق handshake'], ['👍', 'تمام لايك like'], ['👎', 'دسلايك dislike'], ['✌️', 'سلام victory'],
  ['🤞', 'أمل fingers crossed'], ['🫶', 'حب hands heart'], ['💪', 'قوي strong'], ['🙏', 'شكرا رجاء pray'],
  ['👋', 'سلام باي wave'], ['🤙', 'كول call me'], ['✍️', 'كتابة write'], ['👀', 'بص look'],
  ['💬', 'كلام speech'], ['💭', 'تفكير thought'], ['📌', 'دبوس pin'], ['📷', 'كاميرا camera'],
  ['🎧', 'سماعات headphones'], ['🎉', 'احتفال party'], ['🎁', 'هدية gift'], ['🎈', 'بالون balloon'],
  ['⏰', 'منبه alarm'], ['✅', 'صح check'], ['❌', 'غلط cross'], ['⚡', 'برق bolt'],
  ['🚀', 'صاروخ rocket'], ['🏆', 'كأس trophy'], ['💡', 'فكرة idea'], ['🔒', 'قفل lock'],
]

export const EMOJIS = RAW.map(([e, keys]) => ({ e, keys }))

export const QUICK_TEXTS = ['تمام', 'أهلاً', 'شكراً', 'ماشي', 'هههه', 'وحشتني', 'بكرة', 'صباح الخير', 'استنى']

export function searchEmoji(q) {
  const s = q.trim().toLowerCase()
  if (!s) return EMOJIS
  return EMOJIS.filter((x) => x.keys.includes(s) || x.e === s)
}

export function searchStickers(q) {
  const s = q.trim().toLowerCase()
  if (!s) return STICKERS
  return STICKERS.filter((x) => x.keys.includes(s) || x.label.includes(q.trim()))
}
