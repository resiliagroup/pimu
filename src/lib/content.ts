import type { HabitId, Lang, OutfitId, StageId } from "@/lib/pimu-store";

export type Dictionary = {
  brand: string;
  short: string;
  nav: { how: string; companion: string; stone: string; journal: string; reserve: string };
  footer: {
    line: string;
    privacy: string;
    terms: string;
    journal: string;
    studio: string;
  };
  cookie: { body: string; privacy: string; close: string };
  cta: { reserve: string; practice: string; stone: string; read: string };
  home: {
    title: string;
    kicker: string;
    h1: string;
    lead: string;
    note: string;
    heroAlt: string;
    ritualTitle: string;
    ritualLead: string;
    logged: string;
    warmth: string;
    loopTitle: string;
    loop: { title: string; body: string }[];
    wardrobeTitle: string;
    wardrobeLead: string;
    carryTitle: string;
    carryLead: string;
    carryAlt: string;
    stoneAlt: string;
    closeTitle: string;
    closeLead: string;
  };
  habits: Record<HabitId, { title: string; body: string }>;
  outfits: Record<OutfitId, { title: string; body: string }>;
  stages: Record<StageId, { name: string; line: string }>;
  stageUi: { warmth: string; next: string; max: string; wearing: string; needs: string; owned: string; on: string };
  how: {
    title: string;
    kicker: string;
    h1: string;
    lead: string;
    blocks: { title: string; body: string }[];
    notTitle: string;
    not: string[];
  };
  companion: {
    title: string;
    kicker: string;
    h1: string;
    lead: string;
    practice: string;
    wardrobe: string;
    ladder: string;
    clear: string;
    confirm: string;
    once: string;
    listening: string;
  };
  stone: {
    title: string;
    kicker: string;
    h1: string;
    lead: string;
    alt: string;
    heroAlt: string;
    intentTitle: string;
    intent: { title: string; body: string }[];
    caveat: string;
  };
  reserve: {
    title: string;
    kicker: string;
    h1: string;
    lead: string;
    name: string;
    email: string;
    city: string;
    note: string;
    submit: string;
    invalid: string;
    saved: string;
    code: string;
    again: string;
    faqTitle: string;
    faq: { q: string; a: string }[];
  };
  journal: {
    title: string;
    kicker: string;
    h1: string;
    lead: string;
    minutes: string;
    missing: string;
    back: string;
    posts: { slug: string; title: string; dek: string; minutes: string; paragraphs: string[] }[];
  };
  privacy: { title: string; h1: string; updated: string; sections: { title: string; body: string[] }[] };
  terms: { title: string; h1: string; updated: string; sections: { title: string; body: string[] }[] };
  missing: { title: string; h1: string; lead: string; home: string };
};

