// Language helpers. Tamil is the default and the site never guesses from location.
export const LANGS = ['ta', 'hi', 'en', 'rom'] as const;
export type Lang = (typeof LANGS)[number];
export type Text = Partial<Record<Lang, string>>;

export const TOGGLE: Record<Lang, { key: string; name: string }> = {
  ta: { key: 'த', name: 'தமிழ்' },
  hi: { key: 'हि', name: 'हिन्दी' },
  en: { key: 'En', name: 'English' },
  rom: { key: 'Aa', name: 'Tamil in Roman letters' },
};
export const HTML_LANG: Record<Lang, string> = { ta: 'ta', hi: 'hi', en: 'en', rom: 'ta-Latn' };

// When a piece has no version in the chosen language we never hide the gap:
// we show the romanised (or Tamil) text with a small "coming soon" note.
export const SOON: Record<Lang, string> = {
  ta: '', hi: 'हिन्दी में जल्द', en: 'English version coming soon', rom: '',
};

export function pick(v: Text | undefined, l: Lang, ui = false): { text: string; lang: Lang; missing: boolean } {
  if (!v) return { text: '', lang: l, missing: false };
  if (v[l]) return { text: v[l]!, lang: l, missing: false };
  if (ui) {
    const f = (l === 'rom' ? v.en ?? v.ta : v.en ?? v.ta) ?? '';
    return { text: f, lang: v.en && l !== 'ta' ? 'en' : 'ta', missing: false };
  }
  if (l === 'rom') return { text: v.ta ?? '', lang: 'ta', missing: false };
  if (v.rom) return { text: v.rom, lang: 'rom', missing: true };
  return { text: v.ta ?? '', lang: 'ta', missing: true };
}

