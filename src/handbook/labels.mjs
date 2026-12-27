// The words of the handbook itself: names of the parts, headings, buttons. The texts of the services and chapters stand next door.
// Both lists have the same keys (tools/check-handbook.mjs looks). {n}, {all}, {name} … are filled in by the page.
export const LABELS = {
  en: {
    name: 'Sales handbook',
    parts: { services: 'Services', pro: 'Become a professional', messages: 'Messages and emails', downloads: 'Downloads' },
    leads: {
      services: 'What we make, who needs it and how you offer it. Open the service your client asks about.',
      pro: 'Sixteen short chapters, from the first hello to a client who stays.',
      messages: 'Nineteen messages, ready to send. Choose one, fill in the names, copy it.',
      downloads: 'Keep the handbook on your phone, or print it and put it on your desk.'
    },
    switch: 'Basahin sa Tagalog', switchSay: 'Switch the handbook to Tagalog',
    out: 'Sign out', website: 'Open the website',
    wait: 'Opening your handbook …', failed: 'The handbook did not open. Please check your internet and try again.', again: 'Try again',

    hintTag: 'Hint for the sales team', hintTitle: 'How to become a professional CEREVIK sales person',
    hintText: 'How to greet, how to listen, how to send a quotation and an invoice, when a small discount makes sense, and how a client becomes a friend.',
    hintOpen: 'Open the guide', hintGoOn: 'Go on with chapter {n}', hintDone: 'Read it again',
    knowTitle: 'What you know already', know: 'You know {n} of {all} services', know0: 'Begin with one service', knowAll: 'You know all {all} services. Be proud of yourself.',
    knowText: 'Two a day are enough. Next is “{name}”.', know0Text: 'Two a day are enough. “{name}” is a good first one.', knowAllText: 'Now help a colleague who is new.',
    today: 'Hint for today', here: 'Your ticks are saved on this device only.',

    search: 'Find a service', searchHint: 'What does your client need? Type menu, reel …', found: '{n} services fit', found1: '1 service fits', none: 'Nothing found for “{name}”. Ask the team. Maybe we can still do it.', clear: 'Show all',
    fixed: 'With a fixed price', fixedText: 'You may say these prices right away.',
    quote: 'With a quotation', quoteText: 'First you ask the questions, then the team writes the price.',
    from: 'from {price}', byQuote: 'Quotation', knownTick: 'You know this one', minutes: '{n} min',

    all: 'All services', onPage: 'On this page', partA: 'Understand it', partB: 'Offer it', partC: 'Check yourself', nextPart: 'Next: {name}',
    what: 'What is it?', who: 'Who needs it?', gets: 'What the client gets', words: 'Words you will hear',
    money: 'Price', say: 'Say it like this', steps: 'How to approach the client', ask: 'Good questions to ask', if: 'When the client says …', answer: 'You can answer',
    show: 'Samples to show', care: 'Be careful', message: 'A message you can send', quiz: 'Three quick questions',
    packages: 'Packages', quoteTitle: 'The team writes the price', quoteBox: 'Write down the answers of your client and give them to the team. Then you can send a written quotation.',
    linkFor: 'The link for your client', open: 'Open', openSample: 'Open the sample', copy: 'Copy', copyLink: 'Copy link', copied: 'Copied', copyFailed: 'Please mark the text and copy it by hand.',
    pdf: 'Download as PDF', pages: '{n} pages', withIt: 'Goes well with',
    right: 'Right!', wrong: 'Not quite.', quizDone: 'All three are right. Well done!', quizAgain: 'Nearly. Read it once more and try again.', quizStart: 'Tap the answer you think is right.', retry: 'Try again',
    knowIt: 'I know this service', knowNot: 'I want to learn it again', next: 'Next service', knewIt: 'Well done. {n} of {all} services.',

    proTag: 'Your guide', proTitle: 'How to become a professional CEREVIK sales person',
    proText: 'You do not have to know everything today. Read one chapter in the morning and try one thing from it during the day. Every chapter takes a few minutes and ends with something small to do.',
    proStart: 'Begin with chapter 1', proOn: 'Go on with chapter {n}', proAgain: 'Read it once more', proRead: '{n} of {all} chapters read', proAll: 'You have read all {all} chapters. We are proud of you.',
    groups: { ready: 'Be ready', meet: 'Meet the client', offer: 'Make the offer', keep: 'Keep the client', grow: 'Grow' },
    chapter: 'Chapter {n}', chapterOf: 'Chapter {n} of {all}', allChapters: 'All chapters', readTick: 'Read',
    do: 'Do it like this', avoid: 'Better not', swapNo: 'Not so good', swapYes: 'Much better', sayThis: 'Sentences for you', showThis: 'Good examples', hint: 'Hint', task: 'Try this today', fits: 'Messages for this chapter',
    read: 'I have read this', unread: 'Mark it as not read', nextChapter: 'Next chapter', before: 'Chapter before', lastChapter: 'This was the last chapter.',

    messageGroups: { start: 'The first contact', talk: 'After the talk', offer: 'Quotation and discount', money: 'Order, invoice and payment', care: 'Stay in touch' },
    when: 'When do I send this?', fill: 'Fill in', fillHint: 'What you type here is not saved and not sent anywhere.', subject: 'Subject', preview: 'Your message',
    inEnglish: 'In English', inTagalog: 'In Tagalog', forClient: 'Your client reads', copyMessage: 'Copy the message', copySubject: 'Copy the subject', whatsapp: 'Open in WhatsApp', email: 'Open in my email', openMessage: 'Open this message', still: 'Still empty: {name}',
    whatsappHint: 'WhatsApp is for people who wrote to us first, gave you their number or said yes.',
    fields: { client: 'Name of the client', company: 'Their company', me: 'Your name', service: 'Service', price: 'Price', number: 'Number of the quotation or invoice', date: 'Date', link: 'Link', aim: 'What the client wants to reach', liked: 'What you liked', idea: 'Your idea', greeting: 'The greeting' },
    samples: { client: 'Mr. Ahmed', company: 'Bella Café', me: 'Your name', service: 'new website', price: 'AED 2,400', number: 'Q-104', date: '15 January', link: 'https://www.cerevik.com', aim: 'guests find the menu on the phone', liked: 'the photos of your desserts', idea: 'a menu that opens on every phone', greeting: 'Eid Mubarak' },
    clock: 'In Dubai it is {time} now.', clockGood: 'A good time to write or call.', clockEarly: 'It is still early there. Write now, send at 9:00.', clockLate: 'The working day is over there. Send it tomorrow morning.', clockPray: 'It is time for the Friday prayer. Wait until 14:00.', clockWeekend: 'It is the weekend there. Send it on Monday.',

    whole: 'The whole handbook', wholeText: 'All services, the guide and all messages in one file.', guideFile: 'The guide', guideText: 'How to become a professional CEREVIK sales person. Sixteen chapters.', messagesFile: 'Messages and emails', messagesText: 'All nineteen messages, to read and to learn from.',
    inBoth: 'English or Tagalog', english: 'English', tagalog: 'Tagalog', perService: 'One file for every service', perServiceText: 'Everything about one service: what it is, how to offer it, questions, answers and samples.',
    profile: 'The company profile', profileText: 'This PDF is for clients who want to show CEREVIK to their boss. The other files are only for our team.', profileOpen: 'Download the profile', forTeam: 'For our team only', forClients: 'For your clients', samplesOf: 'Samples', page: 'Page for the client',
    madeFrom: 'Prices and links in these files are the same as on the website.',
    contents: 'What is inside', beforeWord: 'Before', answers: 'The right answers', coverText: 'What we make, how you offer it, and how you become a professional.'
  },
  tl: {
    name: 'Sales handbook',
    parts: { services: 'Mga serbisyo', pro: 'Maging propesyonal', messages: 'Mga mensahe at email', downloads: 'Mga download' },
    leads: {
      services: 'Ano ang ginagawa natin, sino ang nangangailangan, at paano ito iaalok. Buksan ang serbisyong itinatanong ng client mo.',
      pro: 'Labing-anim na maiikling chapter, mula sa unang bati hanggang sa client na nananatili.',
      messages: 'Labinsiyam na mensahe na handa nang ipadala. Pumili ng isa, ilagay ang mga pangalan, at kopyahin.',
      downloads: 'Itabi ang handbook sa cellphone mo, o i-print at ilagay sa mesa mo.'
    },
    switch: 'Read in English', switchSay: 'Ibalik sa English ang handbook',
    out: 'Mag-sign out', website: 'Buksan ang website',
    wait: 'Binubuksan ang handbook mo …', failed: 'Hindi nabuksan ang handbook. Pakitingnan ang internet mo at subukan ulit.', again: 'Subukan ulit',

    hintTag: 'Hint para sa sales team', hintTitle: 'Paano maging propesyonal na sales person ng CEREVIK',
    hintText: 'Paano bumati, paano makinig, paano magpadala ng quotation at invoice, kailan may katuturan ang maliit na discount, at paano nagiging kaibigan ang isang client.',
    hintOpen: 'Buksan ang guide', hintGoOn: 'Ituloy sa chapter {n}', hintDone: 'Basahin ulit',
    knowTitle: 'Ang alam mo na', know: 'Alam mo na ang {n} sa {all} serbisyo', know0: 'Magsimula sa isang serbisyo', knowAll: 'Alam mo na ang lahat ng {all} serbisyo. Ipagmalaki mo ang sarili mo.',
    knowText: 'Sapat na ang dalawa sa isang araw. Susunod ang “{name}”.', know0Text: 'Sapat na ang dalawa sa isang araw. Magandang simula ang “{name}”.', knowAllText: 'Ngayon, tulungan ang isang bagong kasama.',
    today: 'Hint para sa araw na ito', here: 'Sa device na ito lang naka-save ang mga tsek mo.',

    search: 'Maghanap ng serbisyo', searchHint: 'Ano ang kailangan ng client? Hal. menu, reel …', found: '{n} serbisyo ang bagay', found1: '1 serbisyo ang bagay', none: 'Walang nahanap para sa “{name}”. Magtanong sa team. Baka kaya pa rin natin.', clear: 'Ipakita lahat',
    fixed: 'May fixed na presyo', fixedText: 'Puwede mong sabihin agad ang mga presyong ito.',
    quote: 'May quotation', quoteText: 'Magtanong ka muna, saka isusulat ng team ang presyo.',
    from: 'mula {price}', byQuote: 'Quotation', knownTick: 'Alam mo na ito', minutes: '{n} min',

    all: 'Lahat ng serbisyo', onPage: 'Sa page na ito', partA: 'Intindihin', partB: 'Ialok', partC: 'Subukan ang sarili', nextPart: 'Susunod: {name}',
    what: 'Ano ito?', who: 'Sino ang nangangailangan nito?', gets: 'Ano ang makukuha ng client', words: 'Mga salitang maririnig mo',
    money: 'Presyo', say: 'Sabihin nang ganito', steps: 'Paano lapitan ang client', ask: 'Magagandang itanong', if: 'Kapag sinabi ng client …', answer: 'Puwede mong isagot',
    show: 'Mga sample na ipapakita', care: 'Mag-ingat', message: 'Mensaheng puwede mong ipadala', quiz: 'Tatlong mabilis na tanong',
    packages: 'Mga package', quoteTitle: 'Ang team ang nagsusulat ng presyo', quoteBox: 'Isulat ang mga sagot ng client mo at ibigay sa team. Pagkatapos, makakapagpadala ka na ng nakasulat na quotation.',
    linkFor: 'Ang link para sa client mo', open: 'Buksan', openSample: 'Buksan ang sample', copy: 'Kopyahin', copyLink: 'Kopyahin ang link', copied: 'Nakopya na', copyFailed: 'Pakimarkahan ang text at kopyahin nang mano-mano.',
    pdf: 'I-download bilang PDF', pages: '{n} pahina', withIt: 'Bagay na kasama',
    right: 'Tama!', wrong: 'Hindi pa.', quizDone: 'Tama ang tatlo. Ang galing mo!', quizAgain: 'Malapit na. Basahin ulit at subukan pa.', quizStart: 'Pindutin ang sagot na sa tingin mo ay tama.', retry: 'Subukan ulit',
    knowIt: 'Alam ko na ang serbisyong ito', knowNot: 'Gusto ko itong aralin ulit', next: 'Susunod na serbisyo', knewIt: 'Ang galing. {n} sa {all} serbisyo.',

    proTag: 'Ang guide mo', proTitle: 'Paano maging propesyonal na sales person ng CEREVIK',
    proText: 'Hindi mo kailangang malaman ang lahat ngayon. Magbasa ng isang chapter sa umaga at subukan ang isang bagay mula rito sa buong araw. Ilang minuto lang ang bawat chapter, at may maliit na gagawin sa dulo.',
    proStart: 'Magsimula sa chapter 1', proOn: 'Ituloy sa chapter {n}', proAgain: 'Basahin ulit', proRead: '{n} sa {all} chapter ang nabasa', proAll: 'Nabasa mo na ang lahat ng {all} chapter. Ipinagmamalaki ka namin.',
    groups: { ready: 'Maging handa', meet: 'Kilalanin ang client', offer: 'Gawin ang offer', keep: 'Alagaan ang client', grow: 'Lumago' },
    chapter: 'Chapter {n}', chapterOf: 'Chapter {n} sa {all}', allChapters: 'Lahat ng chapter', readTick: 'Nabasa na',
    do: 'Gawin nang ganito', avoid: 'Mas mabuting huwag', swapNo: 'Hindi gaanong maganda', swapYes: 'Mas maganda', sayThis: 'Mga pangungusap para sa iyo', showThis: 'Magagandang halimbawa', hint: 'Hint', task: 'Subukan ito ngayon', fits: 'Mga mensahe para sa chapter na ito',
    read: 'Nabasa ko na ito', unread: 'Markahan na hindi pa nabasa', nextChapter: 'Susunod na chapter', before: 'Naunang chapter', lastChapter: 'Ito na ang huling chapter.',

    messageGroups: { start: 'Ang unang kontak', talk: 'Pagkatapos ng usapan', offer: 'Quotation at discount', money: 'Order, invoice at bayad', care: 'Manatiling konektado' },
    when: 'Kailan ko ito ipapadala?', fill: 'Punan', fillHint: 'Hindi naka-save at hindi ipinapadala kahit saan ang tina-type mo rito.', subject: 'Subject', preview: 'Ang mensahe mo',
    inEnglish: 'Sa English', inTagalog: 'Sa Tagalog', forClient: 'Babasahin ng client mo', copyMessage: 'Kopyahin ang mensahe', copySubject: 'Kopyahin ang subject', whatsapp: 'Buksan sa WhatsApp', email: 'Buksan sa email ko', openMessage: 'Buksan ang mensaheng ito', still: 'Wala pang laman: {name}',
    whatsappHint: 'Ang WhatsApp ay para sa mga taong naunang sumulat sa atin, nagbigay sa iyo ng number, o pumayag.',
    fields: { client: 'Pangalan ng client', company: 'Kumpanya nila', me: 'Pangalan mo', service: 'Serbisyo', price: 'Presyo', number: 'Number ng quotation o invoice', date: 'Petsa', link: 'Link', aim: 'Ano ang gustong maabot ng client', liked: 'Ano ang nagustuhan mo', idea: 'Ang ideya mo', greeting: 'Ang pagbati' },
    samples: { client: 'Mr. Ahmed', company: 'Bella Café', me: 'Pangalan mo', service: 'bagong website', price: 'AED 2,400', number: 'Q-104', date: 'ika-15 ng Enero', link: 'https://www.cerevik.com', aim: 'mahanap ng mga bisita ang menu sa cellphone', liked: 'mga larawan ng dessert ninyo', idea: 'isang menu na bumubukas sa lahat ng cellphone', greeting: 'Maligayang Pasko' },
    clock: '{time} na ngayon sa Dubai.', clockGood: 'Magandang oras para sumulat o tumawag.', clockEarly: 'Maaga pa roon. Isulat na ngayon, ipadala sa 9:00.', clockLate: 'Tapos na ang oras ng trabaho roon. Ipadala bukas ng umaga.', clockPray: 'Oras ng dasal tuwing Biyernes. Maghintay hanggang 14:00.', clockWeekend: 'Weekend doon ngayon. Ipadala sa Lunes.',

    whole: 'Ang buong handbook', wholeText: 'Lahat ng serbisyo, ang guide at lahat ng mensahe sa isang file.', guideFile: 'Ang guide', guideText: 'Paano maging propesyonal na sales person ng CEREVIK. Labing-anim na chapter.', messagesFile: 'Mga mensahe at email', messagesText: 'Lahat ng labinsiyam na mensahe, para basahin at pag-aralan.',
    inBoth: 'English o Tagalog', english: 'English', tagalog: 'Tagalog', perService: 'Isang file para sa bawat serbisyo', perServiceText: 'Lahat tungkol sa isang serbisyo: ano ito, paano ialok, mga tanong, mga sagot at mga sample.',
    profile: 'Ang company profile', profileText: 'Para sa mga client ang PDF na ito, kapag gusto nilang ipakita ang CEREVIK sa boss nila. Para sa team lang natin ang ibang mga file.', profileOpen: 'I-download ang profile', forTeam: 'Para sa team lang natin', forClients: 'Para sa mga client mo', samplesOf: 'Mga sample', page: 'Page para sa client',
    madeFrom: 'Pareho sa website ang mga presyo at link sa mga file na ito.',
    contents: 'Ano ang nasa loob', beforeWord: 'Dati', answers: 'Ang mga tamang sagot', coverText: 'Ano ang ginagawa natin, paano ito iaalok, at paano ka magiging propesyonal.'
  }
};