const en: Dictionary = {
  brand: "Pimuko",
  short: "Pimu",
  nav: {
    how: "How it works",
    companion: "Pimu",
    stone: "The stone",
    journal: "Journal",
    reserve: "The list",
  },
  footer: {
    line: "Pimuko keeps a small habit. Pimu is the companion. Neither one is a bank, a broker, or advice.",
    privacy: "Privacy",
    terms: "Terms",
    journal: "Journal",
    studio: "A Resilia studio preview for pimuko.xyz",
  },
  cookie: {
    body: "This preview keeps language, practice, and your list note in this browser. It does not load ads or analytics.",
    privacy: "Read privacy",
    close: "Understood",
  },
  cta: {
    reserve: "Join the list",
    practice: "Practice with Pimu",
    stone: "See the stone",
    read: "Read",
  },
  home: {
    title: "Pimuko — a habit you can hold",
    kicker: "Pimu · pocket companion",
    h1: "A money habit you can hold.",
    lead: "Pimuko is the long name. Pimu is who lives on the stone. You rehearse on the free practice. The stone comes along and wears the look you chose a moment ago.",
    note: "Logging an action here does not move money. Nothing on this site is financial advice.",
    heroAlt: "A matte pebble-shaped device resting in an open palm, its round screen showing Pimu.",
    ritualTitle: "One small action",
    ritualLead: "These buttons rehearse a habit. They do not transfer money, buy anything, or talk to a bank.",
    logged: "Logged today",
    warmth: "warmth",
    loopTitle: "Three quiet moves",
    loop: [
      {
        title: "Name the action",
        body: "A jar you filled, a purchase you skipped, a bill you read to the end, a goal you said out loud.",
      },
      {
        title: "Let Pimu keep the tally",
        body: "Warmth adds up when you come back. Stages change with return visits, not with a single binge.",
      },
      {
        title: "Dress the stone",
        body: "Looks unlock with practice. They are for the device in your hand, not for a public scoreboard.",
      },
    ],
    wardrobeTitle: "A look, not a leaderboard",
    wardrobeLead:
      "Collar, ring, visor, paper boat. Each one waits on a warmth number. Pimu wears the one you pick, on this page and in the stone sketch.",
    carryTitle: "It leaves the house",
    carryLead:
      "The stone is meant for a pocket or a strap. No charts on the face. No red badges. A quiet reminder that you already did the small thing.",
    carryAlt: "The pebble device clipped to an olive canvas tote strap.",
    stoneAlt: "The pebble device resting on pale stone, screen off.",
    closeTitle: "The practice is free.",
    closeLead:
      "The list is for people who want a stone later. Joining does not charge you and does not hold a unit.",
  },
  habits: {
    jar: {
      title: "Moved a little aside",
      body: "You set something apart for a named purpose. Cash, a jar, a transfer you already made yourself.",
    },
    skip: {
      title: "Skipped a purchase",
      body: "You noticed an impulse and let it pass. The money stayed where it was.",
    },
    bill: {
      title: "Read a bill through",
      body: "You opened one statement and finished it, including the lines you usually skip.",
    },
    goal: {
      title: "Named a goal",
      body: "You said what the money is for, in a sentence a friend could repeat.",
    },
  },
  outfits: {
    plain: { title: "Bare stone", body: "Just Pimu. Always available." },
    collar: { title: "Moss collar", body: "A soft band. The first look most people keep." },
    ring: { title: "Clay ring", body: "A thin warm circle around the face." },
    visor: { title: "Night visor", body: "A dark bar for late errands." },
    boat: { title: "Paper boat", body: "A small fold, for goals that need a shore." },
  },
  stages: {
    spark: { name: "Spark", line: "Pimu is only a warmth mark. Showing up is the whole trick." },
    pebble: { name: "Pebble", line: "The habit has a weight now. Still small enough to lose if you stop." },
    kit: { name: "Kit", line: "Pimu recognizes the rhythm. Outfits start to matter." },
    scout: { name: "Scout", line: "You have come back on different days. That is the product." },
    beacon: { name: "Beacon", line: "The tally is high because the days added up. There is no prize beyond that." },
  },
  stageUi: {
    warmth: "warmth",
    next: "Next stage",
    max: "Every stage is open",
    wearing: "Wearing",
    needs: "Needs",
    owned: "Ready",
    on: "On the stone",
  },
  how: {
    title: "How Pimuko works",
    kicker: "The loop",
    h1: "Show up. Pimu notices.",
    lead: "Pimuko is a rehearsal for money habits and a stone that can wear them. It does not invest, custody, or recommend a product.",
    blocks: [
      {
        title: "The practice lives in the browser for now",
        body: "On this preview, warmth, outfits, and your list stay on this device. A later app can carry the same idea. We will not pretend that app is in a store today.",
      },
      {
        title: "Actions are ones you already took",
        body: "You log something true: money set aside, a purchase declined, a bill finished, a goal named. Pimuko does not place those actions for you.",
      },
      {
        title: "The stone is a mirror with a delay",
        body: "The design intent is simple. You pick a look in the practice. A later device shows it without a chart, a ticker, or a scolding sound.",
      },
      {
        title: "Return beats intensity",
        body: "Each action logs once per day. A second tap the same day does nothing. The stage ladder is built for people who come back.",
      },
    ],
    notTitle: "What Pimuko is not",
    not: [
      "Not a broker, exchange, wallet, or bank.",
      "Not financial, tax, or investment advice.",
      "Not a place that buys or sells securities, tokens, or funds.",
      "Not a score you owe anyone. Warmth never leaves this browser unless you clear it.",
    ],
  },
  companion: {
    title: "Practice with Pimu",
    kicker: "The free practice",
    h1: "Pimu is listening for a true thing.",
    lead: "Log at most one of each action today. Warmth moves the stage. Outfits unlock and stay on the stone sketch until you pick another.",
    practice: "Today",
    wardrobe: "Wardrobe",
    ladder: "Stages",
    clear: "Clear this practice",
    confirm: "Tap again to clear warmth and the look",
    once: "Already logged today",
    listening: "Pimu kept that.",
  },
  stone: {
    title: "The Pimuko stone",
    kicker: "Hardware, still a sketch",
    h1: "A smooth stone with one job.",
    lead: "The stone is the part you can lose in a pocket on purpose. It is not shipping from this preview. These notes are the design we are holding, not a certified spec.",
    alt: "A matte pebble device on pale limestone, screen dark, with a clay fabric loop beside it.",
    heroAlt: "Close view of the pebble device in a palm.",
    intentTitle: "Design intent",
    intent: [
      { title: "Palm scale", body: "About the size and hush of a river stone. No keyboard. One round face." },
      { title: "Matte shell", body: "A ceramic-like body that does not shout from across a table." },
      { title: "A loop", body: "A short fabric loop so it can ride a strap without becoming jewelry." },
      { title: "A borrowed look", body: "The face shows Pimu in the outfit you already picked. It does not invent a new one." },
      { title: "No nagging voice", body: "No speaker that scolds. If you ignore it, it stays a stone." },
      { title: "No market face", body: "No prices, candles, or tickers on the device. The habit is the point." },
    ],
    caveat: "Materials, battery, radio, and price are not set. The list does not reserve a serial number.",
  },
  reserve: {
    title: "Join the Pimuko list",
    kicker: "No charge today",
    h1: "Save a place for news, not a unit.",
    lead: "Leave a name and an email. They stay in this browser. This preview does not send mail, take a card, or hold inventory.",
    name: "Name",
    email: "Email",
    city: "City",
    note: "What should the stone help you remember?",
    submit: "Keep my place on this device",
    invalid: "Add a name and a real email.",
    saved: "Your note is stored here.",
    code: "Reference",
    again: "Update the note",
    faqTitle: "Before you write it down",
    faq: [
      {
        q: "Will I be charged?",
        a: "No. There is no checkout on this preview. A later price, if we set one, will be a separate step you can refuse.",
      },
      {
        q: "Did I reserve a device?",
        a: "No. The code is a local reference so you can see that your note stuck. It is not a receipt and not a place in a batch.",
      },
      {
        q: "Where does the form go?",
        a: "Nowhere. Name, email, city, and note remain in local storage on this browser. Clearing site data clears the list.",
      },
      {
        q: "Is this the same product as another pocket pet?",
        a: "No. Pimuko is its own habit studio. We do not sell, custody, or recommend anyone else's instrument.",
      },
    ],
  },
  journal: {
    title: "Pimuko journal",
    kicker: "Notes from the studio",
    h1: "Short pages about small money.",
    lead: "Essays, not tips that promise a return. Read them, then log only something you actually did.",
    minutes: "min",
    missing: "That page is not in the journal.",
    back: "All notes",
    posts: [
      {
        slug: "finish-the-bill",
        title: "Finish the bill",
        dek: "Most statements are designed to be skimmed. The habit is finishing one.",
        minutes: "4",
        paragraphs: [
          "A bill is a story with the ending printed in a smaller size. Fees, credits, the line you did not recognize. Pimu does not parse it. You do.",
          "The practice asks for a single finished read. Not a spreadsheet. Not a new budget religion. One document, top to bottom, on a day you would rather not.",
          "If you find an error, the win is that you found it. If you find nothing, the win is that you looked. Warmth is only a marker that the looking happened.",
          "Pimuko will not tell you which bill, which company, or what to dispute. That judgment stays yours.",
        ],
      },
      {
        slug: "skipping-is-a-deposit",
        title: "Skipping is a deposit",
        dek: "Money you do not spend is not a personality. It is a decision with a timestamp.",
        minutes: "3",
        paragraphs: [
          "People treat a skipped purchase as a lack. The studio treats it as a deposit you already made, into whatever you named.",
          "Name the goal before you congratulate yourself. “I didn’t buy it” is incomplete. “I left it so the trip in May stays funded” is a sentence Pimu can keep.",
          "The stone, when it exists, should not clap. A look you chose earlier is enough of a reply.",
        ],
      },
      {
        slug: "not-a-scoreboard",
        title: "The stone is not a scoreboard",
        dek: "A tally that shames you will be left in a drawer. We are designing against that.",
        minutes: "5",
        paragraphs: [
          "Plenty of money apps want a streak that breaks you in public. Pimuko’s warmth never needs an audience. The highest stage is still just a count of days you returned.",
          "Outfits are the opposite of a rank. They are clothes. You wear the paper boat because the goal has a shore, not because you beat a stranger.",
          "If a number starts to feel like a debt, clear the practice. The button is on the Pimu page on purpose. A habit tool that will not let you reset is a trap.",
          "We would rather you close the tab than perform a habit you do not mean.",
        ],
      },
    ],
  },
  privacy: {
    title: "Pimuko privacy",
    h1: "Privacy on this preview",
    updated: "Updated 27 December 2026",
    sections: [
      {
        title: "Who this describes",
        body: [
          "This note covers the Pimuko preview you are using now, including the practice, the journal, and the on-device list. It is written for pimuko.xyz and for this studio preview.",
        ],
      },
      {
        title: "What stays on your device",
        body: [
          "Language, warmth, the look you picked, which actions you logged today, whether you closed the storage note, and the reserve form (name, email, city, note, reference code) are saved in local storage under the key pimuko-v1.",
          "We do not receive that information on a server from this preview. If you use another browser or phone, the practice starts over.",
        ],
      },
      {
        title: "What we do not do here",
        body: [
          "No ad network. No analytics script. No sale of personal information. No account system. The reserve form does not transmit.",
          "Do not put secrets, full account numbers, or government IDs in the note. The field is a sentence about a habit, not a vault.",
        ],
      },
      {
        title: "Cookies",
        body: [
          "This preview does not set advertising or analytics cookies. The browser’s own storage holds the practice. You can clear it in your browser settings. That deletes warmth, outfits, and the list note together.",
        ],
      },
      {
        title: "Children",
        body: [
          "Pimuko is not directed at children. Do not submit a child’s name or contact details on the list.",
        ],
      },
      {
        title: "Changes",
        body: [
          "If a later version sends the list to a real inbox or adds a checkout, this page will change first, and the form will say so before you submit anything.",
        ],
      },
    ],
  },
  terms: {
    title: "Pimuko terms",
    h1: "Terms for this preview",
    updated: "Updated 27 December 2026",
    sections: [
      {
        title: "A preview, not a sale",
        body: [
          "Pimuko on this site is a studio preview. Joining the list is not an order, a pre-order, a deposit, or a contract to deliver hardware.",
        ],
      },
      {
        title: "No financial service",
        body: [
          "Resilia and Pimuko do not hold your money, execute transactions, or recommend securities, tokens, funds, or credit. Practice buttons record a story you assert. They do not verify it.",
          "You are responsible for your own money decisions. If you need advice, ask a qualified person in your country, not a stone.",
        ],
      },
      {
        title: "Your content",
        body: [
          "The note you type stays local. You are responsible for not putting someone else’s private information into it.",
        ],
      },
      {
        title: "Our content",
        body: [
          "The Pimuko name, the Pimu companion, the writing, and the photographs on this preview belong to the studio. Please don’t copy the site and swap the name.",
        ],
      },
      {
        title: "No warranty",
        body: [
          "The preview is provided as-is. Stages, copy, and the hardware sketch can change or disappear. We do not promise a ship date, a price, or uninterrupted access.",
        ],
      },
    ],
  },
  missing: {
    title: "Not found — Pimuko",
    h1: "This page is not on the stone.",
    lead: "The link may be old. The practice and the journal are still here.",
    home: "Back home",
  },
};

