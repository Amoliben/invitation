import type { L, SiteContent } from "../../shared/content.ts";

/** Translated text: English, Amharic, Afaan Oromoo. */
const l = (en: string, am = "", om = ""): L => ({ en, am, om });
/** Temporary stock photos so the layout is visible before real photos are uploaded. Replace in the admin. */
const ph = (seed: string, w = 1200, h = 900) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

const CHURCH = l(
  "Gulele Paulos Muluwengel Church",
  "ጉለሌ ጳውሎስ ሙሉ ወንጌል ቤተ ክርስቲያን",
  "Mana Kiristaanaa Mulu Wongel Gulele Paulos",
);
const CBE = l("Commercial Bank of Ethiopia (CBE)", "የኢትዮጵያ ንግድ ባንክ (CBE)", "Baankii Daldala Itoophiyaa (CBE)");

/**
 * Initial content written to the database on first run (from the couple's existing invitation).
 * Everything is editable in the admin panel. Empty fields are hidden on the site — fill them
 * in rather than inventing details.
 */
export const defaultContent: SiteContent = {
  theme: "champagne",
  couple: { groom: l("Natnael", "ናትናኤል", "Natnael"), bride: l("Bethel", "ቤቴል", "Bethel") },
  event: {
    date: "2026-11-21T15:00:00+03:00",
    timeZone: "Africa/Addis_Ababa",
    durationHours: 6,
    dateLabel: l("November 21, 2026", "ኅዳር 12 ቀን 2019 ዓ.ም", "Sadaasa 21, 2026"),
    amDate: { weekday: "ቅዳሜ", day: "12", monthYear: "ኅዳር 2019 ዓ.ም" },
  },
  images: { hero: ph("hero", 1920, 1280), envelope: ph("envelope", 600, 800), scheduleBackdrop: ph("schedule", 900, 900) },
  music: "",
  hero: {
    message: l(
      "Two souls, one beautiful journey. Join us as we celebrate the beginning of our forever.",
      "ሁለት ነፍሳት፣ አንድ ውብ ጉዞ። የዘላለም ሕይወታችንን ጅማሬ ስናከብር አብረውን ይሁኑ።",
      "Lubbuu lama, imala bareedaa tokko. Jalqaba jireenya keenya bara baraa yeroo kabajnu nu waliin ta'aa.",
    ),
  },
  invitation: {
    verse: l(
      "O Jeshurun, there is none like God, who rides across the heavens to help you, and upon the clouds in his majesty.",
      "ይሹሩን ሆይ፥ በሰማያት ላይ ለረድኤትህ፥ በደመናትም ላይ በታላቅነት እንደሚሄድ እንደ እግዚአብሔር ያለ ማንም የለም።",
      "Yaa Yeshuurun, Waaqa akka Waaqa keetii kan si gargaaruuf samii irra, ulfina isaatiinis duumessa irra yaabbatu tokko illee hin jiru.",
    ),
    verseRef: l("Deuteronomy 33:26", "ኦሪት ዘዳግም 33:26", "Keessa Deebii 33:26"),
    venue: CHURCH,
    city: l("Addis Ababa", "አዲስ አበባ", "Finfinnee"),
    time: l("3:00 PM", "ከቀኑ 9፡00 ሰዓት", "Waaree booda sa'aatii 9:00"),
  },
  details: { address: l(""), receptionTime: l(""), receptionVenue: l(""), notes: l("") },
  schedule: [
    {
      title: l("Photo Program", "የፎቶ ፕሮግራም", "Sagantaa Suuraa"),
      time: l("8:00 – 9:30 AM", "ከጠዋቱ 2፡00 – 3፡30", "Ganama sa'aatii 2:00 – 3:30"),
      desc: l("The event starts with the photo program.", "ዝግጅቱ በፎቶ ፕሮግራም ይጀምራል።", "Cidhichi sagantaa suuraatiin jalqaba."),
    },
    {
      title: l("Lunch", "ምሳ", "Laaqana"),
      time: l("11:00 AM", "ከጠዋቱ 5፡00", "Ganama sa'aatii 5:00"),
      desc: l("Lunch at both the bride’s and the groom’s homes.", "ምሳ በሙሽራይቱም በሙሽራውም ቤት።", "Laaqana mana misirrittiitii fi mana misirrichaatti."),
    },
    {
      title: l("Going to the Bride’s House", "ወደ ሙሽራይቱ ቤት መሄድ", "Gara Mana Misirrittii Deemuu"),
      time: l("12:00 PM", "ከቀኑ 6፡00", "Guyyaa sa'aatii 6:00"),
      desc: l("Everyone moves to the bride’s house.", "ሁሉም ወደ ሙሽራይቱ ቤት ይሄዳል።", "Hundi gara mana misirrittii ni deema."),
    },
    {
      title: l("Going to the Church", "ወደ ቤተ ክርስቲያን መሄድ", "Gara Mana Kiristaanaa Deemuu"),
      time: l("3:00 PM", "ከቀኑ 9፡00", "Waaree booda sa'aatii 9:00"),
      desc: l("We head to the church for the wedding ceremony.", "ለጋብቻ ሥነ ሥርዓቱ ወደ ቤተ ክርስቲያን እንሄዳለን።", "Sirna gaa'elaatiif gara mana kiristaanaa deemna."),
    },
    {
      title: l("Cake Ceremony", "የኬክ ሥነ ሥርዓት", "Sirna Keekii"),
      time: l("5:30 PM", "ከቀኑ 11፡30", "Galgala sa'aatii 11:30"),
      desc: l("Cutting the cake and celebrating together.", "ኬኩን ቆርጠን አብረን እናከብራለን።", "Keekii kutnee waliin kabajna."),
    },
  ],
  people: [
    {
      who: "bride",
      role: l("The Bride", "ሙሽራይቱ", "Misirrittii"),
      img: ph("bride", 900, 1100),
      bio: l(
        "A civil engineering graduate who serves her church by leading worship. Singing is her great love, and she brings that joy to every room she steps into.",
        "በሲቪል ምህንድስና የተመረቀች፣ በቤተ ክርስቲያኗ የአምልኮ መሪ ሆና የምታገለግል። መዘመር ታላቅ ፍቅሯ ነው፤ ያንንም ደስታ ወደምትገባበት ክፍል ሁሉ ታመጣለች።",
        "Injinariingii siiviliitiin kan eebbifamte, mana kiristaanaa ishee keessatti waaqeffannaa geggeessuun kan tajaajiltu. Faarfachuun jaalala ishee guddaa dha; gammachuu sanas iddoo seentu hundatti fiddi.",
      ),
    },
    {
      who: "groom",
      role: l("The Groom", "ሙሽራው", "Misirricha"),
      img: ph("groom", 900, 1100),
      bio: l(
        "A marketing graduate who is building his own business. Playing music is what he loves most, and it fills his life with joy.",
        "በማርኬቲንግ የተመረቀ፣ የራሱን ንግድ እየገነባ ያለ። ሙዚቃ መጫወት በጣም የሚወደው ነገር ነው፤ ሕይወቱንም በደስታ ይሞላዋል።",
        "Maarkeetingiitiin kan eebbifame, daldala mataa isaa ijaaraa kan jiru. Muuziqaa taphachuun waan inni caalaatti jaallatu yoo ta'u, jireenya isaa gammachuun guuta.",
      ),
    },
  ],
  story: [
    {
      year: l("Six years ago", "ከስድስት ዓመት በፊት", "Waggaa ja'a dura"),
      title: l("First Meeting", "የመጀመሪያ ግንኙነት", "Wal-arguu Jalqabaa"),
      text: l(
        "Six years ago, our paths first crossed at a recording studio, where Natnael had come to record songs. It was the start of a friendship we never expected would become so much more.",
        "ከስድስት ዓመት በፊት መንገዶቻችን ለመጀመሪያ ጊዜ የተገናኙት በሙዚቃ ስቱዲዮ ውስጥ ሲሆን፣ ናትናኤል ዜማዎችን ለመቅረጽ መጥቶ ነበር። ይህ ወደዚህ ያህል ይሆናል ብለን ያልጠበቅነው የጓደኝነት መጀመሪያ ነበር።",
        "Waggaa ja'a dura, karaan keenya yeroo jalqabaatiif istuudiyoo waraabbii muuziqaa keessatti wal qunname; Natnael faarfannaa waraabsisuuf dhufee ture. Kunis jalqaba hiriyummaa hamma kanaa guddata jennee hin eegne ture.",
      ),
      img: ph("story1"),
    },
    {
      year: l("Through the years", "በዓመታት ውስጥ", "Waggoota keessa"),
      title: l("Meeting at Church", "በቤተ ክርስቲያን መገናኘት", "Mana Kiristaanaatti Wal-arguu"),
      text: l(
        "After that, we met most of the time at church. Week after week, our friendship grew in faith and in the quiet moments we shared.",
        "ከዚያ በኋላ ብዙውን ጊዜ የምንገናኘው በቤተ ክርስቲያን ነበር። ሳምንት በሳምንት ጓደኝነታችን በእምነት እና በጋራ ባሳለፍናቸው ጸጥ ያሉ ጊዜያት አደገ።",
        "Sana booda, yeroo baay'ee mana kiristaanaatti wal arganne. Torban irraa torbanitti, hiriyummaan keenya amantii fi yeroo callisaa waliin dabarsine keessatti guddate.",
      ),
      img: ph("story2"),
    },
    {
      year: l("July 12, 2025 · Hamle 5, 2017 E.C.", "ሐምሌ 5 ቀን 2017 ዓ.ም · ጁላይ 12፣ 2025", "Adoolessa 12, 2025"),
      title: l("The Proposal", "የጋብቻ ጥያቄ", "Gaaffii Gaa'elaa"),
      text: l(
        "A beautiful new chapter began on this day, turning years of friendship and love into a promise of a lifetime.",
        "በዚህ ቀን አዲስ ውብ ምዕራፍ ተጀመረ፤ የዓመታት ጓደኝነትና ፍቅርም የዕድሜ ልክ ቃል ኪዳን ሆነ።",
        "Guyyaa kana boqonnaan haaraan bareedaan jalqabe; hiriyummaa fi jaalala waggootaa gara waadaa umurii guutuutti jijjiire.",
      ),
      img: ph("story3"),
    },
    {
      year: l("July 19, 2025 · Hamle 12, 2017 E.C.", "ሐምሌ 12 ቀን 2017 ዓ.ም · ጁላይ 19፣ 2025", "Adoolessa 19, 2025"),
      title: l("Shemgelna", "ሽምግልና", "Kadhaa (Shimgilinaa)"),
      text: l(
        "A week later, our families came together for the Shemgelna, honoring our culture and the traditions passed down to us, and blessing our journey.",
        "ከአንድ ሳምንት በኋላ ቤተሰቦቻችን ለሽምግልና ተሰበሰቡ፤ ባህላችንንና የተላለፉልንን ወጎች አከበሩ፤ ጉዟችንንም ባረኩ።",
        "Torban tokko booda, maatiin keenya kadhaaf walitti dhufan; aadaa keenyaa fi duudhaa nuuf darbe kabajanii, imala keenya eebbisan.",
      ),
      img: ph("story4"),
    },
    {
      year: l("November 21, 2026 · Hidar 12, 2019 E.C.", "ኅዳር 12 ቀን 2019 ዓ.ም · ኖቬምበር 21፣ 2026", "Sadaasa 21, 2026"),
      title: l("Our Wedding", "ሠርጋችን", "Cidha Keenya"),
      text: l(
        "And now, surrounded by everyone we love, we begin our greatest adventure yet: a lifetime, hand in hand.",
        "አሁን በምንወዳቸው ሰዎች ሁሉ ተከበን፣ እስካሁን ከነበሩት ሁሉ የላቀውን ጀብዳችንን እንጀምራለን፤ የዕድሜ ልክ ጉዞ፣ እጅ ለእጅ።",
        "Amma immoo, namoota jaallannu hundaan marfamnee, imala keenya isa guddaa jalqabna: umurii guutuu, harka walqabannee.",
      ),
      img: ph("story5"),
    },
  ],
  films: [],
  gallery: Array.from({ length: 12 }, (_, i) => ({ url: ph(`gallery${i + 1}`, 900, i % 3 === 0 ? 1200 : 700), kind: "image" as const })),
  galleryPreviewCount: 9,
  dressCode: { text: l(""), palette: [], images: [] },
  faq: [
    {
      q: l("Where will the wedding take place?", "ሠርጉ የት ይካሄዳል?", "Cidhichi eessatti geggeeffama?"),
      a: l(
        "The ceremony will be held at Gulele Paulos Muluwengel Church, Addis Ababa. See the Locations section for the map.",
        "የጋብቻ ሥነ ሥርዓቱ በጉለሌ ጳውሎስ ሙሉ ወንጌል ቤተ ክርስቲያን፣ አዲስ አበባ ይካሄዳል። ካርታውን በአድራሻ ክፍል ይመልከቱ።",
        "Sirni gaa'elaa Mana Kiristaanaa Mulu Wongel Gulele Paulos, Finfinnee keessatti geggeeffama. Kaartaa kutaa Bakkeewwan keessatti ilaalaa.",
      ),
    },
    { q: l("What time should guests arrive?", "እንግዶች በስንት ሰዓት መድረስ አለባቸው?", "Keessummoonni sa'aatii meeqatti ga'uu qabu?"), a: l("") },
    { q: l("Is there a dress code?", "የአለባበስ ሥርዓት አለ?", "Akkaataan uffannaa jiraa?"), a: l("") },
    { q: l("Can guests bring additional people?", "እንግዶች ተጨማሪ ሰው ይዘው መምጣት ይችላሉ?", "Keessummoonni nama dabalataa fiduu danda'uu?"), a: l("") },
    { q: l("Who should guests contact for assistance?", "ለእርዳታ ማንን ማግኘት ይቻላል?", "Gargaarsaaf eenyuun quunnamuu qabna?"), a: l("") },
  ],
  closing: {
    message: l(
      "We would be honored to have you share this special day with us.",
      "ይህን ልዩ ቀን ከእኛ ጋር ቢያሳልፉ ታላቅ ክብር ይሆንልናል።",
      "Guyyaa addaa kana nu waliin dabarsuun keessan kabaja guddaa nuuf ta'a.",
    ),
    image: ph("closing", 1920, 1280),
  },
  gifts: {
    message: l(
      "Your presence is the greatest gift of all. But should you wish to give, you are welcome to send a gift.",
      "የእርስዎ መገኘት ከሁሉ የላቀ ስጦታ ነው። ለመስጠት ከፈለጉ ግን ስጦታ መላክ ይችላሉ።",
      "Argamuun keessan kennaa hundaa caalu dha. Garuu kennuu yoo barbaaddan, kennaa erguu ni dandeessu.",
    ),
    reveal: true,
    // Numbers are added by the couple in the admin; accounts without a number stay hidden.
    accounts: [
      { bank: CBE, holder: "Natnael", number: "", note: l("") },
      { bank: CBE, holder: "Bethel", number: "", note: l("") },
    ],
  },
  locations: [
    {
      id: "church",
      label: l("Church", "ቤተ ክርስቲያን", "Mana Kiristaanaa"),
      address: l(
        "Gulele Paulos Muluwengel Church, Addis Ababa",
        "ጉለሌ ጳውሎስ ሙሉ ወንጌል ቤተ ክርስቲያን፣ አዲስ አበባ",
        "Mana Kiristaanaa Mulu Wongel Gulele Paulos, Finfinnee",
      ),
      query: "9.048759,38.727447",
      url: "https://maps.app.goo.gl/5aApw7pS5Avqtb7H8",
    },
  ],
  contact: { email: "", phone: "" },
  socials: { instagram: "", facebook: "", telegram: "" },
  guestGallery: { requireApproval: true, telegramBot: "" },
  rsvp: { wishesRequireApproval: false, closed: false, allowGuests: true, maxGuests: 5 },
  seo: { title: "", description: "", image: "" },
  sections: {
    countdown: true,
    invitation: true,
    details: true,
    schedule: true,
    about: true,
    story: true,
    films: true,
    gallery: true,
    marquee: true,
    guestGallery: true,
    rsvp: true,
    dressCode: true,
    faq: true,
    gifts: true,
    wishes: true,
    locations: true,
    closing: true,
  },
};