/** The words of the price list in Tagalog. A new word in PRICES needs a line here, or the check stops (tools/check-handbook.mjs). */
export const PLAN_WORDS = {
  '15 seconds': '15 segundo', '45–60 seconds': '45–60 segundo', '1:30–2 minutes': '1:30–2 minuto', '1–15 seconds': '1–15 segundo', '30–60 seconds': '30–60 segundo', '1–2 minutes': '1–2 minuto',
  '15 days': '15 araw', '1 month': '1 buwan', '1-year agreement': 'Kasunduan na 1 taon', 'a month': 'bawat buwan',
  Starter: 'Starter', Essential: 'Essential', Pro: 'Pro',
  '1 page': '1 pahina', '1 to 5 pages': '1 hanggang 5 pahina', '1 to 10 pages': '1 hanggang 10 pahina', '1 to 15 pages': '1 hanggang 15 pahina', '16 to 30 pages': '16 hanggang 30 pahina', '1 to 30 pages': '1 hanggang 30 pahina', '1 to 4 pages': '1 hanggang 4 pahina', '1 to 25 pages': '1 hanggang 25 pahina', '1 to 60 pages': '1 hanggang 60 pahina',
  Before: 'Dati', 'Month by month': 'Kapag buwan-buwan', '30 days at the 15-day price': '30 araw sa presyo ng 15 araw',
  '10 pages at the one-page price': '10 pahina sa presyo ng isang pahina', '30 pages at the one-page price': '30 pahina sa presyo ng isang pahina',
  '25 pages at the Starter rate': '25 pahina sa rate ng Starter', '60 pages at the Starter rate': '60 pahina sa rate ng Starter', '15 pages at the Starter rate': '15 pahina sa rate ng Starter', '30 pages at the Starter rate': '30 pahina sa rate ng Starter',
  'Picture by Seedance 2.6 on Higgsfield': 'Larawan mula sa Seedance 2.6 sa Higgsfield', 'Voice-over by ElevenLabs': 'Voice-over mula sa ElevenLabs', 'Background music by Suno AI': 'Background music mula sa Suno AI',
  '10 static posts': '10 static post', '22 static posts': '22 static post', '2 AI videos, 15-second stories': '2 AI video, mga story na 15 segundo', '4 AI videos': '4 AI video', '22 static posts every month': '22 static post bawat buwan', '4 AI videos every month': '4 AI video bawat buwan', 'Facebook and Instagram only': 'Facebook at Instagram lang', '50% down payment': '50% down payment',
  'WhatsApp widget': 'WhatsApp widget', 'AI chatbot': 'AI chatbot', 'Lead form': 'Lead form', '1 month of support': '1 buwang support', 'Domain not included': 'Hindi kasama ang domain', 'Domain included for 1 year': 'Kasama ang domain nang 1 taon', 'Professional email with Microsoft 365 for 1 year': 'Professional email na may Microsoft 365 nang 1 taon',
  'Logo only': 'Logo lang', 'Original Adobe Illustrator file': 'Original na Adobe Illustrator file', 'Logo and branding': 'Logo at branding', 'Logo, branding and full identity': 'Logo, branding at buong identity', 'Interactive PDF': 'Interactive PDF', 'Company profile': 'Company profile', 'Stationery mockup': 'Stationery mockup', 'Business card': 'Business card', Letterhead: 'Letterhead', Stamp: 'Selyo', 'Email signature': 'Email signature',
  'Touch design for your screen': 'Touch design para sa screen ng client', 'Kiosk, booth, television or tablet': 'Kiosk, booth, telebisyon o tablet', 'Screen hardware not included': 'Hindi kasama ang mismong screen',
  'Storyboard before we animate': 'Storyboard bago mag-animate', 'Your logo and your brand colours': 'Ang logo at mga kulay ng brand ng client', 'Files for every platform you use': 'Mga file para sa bawat platform na gamit ng client', 'Two rounds of changes': 'Dalawang round ng pagbabago'
};