const tr: Dictionary = {
  brand: "Pimuko",
  short: "Pimu",
  nav: {
    how: "Nasıl işler",
    companion: "Pimu",
    stone: "Taş",
    journal: "Günlük",
    reserve: "Liste",
  },
  footer: {
    line: "Pimuko küçük bir alışkanlığı tutar. Pimu onun kısa adıdır. İkisi de banka, aracı kurum ya da tavsiye değildir.",
    privacy: "Gizlilik",
    terms: "Koşullar",
    journal: "Günlük",
    studio: "pimuko.xyz için bir Resilia stüdyo önizlemesi",
  },
  cookie: {
    body: "Bu önizleme dili, alıştırmayı ve liste notunu bu tarayıcıda tutar. Reklam ya da analiz yüklemez.",
    privacy: "Gizliliği oku",
    close: "Anladım",
  },
  cta: {
    reserve: "Listeye yazıl",
    practice: "Pimu ile çalış",
    stone: "Taşı gör",
    read: "Oku",
  },
  home: {
    title: "Pimuko — avucunda duran alışkanlık",
    kicker: "Pimu · cep arkadaşı",
    h1: "Avucunda duran bir para alışkanlığı.",
    lead: "Uzun ad Pimuko. Taşın üzerinde yaşayan Pimu. Alıştırmayı ücretsiz sayfada yaparsın. Taş seninle gelir ve az önce seçtiğin hâli taşır.",
    note: "Burada bir eylem kaydetmek para taşımaz. Bu sitedeki hiçbir şey finansal tavsiye değildir.",
    heroAlt: "Avuçta duran mat çakıl biçimli bir cihaz; yuvarlak ekranında Pimu var.",
    ritualTitle: "Tek küçük eylem",
    ritualLead: "Bu düğmeler bir alışkanlığı prova eder. Para taşımaz, bir şey satın almaz, bankayla konuşmaz.",
    logged: "Bugün yazıldı",
    warmth: "ısı",
    loopTitle: "Üç sakin hareket",
    loop: [
      {
        title: "Eylemi adlandır",
        body: "Doldurduğun bir kumbara, vazgeçtiğin bir alışveriş, sonuna kadar okuduğun bir ekstre, sesli söylediğin bir amaç.",
      },
      {
        title: "Sayıyı Pimu tutsun",
        body: "Isı, geri döndüğünde birikir. Aşamalar tek seferde değil, yeniden geldiğinde değişir.",
      },
      {
        title: "Taşı giydir",
        body: "Görünümler pratikle açılır. Elindeki cihaz içindir, herkese açık bir skor tabelası için değil.",
      },
    ],
    wardrobeTitle: "Sıralama değil, bir görünüm",
    wardrobeLead:
      "Yaka, halka, siper, kâğıt kayık. Her birinin bir ısı sayısı vardır. Pimu seçtiğini bu sayfada ve taş eskizinde giyer.",
    carryTitle: "Evden çıkar",
    carryLead:
      "Taş cep ya da askı için tasarlanıyor. Yüzünde grafik yok. Kırmızı rozet yok. Küçük şeyi zaten yaptığını hatırlatan sakin bir iz.",
    carryAlt: "Zeytin rengi bir askıya takılmış çakıl cihaz.",
    stoneAlt: "Ekranı kapalı, soluk taşın üzerinde duran çakıl cihaz.",
    closeTitle: "Alıştırma ücretsiz.",
    closeLead: "Liste, taşı sonra isteyenler için. Yazılmak ücret kesmez ve bir cihaz ayırmaz.",
  },
  habits: {
    jar: {
      title: "Birazını ayırdım",
      body: "Adı olan bir amaç için bir şey ayırdın. Nakit, kumbara ya da kendi yaptığın bir aktarım.",
    },
    skip: {
      title: "Bir alışverişi geçtim",
      body: "Bir dürtüyü fark edip geçmesine izin verdin. Para yerinde kaldı.",
    },
    bill: {
      title: "Ekstreye sonuna kadar baktım",
      body: "Bir hesap dökümünü açtın ve genellikle atladığın satırlar dahil bitirdin.",
    },
    goal: {
      title: "Amacı adlandırdım",
      body: "Paranın ne için olduğunu, bir arkadaşının tekrar edebileceği bir cümleyle söyledin.",
    },
  },
  outfits: {
    plain: { title: "Sade taş", body: "Yalnızca Pimu. Her zaman açık." },
    collar: { title: "Yosun yaka", body: "İnce bir bant. Çoğu kişinin ilk bıraktığı hâl." },
    ring: { title: "Kil halka", body: "Yüzün çevresinde sıcak, ince bir çember." },
    visor: { title: "Gece siperi", body: "Geç saat işleri için koyu bir şerit." },
    boat: { title: "Kâğıt kayık", body: "Kıyısı olan amaçlar için küçük bir kat." },
  },
  stages: {
    spark: { name: "Kıvılcım", line: "Pimu henüz bir ısı izi. Bütün numara, gelmek." },
    pebble: { name: "Çakıl", line: "Alışkanlığın artık bir ağırlığı var. Durursan hâlâ kaybolacak kadar küçük." },
    kit: { name: "Yavru", line: "Pimu ritmi tanıyor. Görünümler önemsenmeye başlar." },
    scout: { name: "İzci", line: "Farklı günlerde geri geldin. Ürün budur." },
    beacon: { name: "İşaret", line: "Sayı yüksek çünkü günler eklendi. Bunun ötesinde bir ödül yok." },
  },
  stageUi: {
    warmth: "ısı",
    next: "Sonraki aşama",
    max: "Bütün aşamalar açık",
    wearing: "Üzerinde",
    needs: "Gerekli",
    owned: "Hazır",
    on: "Taşta",
  },
  how: {
    title: "Pimuko nasıl işler",
    kicker: "Döngü",
    h1: "Gel. Pimu fark eder.",
    lead: "Pimuko, para alışkanlıkları için bir prova ve onları taşıyabilen bir taştır. Yatırım yapmaz, saklamaz, ürün önermez.",
    blocks: [
      {
        title: "Alıştırma şimdilik tarayıcıda",
        body: "Bu önizlemede ısı, görünüm ve listen bu cihazda kalır. İleride bir uygulama aynı fikri taşıyabilir. O uygulamanın bugün mağazada olduğunu söylemiyoruz.",
      },
      {
        title: "Eylemler, senin çoktan yaptıkların",
        body: "Doğru bir şey yazarsın: ayırdığın para, vazgeçtiğin alışveriş, bitirdiğin ekstre, adlandırdığın amaç. Pimuko bunları senin yerine yapmaz.",
      },
      {
        title: "Taş, gecikmeli bir ayna",
        body: "Tasarım niyeti sade. Görünümü alıştırmada seçersin. İlerideki cihaz onu grafik, ticker ya da azarlayan bir ses olmadan gösterir.",
      },
      {
        title: "Şiddet değil, geri dönmek",
        body: "Her eylem günde bir kez yazılır. Aynı gün ikinci dokunuş bir şey yapmaz. Aşama merdiveni geri gelenler için kuruldu.",
      },
    ],
    notTitle: "Pimuko ne değildir",
    not: [
      "Aracı kurum, borsa, cüzdan ya da banka değildir.",
      "Finansal, vergi ya da yatırım tavsiyesi değildir.",
      "Menkul kıymet, jeton ya da fon alıp satan bir yer değildir.",
      "Kimseye borçlu olduğun bir skor değildir. Isı, sen silmeden bu tarayıcıdan çıkmaz.",
    ],
  },
  companion: {
    title: "Pimu ile çalış",
    kicker: "Ücretsiz alıştırma",
    h1: "Pimu doğru bir şey bekliyor.",
    lead: "Her eylemden bugün en fazla bir tane yaz. Isı aşamayı ilerletir. Görünümler açılır ve başkasını seçene kadar taş eskizinde kalır.",
    practice: "Bugün",
    wardrobe: "Gardırop",
    ladder: "Aşamalar",
    clear: "Bu alıştırmayı sil",
    confirm: "Isıyı ve görünümü silmek için bir kez daha dokun",
    once: "Bugün zaten yazıldı",
    listening: "Pimu bunu tuttu.",
  },
  stone: {
    title: "Pimuko taşı",
    kicker: "Donanım, hâlâ eskiz",
    h1: "Tek işi olan pürüzsüz bir taş.",
    lead: "Taş, bilerek cepte kaybedebileceğin parça. Bu önizlemeden kargolanmıyor. Bu notlar tuttuğumuz tasarım, onaylı bir şartname değil.",
    alt: "Soluk kireçtaşında, ekranı kapalı mat çakıl cihaz; yanında kil rengi bir kumaş ilmek.",
    heroAlt: "Avuçtaki çakıl cihazın yakın planı.",
    intentTitle: "Tasarım niyeti",
    intent: [
      { title: "Avuç ölçeği", body: "Bir dere taşının boyu ve sessizliği. Klavye yok. Tek yuvarlak yüz." },
      { title: "Mat kabuk", body: "Masanın öbür ucundan bağırmayan, seramiği andıran bir gövde." },
      { title: "Bir ilmek", body: "Askıda durabilsin diye kısa bir kumaş ilmek. Takıya dönüşmeden." },
      { title: "Ödünç bir hâl", body: "Yüz, çoktan seçtiğin görünümdeki Pimu’yu gösterir. Yenisini uydurmaz." },
      { title: "Azarlayan ses yok", body: "Seni tersleyen bir hoparlör yok. Görmezden gelirsen taş olarak kalır." },
      { title: "Piyasa yüzü yok", body: "Cihazda fiyat, mum grafik ya da ticker yok. Mesele alışkanlık." },
    ],
    caveat: "Malzeme, pil, radyo ve fiyat belirli değil. Liste bir seri numarası ayırmaz.",
  },
  reserve: {
    title: "Pimuko listesi",
    kicker: "Bugün ücret yok",
    h1: "Haber için yer ayır, cihaz için değil.",
    lead: "Bir ad ve e-posta bırak. Bu tarayıcıda kalırlar. Bu önizleme mektup göndermez, kart almaz, stok tutmaz.",
    name: "Ad",
    email: "E-posta",
    city: "Şehir",
    note: "Taş sana neyi hatırlatsın?",
    submit: "Yerimi bu cihazda tut",
    invalid: "Bir ad ve gerçek bir e-posta yaz.",
    saved: "Notun burada duruyor.",
    code: "Referans",
    again: "Notu güncelle",
    faqTitle: "Yazmadan önce",
    faq: [
      {
        q: "Ücret kesilecek mi?",
        a: "Hayır. Bu önizlemede ödeme yok. İleride bir fiyat koyarsak, reddedebileceğin ayrı bir adım olur.",
      },
      {
        q: "Bir cihaz ayırdım mı?",
        a: "Hayır. Kod, notunun durduğunu görmen için yerel bir referans. Makbuz değildir, bir partide yer değildir.",
      },
      {
        q: "Form nereye gidiyor?",
        a: "Hiçbir yere. Ad, e-posta, şehir ve not bu tarayıcının yerel deposunda kalır. Site verisini silmek listeyi de siler.",
      },
      {
        q: "Bu, başka bir cep arkadaşıyla aynı ürün mü?",
        a: "Hayır. Pimuko kendi alışkanlık stüdyosudur. Başkasının aracını satmayız, saklamayız, önermeyiz.",
      },
    ],
  },
  journal: {
    title: "Pimuko günlüğü",
    kicker: "Stüdyo notları",
    h1: "Küçük para üzerine kısa sayfalar.",
    lead: "Getiri vaat eden tüyo değil, deneme. Oku, sonra yalnızca gerçekten yaptığın şeyi yaz.",
    minutes: "dk",
    missing: "Bu sayfa günlükte yok.",
    back: "Bütün notlar",
    posts: [
      {
        slug: "finish-the-bill",
        title: "Ekstreye sonuna kadar bak",
        dek: "Çoğu ekstre göz gezdirilsin diye dizilir. Alışkanlık, birini bitirmektir.",
        minutes: "4",
        paragraphs: [
          "Ekstre, sonu daha küçük puntoyla basılmış bir hikâyedir. Ücretler, iadeler, tanımadığın satır. Pimu bunu okumaz. Sen okursun.",
          "Alıştırma tek bir bitmiş okuma ister. Hesap tablosu değil. Yeni bir bütçe dini değil. Bakmak istemediğin bir günde, bir belge, baştan sona.",
          "Hata bulursan kazanç, bulmuş olmandır. Hiçbir şey bulmazsan kazanç, bakmış olmandır. Isı yalnızca bakışın gerçekleştiğine dair bir izdir.",
          "Pimuko hangi ekstreyi, hangi kurumu ya da neyi itiraz edeceğini söylemez. O yargı sende kalır.",
        ],
      },
      {
        slug: "skipping-is-a-deposit",
        title: "Vazgeçmek bir birikimdir",
        dek: "Harcamadığın para bir kişilik değildir. Zaman damgalı bir karardır.",
        minutes: "3",
        paragraphs: [
          "İnsanlar vazgeçilen alışverişi bir eksik sayar. Stüdyo onu, adlandırdığın yere çoktan yapılmış bir birikim sayar.",
          "Kendini kutlamadan önce amacı adlandır. “Almadım” eksik bir cümledir. “Mayıs yolculuğu açık kalsın diye bıraktım” Pimu’nun tutabileceği bir cümledir.",
          "Taş, var olduğunda alkışlamamalı. Daha önce seçtiğin bir görünüm yeterince yanıttır.",
        ],
      },
      {
        slug: "not-a-scoreboard",
        title: "Taş bir skor tabelası değil",
        dek: "Seni utandıran bir sayaç çekmecede kalır. Buna karşı tasarlıyoruz.",
        minutes: "5",
        paragraphs: [
          "Birçok para uygulaması, herkese açık kırılan bir seri ister. Pimuko’nun ısısı seyirci istemez. En yüksek aşama bile yalnızca geri döndüğün günlerin sayısıdır.",
          "Görünümler rütbenin tersidir. Kıyafettir. Kâğıt kayığı, bir yabancıyı geçtiğin için değil, amacın bir kıyısı olduğu için giyersin.",
          "Bir sayı borç gibi hissettirmeye başlarsa alıştırmayı sil. Düğme bilerek Pimu sayfasında. Sıfırlamana izin vermeyen bir alışkanlık aracı tuzaktır.",
          "Yapmadığın bir alışkanlığı oynamaktansa sekmeyi kapatmanı yeğleriz.",
        ],
      },
    ],
  },
  privacy: {
    title: "Pimuko gizlilik",
    h1: "Bu önizlemede gizlilik",
    updated: "27 Aralık 2026",
    sections: [
      {
        title: "Bu metin kimi anlatır",
        body: [
          "Bu not, şu an kullandığın Pimuko önizlemesini kapsar: alıştırma, günlük ve cihazındaki liste. pimuko.xyz ve bu stüdyo önizlemesi için yazıldı.",
        ],
      },
      {
        title: "Cihazında kalanlar",
        body: [
          "Dil, ısı, seçtiğin görünüm, bugün yazdığın eylemler, depolama notunu kapatıp kapatmadığın ve liste formu (ad, e-posta, şehir, not, referans kodu) pimuko-v1 anahtarıyla yerel depoda durur.",
          "Bu önizleme o bilgiyi bir sunucuya göndermez. Başka bir tarayıcı ya da telefonda alıştırma baştan başlar.",
        ],
      },
      {
        title: "Burada yapmadıklarımız",
        body: [
          "Reklam ağı yok. Analiz betiği yok. Kişisel bilgi satışı yok. Hesap sistemi yok. Liste formu iletilmez.",
          "Nota sır, tam hesap numarası ya da kimlik numarası yazma. Alan bir alışkanlık cümlesidir, kasa değil.",
        ],
      },
      {
        title: "Çerezler",
        body: [
          "Bu önizleme reklam ya da analiz çerezi koymaz. Alıştırmayı tarayıcının kendi deposu tutar. Tarayıcı ayarlarından silebilirsin. Bu, ısıyı, görünümleri ve liste notunu birlikte siler.",
        ],
      },
      {
        title: "Çocuklar",
        body: ["Pimuko çocuklara yönelik değildir. Listeye bir çocuğun adını ya da iletişimini yazma."],
      },
      {
        title: "Değişiklikler",
        body: [
          "İleride bir sürüm listeyi gerçek bir posta kutusuna gönderir ya da ödeme eklerse, bu sayfa önce değişir ve form, bir şey göndermeden önce bunu söyler.",
        ],
      },
    ],
  },
  terms: {
    title: "Pimuko koşulları",
    h1: "Bu önizlemenin koşulları",
    updated: "27 Aralık 2026",
    sections: [
      {
        title: "Satış değil, önizleme",
        body: [
          "Bu sitedeki Pimuko bir stüdyo önizlemesidir. Listeye yazılmak sipariş, ön sipariş, kapora ya da donanım teslim sözleşmesi değildir.",
        ],
      },
      {
        title: "Finansal hizmet yok",
        body: [
          "Resilia ve Pimuko paranı tutmaz, işlem yapmaz, menkul kıymet, jeton, fon ya da kredi önermez. Alıştırma düğmeleri senin iddia ettiğin bir hikâyeyi kaydeder. Doğrulamaz.",
          "Para kararların senin sorumluluğundadır. Tavsiye gerekiyorsa ülkendeki yetkin bir kişiye sor, bir taşa değil.",
        ],
      },
      {
        title: "Senin içeriğin",
        body: [
          "Yazdığın not yerelde kalır. Başkasının özel bilgisini oraya koymamak senin sorumluluğundadır.",
        ],
      },
      {
        title: "Bizim içeriğimiz",
        body: [
          "Pimuko adı, Pimu, yazılar ve bu önizlemedeki fotoğraflar stüdyoya aittir. Lütfen siteyi kopyalayıp adını değiştirmeyin.",
        ],
      },
      {
        title: "Garanti yok",
        body: [
          "Önizleme olduğu gibi sunulur. Aşamalar, metin ve donanım eskizi değişebilir ya da kalkabilir. Sevkiyat tarihi, fiyat ya da kesintisiz erişim sözü vermeyiz.",
        ],
      },
    ],
  },
  missing: {
    title: "Bulunamadı — Pimuko",
    h1: "Bu sayfa taşta yok.",
    lead: "Bağlantı eski olabilir. Alıştırma ve günlük duruyor.",
    home: "Ana sayfa",
  },
};

export const dict: Record<Lang, Dictionary> = { en, tr };