// Interface words. Tamil and Hindi lines are drafts: a native writer of each
// should polish them before launch.
export const ui = {
  q: { ta: 'கேள்வி', hi: 'सवाल', en: 'Question', rom: 'Kelvi' },
  moods: { ta: 'திணை', hi: 'मिज़ाज', en: 'Moods', rom: 'Thinai' },
  listen: { ta: 'ஒலி', hi: 'सुनो', en: 'Listen', rom: 'Oli' },
  commons: { ta: 'அம்பலம்', hi: 'चौपाल', en: 'Commons', rom: 'Ambalam' },
  shelf: { ta: 'புத்தக அலமாரி', hi: 'किताबें', en: 'Shelf', rom: 'Puththaga alamaari' },
  who: { ta: 'மௌனமொழி யார்?', hi: 'मौनमोऴि कौन?', en: 'Who is Mounamozhi?', rom: 'Mounamozhi yaar?' },
  letter: { ta: 'ஞாயிறு கடிதம்', hi: 'रविवार का ख़त', en: 'The Sunday letter', rom: 'Gnaayiru kaditham' },
  morning: { ta: 'காலை / இரவு', hi: 'सुबह / रात', en: 'Morning / night', rom: 'Kaalai / iravu' },
  week: { ta: 'இந்த வாரக் கேள்வி', hi: 'इस हफ़्ते का सवाल', en: "This week's question", rom: 'Indha vaara kelvi' },
  answerCta: { ta: 'உங்க பதில் சொல்லுங்க', hi: 'अपना जवाब दो', en: 'Give your answer', rom: 'Unga badhil sollunga' },
  yourAnswer: { ta: 'உங்க பதில்?', hi: 'आपका जवाब?', en: 'Your answer?', rom: 'Unga badhil?' },
  noLogin: { ta: '280 எழுத்துகள் வரை · login தேவையில்லை', hi: '280 अक्षर तक · लॉगिन की ज़रूरत नहीं', en: 'Up to 280 characters · no login needed', rom: '280 ezhuththu varai · login thevaiyillai' },
  send: { ta: 'பதில் சொல்', hi: 'भेजो', en: 'Send', rom: 'Badhil sol' },
  handle: { ta: 'பெயர் அல்லது handle (கட்டாயமில்லை)', hi: 'नाम या हैंडल (ज़रूरी नहीं)', en: 'First name or handle (optional)', rom: 'Peyar alladhu handle (kattaayamillai)' },
  thanks: { ta: 'பேசினதுக்கு நன்றி. கேட்டுக்கொண்டிருக்கோம்.', hi: 'बोलने के लिए शुक्रिया। हम सुन रहे हैं।', en: "Thanks for speaking. We're listening.", rom: 'Pesinadhukku nandri. Kettukkondirukkom.' },
  answered: { ta: 'பேர் இதுவரை பதில் சொல்லியிருக்காங்க', hi: 'लोग अब तक जवाब दे चुके हैं', en: 'people have answered so far', rom: 'per idhuvarai badhil solliyirukkaanga' },
  threeAnswers: { ta: 'இதுவரை வந்த பதில்கள்', hi: 'अब तक के जवाब', en: 'Answers so far', rom: 'Idhuvarai vandha badhilgal' },
  aReader: { ta: 'ஒரு வாசகர்', hi: 'एक पाठक', en: 'A reader', rom: 'Oru vaasagar' },
  lastWeek: { ta: 'கடந்த வாரம்', hi: 'पिछले हफ़्ते', en: 'Last week', rom: 'Kadandha vaaram' },
  yearsAgo: { ta: '2,000 வருஷம் முன்னாடி', hi: '2,000 साल पहले', en: '2,000 years ago', rom: '2,000 varusham munnaadi' },
  thisAnswers: { ta: 'இந்தக் கவிதை பதில் சொல்லும் கேள்வி', hi: 'यह कविता इस सवाल का जवाब है', en: 'This poem answers', rom: 'Indha kavidhai badhil sollum kelvi' },
  someoneBefore: { ta: 'இதையே யாரோ முன்பே எழுதியிருக்காங்க', hi: 'यही बात किसी ने पहले भी लिखी थी', en: 'Someone wrote this before', rom: 'Idhaiye yaaro munbe ezhudhiyirukkaanga' },
  moreFrom: { ta: 'இதே திணையில் இன்னொன்று', hi: 'इसी मिज़ाज से एक और', en: 'One more from this mood', rom: 'Idhe thinaiyil innondru' },
  itsSong: { ta: 'இது பாடலானது', hi: 'यह गीत बना', en: 'It became a song', rom: 'Idhu paadalaanadhu' },
  listenTo: { ta: 'கேளுங்கள்', hi: 'सुनिए', en: 'Listen', rom: 'Kelunga' },
  voice: { ta: 'மௌனமொழி குரல்', hi: 'मौनमोऴि की आवाज़', en: 'Mounamozhi voice', rom: 'Mounamozhi kural' },
  noAudio: { ta: 'குரல் வந்துகொண்டிருக்கிறது', hi: 'आवाज़ आ रही है', en: 'Voice on its way', rom: 'Kural vandhukondirukkiradhu' },
  mounam: { ta: 'மௌனம்', hi: 'मौन', en: 'Silence', rom: 'Mounam' },
  card: { ta: 'கார்டு செய்', hi: 'कार्ड बनाओ', en: 'Make a card', rom: 'Card sei' },
  tapBack: { ta: 'திரும்ப வர தட்டுங்கள்', hi: 'वापस आने के लिए छुएँ', en: 'Tap to come back', rom: 'Thirumba vara thattunga' },
  thenNow: { ta: 'அன்றும் இன்றும்', hi: 'तब और अब', en: 'Then and now', rom: 'Andrum indrum' },
  now: { ta: 'இன்று', hi: 'अब', en: 'Now', rom: 'Indru' },
  then: { ta: 'அன்று', hi: 'तब', en: 'Then', rom: 'Andru' },
  drag: { ta: 'இழுங்கள்', hi: 'खींचो', en: 'drag', rom: 'izhunga' },
  acrossIndia: { ta: 'இந்தியா முழுக்க இதையே சொன்னவர்கள்', hi: 'पूरे भारत में यही कहने वाले', en: 'Also said across India', rom: 'India muzhukka idhaiye sonnavargal' },
  yourTurn: { ta: 'அப்போ நீங்க? உங்க பதில்', hi: 'और तुम? तुम्हारा जवाब', en: 'And you? Your answer', rom: 'Appo neenga? Unga badhil' },
  pickMood: { ta: 'இன்று உங்க மனசு எந்த நிலம்?', hi: 'आज तुम्हारा मन किस ज़मीन पर है?', en: 'Which land is your heart in today?', rom: 'Indru unga manasu endha nilam?' },
  openQs: { ta: 'திறந்த கேள்விகள்', hi: 'खुले सवाल', en: 'Open questions', rom: 'Thirandha kelvigal' },
  collective: { ta: 'கூட்டுக் கவிதை', hi: 'मिलकर लिखी कविता', en: 'The collective poem', rom: 'Koottuk kavidhai' },
  finish: { ta: 'வரியை முடியுங்கள்', hi: 'पंक्ति पूरी करो', en: 'Finish the line', rom: 'Variyai mudiyunga' },
  nothingSaved: { ta: 'login இல்லை. உங்க பெயரோடு எதுவும் சேமிக்கப்படாது.', hi: 'कोई लॉगिन नहीं। तुम्हारे नाम से कुछ सेव नहीं होता।', en: 'No login. Nothing saved with your name.', rom: 'Login illai. Unga peyarodu edhuvum semikkappadaadhu.' },
  together: { ta: 'சேர்ந்து பதில் தேடும் கேள்விகள்', hi: 'सवाल, जिनके जवाब हम साथ ढूँढते हैं', en: "Questions we're answering together", rom: 'Serndhu badhil thedum kelvigal' },
  letterLine: { ta: 'ஞாயிறு ஒரு கடிதம். ஒரு கேள்வி.', hi: 'रविवार को एक ख़त। एक सवाल।', en: 'One letter on Sunday. One question.', rom: 'Gnaayiru oru kaditham. Oru kelvi.' },
  empty: { ta: 'இன்னும் யாரும் பேசல. நீங்க முதல்ல?', hi: 'अभी तक किसी ने कुछ नहीं कहा। पहले आप?', en: "Nobody's spoken yet. You first?", rom: 'Innum yaarum pesala. Neenga mudhalla?' },
  readFree: { ta: 'இலவசமாகப் படியுங்கள்', hi: 'मुफ़्त पढ़ो', en: 'Read free', rom: 'Ilavasamaaga padiyunga' },
  buy: { ta: 'வாங்க', hi: 'ख़रीदें', en: 'Buy at', rom: 'Vaanga' },
  answers: { ta: 'பதில்கள்', hi: 'जवाब', en: 'answers', rom: 'badhilgal' },
  sample: { ta: 'மாதிரி', hi: 'नमूना', en: 'sample', rom: 'maadhiri' },
} satisfies Record<string, Text>;
