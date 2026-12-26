// ============================================================================
// ANVAYA NĀDU — CURATED KARNATAKA HERITAGE KNOWLEDGE BASE & RAG RETRIEVER
// ============================================================================
// Grounded source records covering the primary MVP circuit (Hampi, Badami,
// Pattadakal, Aihole), all catalogued Karnataka destinations, and architectural
// traditions. Used deterministically before invoking Gemini so responses stay
// tied to verifiable archive evidence cards.

export const KNOWLEDGE_BASE = [
  // --------------------------------------------------------------------------
  // HAMPI (VIJAYANAGARA EMPIRE) — DEEP MVP COVERAGE
  // --------------------------------------------------------------------------
  {
    id: 'hampi-overview',
    title: 'Hampi & the Imperial Capital of Vijayanagara',
    siteSlug: 'hampi',
    siteName: 'Hampi',
    monumentSlug: null,
    dynasty: 'Vijayanagara Empire',
    period: '1336–1565 CE (peak 14th–16th C.)',
    category: 'History & Urban Planning',
    sourceRef: 'ASI Hampi World Heritage Dossier • UNESCO Site No. 241',
    relatedRoute: '#/3d-world/hampi',
    relatedLabel: 'Open Hampi in 3D World',
    summary: 'UNESCO-listed capital on the southern bank of the Tungabhadra River, organized into Sacred Centre, Urban Core, and Royal Centre amid granite boulder hills.',
    content: 'Hampi (ancient Kishkindha and Vijayanagara) served as the capital of the Vijayanagara Empire from the mid-14th century until the Battle of Talikota in 1565 CE. Strategically positioned between the Tungabhadra River to the north and granite hills to the south, the city spanned over 26 square kilometers in its core fortified zones. Urban planning separated the Sacred Centre (around Virupaksha and Vittala temples along the river) from the Royal Centre (Lotus Mahal, Mahanavami Dibba, Elephant Stables) and the irrigated agrarian zone. The empire drew wealth from international trade in horses, spices, textiles, and diamonds, sponsoring a monumental Dravidian-Vijayanagara granite architectural idiom characterized by sprawling pillared mandapas, towering gopuras, and carved monolithic shrines. Krishnadevaraya (r. 1509–1529 CE) of the Tuluva dynasty commissioned major expansions including the Virupaksha Ranga Mandapa, the Lakshmi Narasimha monolith, and major additions to the Vittala complex.',
    tags: ['hampi', 'vijayanagara', 'capital', 'tungabhadra', 'krishnadevaraya', 'unesco', 'granite', 'history', 'dynasty', 'importance', 'why']
  },
  {
    id: 'hampi-stone-chariot',
    title: 'Stone Chariot of Vijaya Vittala Temple',
    siteSlug: 'hampi',
    siteName: 'Hampi',
    monumentSlug: 'stone-chariot',
    dynasty: 'Vijayanagara Empire (Tuluva)',
    period: '16th Century CE (Krishnadevaraya era)',
    category: 'Monuments & Engineering',
    sourceRef: 'Anvaya Nādu 3D Archive • Vittala Temple Complex Survey',
    relatedRoute: '#/3d-world/hampi/stone-chariot',
    relatedLabel: 'Inspect Stone Chariot in 3D',
    summary: 'Garuda shrine shaped as a temple processional chariot (ratha), built from interlocking granite slabs rather than a single block, with rotating wheels and elephant guardians.',
    content: 'Standing axially inside the courtyard of the Vijaya Vittala Temple, the Stone Chariot is actually a shrine dedicated to Garuda, the eagle mount (vahana) of Lord Vishnu. Though popularly thought to be carved from one rock, architectural conservation shows it is assembled from individually shaped granite blocks held together by concealed mortise-and-tenon interlocking joints without lime mortar, closely mimicking the timber joinery of wooden temple chariots. Its four carved granite wheels were originally capable of rotating on stone axles before being stabilized during preservation. In simple terms, the chariot sits like a finely fitted stone puzzle on a sculpted stone plinth. Originally, two carved horses pulled the chariot; during an early restoration, two stone elephants from another part of the complex were placed in front, and remnants of a painted brick-and-stucco Dravidian tower (shikhara) once crowned the upper chamber until the late 19th century. Its significance lies in how Vijayanagara engineers translated ceremonial wooden processional architecture into enduring granite.',
    tags: ['stone chariot', 'vittala', 'garuda', 'ratha', 'wheels', 'interlocking', 'granite', 'joinery', 'elephants', 'simple', 'architecture', 'important', 'krishnadevaraya', '3d']
  },
  {
    id: 'hampi-vittala-pillars',
    title: 'Musical Pillars & Vittala Temple Courtyard',
    siteSlug: 'hampi',
    siteName: 'Hampi',
    monumentSlug: 'stone-chariot',
    dynasty: 'Vijayanagara Empire',
    period: '15th–16th Century CE',
    category: 'Acoustics & Temple Anatomy',
    sourceRef: 'ASI Vittala Temple Architectural Monograph',
    relatedRoute: '#/3d-world/hampi/stone-chariot',
    relatedLabel: 'Explore Vittala Chariot 3D',
    summary: 'The Maha Mandapa features 56 carved composite granite pillars known as SaReGaMa pillars, emitting resonant percussion-like notes when tapped.',
    content: 'Beyond the Stone Chariot, the Vijaya Vittala Temple is famed for its expansive Maha Mandapa (main pillared hall) housing 56 composite granite columns. Each main pier is surrounded by slender secondary colonnettes carved from the same granite block. Because the granite contains specific silica and resonant mineral properties, and because the shafts vary in diameter and height, tapping them produces distinct acoustic pitches resembling classical percussion and string instruments—giving them the popular name SaReGaMa (musical) pillars. In simple language, visitors should understand that these columns are both structural supports holding up heavy stone beams and acoustic sculptures carved inside the same solid pier. To preserve the stone from wear and micro-fracturing, the Archaeological Survey of India strictly prohibits striking the pillars today. The complex also features a stone-paved processional chariot street leading east from the enclosure.',
    tags: ['musical pillars', 'saregama', 'vittala', 'maha mandapa', 'acoustics', 'sound', 'granite', 'pillars', 'architecture', 'hampi']
  },
  {
    id: 'hampi-lakshmi-narasimha',
    title: 'Monolithic Lakshmi Narasimha (Ugra Narasimha)',
    siteSlug: 'hampi',
    siteName: 'Hampi',
    monumentSlug: 'lakshmi-narasimha',
    dynasty: 'Vijayanagara Empire (Tuluva)',
    period: '1528 CE (commissioned by Krishnadevaraya)',
    category: 'Monolithic Sculpture',
    sourceRef: 'Epigraphia Carnatica & Anvaya Nādu 3D Archive',
    relatedRoute: '#/3d-world/hampi/lakshmi-narasimha',
    relatedLabel: 'Inspect Narasimha in 3D',
    summary: '6.7-meter tall monolithic granite sculpture carved directly in place from a single natural boulder, protected by the seven-headed serpent Adisesha.',
    content: 'Consecrated in 1528 CE during the reign of King Krishnadevaraya, the Lakshmi Narasimha (popularly called Ugra Narasimha) is the largest monolithic statue in Hampi at roughly 6.7 meters (22 feet) tall. Sculptors carved the deity in situ directly out of a standing granite boulder without adding mortar joints or foundation blocks. Lord Narasimha, the lion-headed avatar of Vishnu, sits cross-legged in the yogic posture called Utkutikasana, held steady by a carved stone meditation strap (yoga-patta) wrapped around his knees. Above his ornate crown fans the protective canopy of the seven-headed cosmic serpent Adisesha. Historically, an image of Goddess Lakshmi sat on Narasimha’s left lap; it was damaged during the 1565 sack of the city, though remnants of her arm encircling his waist remain visible behind the torso. Immediately adjacent stands the Badavilinga, a monolithic Shiva lingam standing in a water-filled stone sanctum fed by a canal.',
    tags: ['lakshmi narasimha', 'ugra narasimha', 'monolith', 'adisesha', 'krishnadevaraya', '1528', 'granite', 'badavilinga', 'hampi', 'sculpture', '3d']
  },
  {
    id: 'hampi-virupaksha-royal',
    title: 'Virupaksha Temple & Royal Centre (Lotus Mahal)',
    siteSlug: 'hampi',
    siteName: 'Hampi',
    monumentSlug: 'virupaksha-temple',
    dynasty: 'Chalukya, Hoysala & Vijayanagara layers',
    period: '7th–16th Century CE',
    category: 'Living Heritage & Royal Architecture',
    sourceRef: 'Karnataka State Archaeology • Hampi Sacred Centre Survey',
    relatedRoute: '#/3d-world/hampi',
    relatedLabel: 'View Hampi Monuments',
    summary: 'Virupaksha is Hampi’s oldest continuously active shrine (50m east gopura and pinhole shadow chamber), while Lotus Mahal exemplifies Indo-Islamic Vijayanagara synthesis.',
    content: 'Dedicated to Lord Shiva as Virupaksha (Pampapati), the Virupaksha Temple is the oldest continuously functioning temple at Hampi, predating the Vijayanagara Empire with shrines dating back to the 7th century and expanded heavily under the Chalukyas, Hoysalas, and Vijayanagara kings. Its soaring nine-tiered eastern gopura rises around 50 meters above the colonnaded Hampi Bazaar. Inside the rear corridor sits a darkened chamber exhibiting a natural pinhole camera obscura effect, projecting an inverted shadow of the gopura onto an interior wall through a tiny aperture. In the Ranga Mandapa, ceiling murals depict episodes from the Ramayana, Mahabharata, and the sage Vidyaranya. South of the river corridor lies the Royal Centre, anchored by the secular Lotus Mahal inside the Zenana Enclosure—a graceful two-story pavilion combining Vijayanagara multi-tiered eaves with Indo-Islamic cusped arches and recessed ventilation geometry designed to keep the pavilion cool during intense Deccan summers. Nearby sit the domed Elephant Stables and the stepped Mahanavami Dibba platform.',
    tags: ['virupaksha', 'gopura', 'pinhole', 'camera obscura', 'lotus mahal', 'zenana', 'royal centre', 'elephant stables', 'mahanavami dibba', 'hampi', 'shiva']
  },
  {
    id: 'hampi-4hour-guide',
    title: 'Hampi in Four Hours — Prioritized Visitor Itinerary',
    siteSlug: 'hampi',
    siteName: 'Hampi',
    monumentSlug: null,
    dynasty: 'Vijayanagara Heritage Circuit',
    period: 'Practical Field Guide',
    category: 'Visiting Plan',
    sourceRef: 'Anvaya Nādu Field Route Notes • Hampi Core Circuit',
    relatedRoute: '#/3d-world/hampi',
    relatedLabel: 'Preview Hampi in 3D',
    summary: 'Focused 4-hour route covering Virupaksha Temple, Lakshmi Narasimha & Badavilinga, the Royal Centre (Lotus Mahal & Elephant Stables), and Vijaya Vittala Stone Chariot.',
    content: 'If you have only four hours in Hampi, prioritize a compact loop to balance history, sculpture, and architecture without rushing across the vast ruins: Hour 1 (0:00–1:00): Start at the living Virupaksha Temple and Hampi Bazaar—observe the 50-meter eastern gopura, Ranga Mandapa ceiling paintings, and the inverted pinhole shadow chamber. Hour 2 (1:00–1:45): Stop briefly at the Hemakuta Hill temple group above Virupaksha for early pre-Vijayanagara stone shrines and views, then descend to the monolithic Lakshmi Narasimha and the adjacent water-filled Badavilinga. Hour 3 (1:45–2:45): Move south to the Royal Centre to view the Zenana Enclosure’s Lotus Mahal (Indo-Islamic passive-cooling pavilion) and the adjacent Elephant Stables, plus a quick stop at Queen’s Bath or Mahanavami Dibba if time allows. Hour 4 (2:45–4:00): Finish at the Vijaya Vittala Temple complex (ideally late afternoon for warm light on granite)—take the electric buggy from the parking gate, inspect the interlocking Stone Chariot of Garuda, and admire the Maha Mandapa’s musical pillars from outside. Carry drinking water, wear sun protection, and reserve comfortable walking footwear because granite surfaces absorb heat rapidly.',
    tags: ['four hours', '4 hours', '4-hour', 'itinerary', 'what should i see', 'plan', 'route', 'short visit', 'hampi', 'guide', 'tips', 'schedule']
  },

  // --------------------------------------------------------------------------
  // BADAMI (BADAMI CHALUKYAS) — DEEP MVP COVERAGE
  // --------------------------------------------------------------------------
  {
    id: 'badami-overview',
    title: 'Badami (Vatapi) & the Early Chalukya Capital',
    siteSlug: 'badami',
    siteName: 'Badami',
    monumentSlug: null,
    dynasty: 'Badami Chalukyas',
    period: '540–757 CE (caves mainly 6th C. CE)',
    category: 'History & Geography',
    sourceRef: 'ASI Dharwad Circle • Badami Heritage Archive',
    relatedRoute: '#/3d-world/badami',
    relatedLabel: 'Open Badami Monuments',
    summary: 'Ancient Vatapi carved into iron-rich red sandstone cliffs wrapping around Agastya Lake, pioneering Deccan rock-cut temple architecture.',
    content: 'Badami, historically called Vatapi, served as the royal capital of the Early (Badami) Chalukya dynasty from Pulakeshin I (c. 543 CE) through Kirtivarman I, Mangalesha, and the celebrated emperor Pulakeshin II. Nestled in a dramatic canyon of iron-rich red sandstone cliffs overlooking the artificial Agastya Lake (Agastya Tirtha), Badami transformed raw cliff walls into some of southern India’s earliest surviving rock-cut Hindu and Jain cave sanctuaries. The dynasty’s political reach across the Deccan fostered open experimentation with rock-cut and early structural sandstone building, which later influenced Rashtrakuta rock-cut works (like Ellora) and Pallava architecture. Across Agastya Lake stand the structural Bhutanatha sandstone temples reflecting in the water, framed by northern cliff fortifications.',
    tags: ['badami', 'vatapi', 'chalukya', 'agastya lake', 'red sandstone', 'pulakeshin', 'mangalesha', 'bhutanatha', 'history', 'dynasty', 'importance']
  },
  {
    id: 'badami-caves-1-4',
    title: 'Badami Cave Temples 1 to 4 — Architectural Anatomy',
    siteSlug: 'badami',
    siteName: 'Badami',
    monumentSlug: 'badami-cave-1',
    dynasty: 'Badami Chalukyas',
    period: '6th–7th Century CE (Cave 3 inscribed 578 CE)',
    category: 'Rock-Cut Architecture',
    sourceRef: 'Old Kannada Inscription of Mangalesha (578 CE) • ASI Survey',
    relatedRoute: '#/3d-world/badami',
    relatedLabel: 'Explore Badami',
    summary: 'Four ascending cliff sanctuaries—Cave 1 (Shiva Nataraja), Cave 2 (Vishnu Trivikrama), Cave 3 (dated grand Vishnu cave), and Cave 4 (Jain Tirthankaras).',
    content: 'The four main caves are hollowed out sequentially upward along the southern red sandstone bluff. Each cave follows a clear rock-cut plan excavated from the front cliff inward: an open forecourt, a pillared verandah (mukha-mandapa), a deeper pillared hall (maha-mandapa), and a dark square inner sanctum (garbhagriha) at the back. Cave 1 (Shiva) sits lowest and features a celebrated 18-armed dancing Nataraja panel showing 81 classical Bharatanatyam dance poses alongside Harihara and Mahishasuramardini. Cave 2 (Vishnu) highlights towering reliefs of Varaha rescuing the earth and Vamana/Trivikrama striding across the cosmos. Cave 3 (Vishnu) is the largest and most ornate, carrying an invaluable Old Kannada inscription dated 578 CE by Prince Mangalesha; it includes colossal carvings of Vishnu seated on Ananta (Adisesha), Narasimha, and traces of original ceiling frescoes. Cave 4 (Jain) sits highest with reliefs of Parshvanatha and Mahavira overlooking Agastya Lake and the opposite Bhutanatha shrines. In simple language, these caves were not built by stacking stones—they were subtracted straight out of a solid mountain cliff.',
    tags: ['badami cave', 'cave 1', 'cave 2', 'cave 3', 'cave 4', 'nataraja', 'vishnu', 'jain', 'mangalesha', '578', 'rock-cut', 'sandstone', 'simple', 'architecture', 'inscription']
  },
  {
    id: 'badami-4hour-guide',
    title: 'Badami in Four Hours — Cliff Caves & Lake Loop',
    siteSlug: 'badami',
    siteName: 'Badami',
    monumentSlug: null,
    dynasty: 'Badami Chalukya Circuit',
    period: 'Practical Field Guide',
    category: 'Visiting Plan',
    sourceRef: 'Anvaya Nādu Field Route Notes • Bagalkot Circuit',
    relatedRoute: '#/3d-world/badami',
    relatedLabel: 'View Badami Guide',
    summary: 'Compact 4-hour itinerary covering Caves 1–4, the shoreline walk around Agastya Lake to Bhutanatha Temples, and Badami Archaeological Museum.',
    content: 'With four hours in Badami: Spend the first 90 minutes climbing the four red sandstone Cave Temples (start early morning or late afternoon when low sunlight illuminates the west-facing verandahs)—take extra time at Cave 1’s Nataraja relief, Cave 3’s dated inscription and bracket figures, and Cave 4’s panoramic lake lookout. Next (45 minutes), follow the lakeside path around Agastya Lake to the Bhutanatha temple group, where structural Chalukya sandstone towers meet the calm water. Spend 45 minutes visiting the ASI Archaeological Museum at the foot of the northern hill (closed Fridays) to examine loose Chalukya reliefs and the famous Lajja Gauri sculpture, and use the final 60 minutes either ascending the lower steps of the North Fort (Upper Shivalaya) for sweeping canyon views or traveling onward toward Pattadakal (~22 km away).',
    tags: ['four hours', '4 hours', '4-hour', 'badami', 'itinerary', 'what should i see', 'plan', 'museum', 'bhutanatha', 'route', 'guide']
  },

  // --------------------------------------------------------------------------
  // PATTADAKAL (EARLY CHALUKYAS) — DEEP MVP COVERAGE
  // --------------------------------------------------------------------------
  {
    id: 'pattadakal-overview',
    title: 'Pattadakal — Royal Coronation Sanctuary & UNESCO Ensemble',
    siteSlug: 'pattadakal',
    siteName: 'Pattadakal',
    monumentSlug: null,
    dynasty: 'Badami Chalukyas',
    period: '7th–8th Century CE (c. 740 CE peak)',
    category: 'World Heritage & Synthesis',
    sourceRef: 'UNESCO World Heritage List No. 239 • Pattadakal Epigraphs',
    relatedRoute: '#/3d-world/pattadakal',
    relatedLabel: 'Open Pattadakal',
    summary: 'Known as "stone of coronation", Pattadakal stands on the Malaprabha River uniting southern Dravidian and northern Nagara temple styles side by side.',
    content: 'Pattadakal (ancient Kisuvolal / Raktapura) sits on the left bank of the Malaprabha River in Bagalkot district and functioned as the ceremonial coronation site of the Badami Chalukyas. Its UNESCO World Heritage designation celebrates an extraordinary architectural dialogue: within one riverfront complex, southern Dravidian pyramidal towers (vimanas) stand right beside northern Nagara curvilinear spires (rekha-prasada shikharas), laying the foundation for the hybrid Vesara tradition of Karnataka. Unlike anonymous medieval monuments, several Pattadakal shrines carry inscriptions naming their master architects, including Gundan Anivaritachari and Sarvasiddhi Achari. Major temples in the complex include Virupaksha, Mallikarjuna, Sangameshwara, Galaganatha, Kashi Vishwanatha, Papanatha, and the nearby Rashtrakuta-period Jain Narayana temple.',
    tags: ['pattadakal', 'coronation', 'unesco', 'malaprabha', 'chalukya', 'dravidian', 'nagara', 'vesara', 'synthesis', 'importance', 'why', 'dynasty', 'architects']
  },
  {
    id: 'pattadakal-virupaksha-papanatha',
    title: 'Virupaksha, Mallikarjuna & Papanatha Temples',
    siteSlug: 'pattadakal',
    siteName: 'Pattadakal',
    monumentSlug: 'pattadakal-virupaksha',
    dynasty: 'Badami Chalukyas',
    period: 'c. 740–745 CE',
    category: 'Dravidian & Nagara Forms',
    sourceRef: 'Queen Lokamahadevi & Trailokyamahadevi Inscriptions',
    relatedRoute: '#/3d-world/pattadakal',
    relatedLabel: 'View Pattadakal Monuments',
    summary: 'Queen Lokamahadevi built the monumental Dravidian Virupaksha (Lokeshwara) temple, while Papanatha and Galaganatha showcase soaring northern Nagara spires.',
    content: 'Commissioned around 740 CE by Queen Lokamahadevi to commemorate her husband Vikramaditya II’s victories over the Pallavas of Kanchipuram, the Virupaksha Temple (originally Lokeshwara) is the grandest monument at Pattadakal. Inspired by the Kailasanatha Temple at Kanchipuram, it uses a mature southern Dravidian tiered vimana, a separate Nandi pavilion, richly carved sandstone walls recounting the Ramayana and Mahabharata, and sturdy interior pillars banded with epic narrative panels. Next to it stands the slightly smaller Mallikarjuna (Trailokyeshwara) Temple commissioned by her sister Queen Trailokyamahadevi. Contrast these with Galaganatha and Kashi Vishwanatha, which display curved beehive-shaped northern Nagara towers crowned by ribbed stone discs (amalakas). The elongated Papanatha Temple further south blends a southern ground layout with a northern curved tower—an early textbook experiment in hybrid design. In simple terms, walking across Pattadakal lets you see India’s two major temple blueprints side by side.',
    tags: ['virupaksha', 'lokeshwara', 'lokamahadevi', 'mallikarjuna', 'papanatha', 'galaganatha', 'dravidian', 'nagara', 'vikramaditya', 'pattadakal', 'simple', 'architecture', 'sandstone']
  },
  {
    id: 'pattadakal-4hour-guide',
    title: 'Pattadakal in Four Hours — Comparative Style Walk',
    siteSlug: 'pattadakal',
    siteName: 'Pattadakal',
    monumentSlug: null,
    dynasty: 'Badami–Aihole–Pattadakal Circuit',
    period: 'Practical Field Guide',
    category: 'Visiting Plan',
    sourceRef: 'Anvaya Nādu Field Route Notes • Malaprabha Valley',
    relatedRoute: '#/3d-world/pattadakal',
    relatedLabel: 'Explore Pattadakal',
    summary: 'Pace 2 hours inside the main complex comparing Dravidian vs. Nagara towers, plus the Jain Narayana Temple and a short onward drive to Aihole (~13 km).',
    content: 'The main Pattadakal enclosure is compact and walkable, so four hours allows either deep study or a combined Pattadakal–Aihole stretch. Spend the first 45 minutes reading the architectural skyline from the lawn: spot the stepped pyramidal towers of Sangameshwara, Mallikarjuna, and Virupaksha next to the curved northern spires of Galaganatha and Kashi Vishwanatha. Take 60 minutes inside Virupaksha and Mallikarjuna studying epic pillar reliefs (including Ravana shaking Mount Kailasa and Rama-Vali scenes) and the architect inscriptions. Spend 30 minutes at Papanatha Temple at the southern end, then 20 minutes visiting the quieter Jain Narayana Temple about 500 meters west. With the remaining ~85 minutes, you can comfortably drive the 13 km northeast along the Malaprabha valley to Aihole’s Durga and Lad Khan temples.',
    tags: ['four hours', '4 hours', '4-hour', 'pattadakal', 'itinerary', 'what should i see', 'aihole', 'walk', 'plan', 'route', 'guide']
  },

  // --------------------------------------------------------------------------
  // AIHOLE (EARLY CHALUKYAS) — DEEP MVP COVERAGE
  // --------------------------------------------------------------------------
  {
    id: 'aihole-overview',
    title: 'Aihole — The Cradle of Indian Temple Architecture',
    siteSlug: 'aihole',
    siteName: 'Aihole',
    monumentSlug: null,
    dynasty: 'Early Chalukyas (and later Rashtrakuta/Kalyani Chalukya)',
    period: '5th–12th Century CE',
    category: 'Architectural Laboratory',
    sourceRef: 'ASI Aihole Complex Documentation • Malaprabha Valley Survey',
    relatedRoute: '#/3d-world/aihole',
    relatedLabel: 'Open Aihole',
    summary: 'Home to over 120 surviving sandstone shrines where builders tested flat roofs, apsidal plans, rock-cut caves, and early towers.',
    content: 'Situated along the Malaprabha River east of Pattadakal, Aihole (ancient Ayyavole / Aryapura) contains more than 120 historic Hindu, Buddhist, and Jain shrines spread around the village and sandstone ridge. Art historians often call it the "cradle of Indian temple architecture" because Early Chalukya masons treated Aihole as a design laboratory. Rather than repeating a single formula, builders experimented with flat-roofed pillared halls (Lad Khan), Buddhist-inspired rounded apsidal plans (Durga Temple), stepped pyramidal roofs (Huchimalli Gudi), rock-cut caves (Ravana Phadi), and hill-top Jain sanctuaries (Meguti). A famous Sanskrit inscription at the Meguti Jain Temple, composed by court poet Ravikirti in 634–635 CE, celebrates Emperor Pulakeshin II and even references the classical poets Kalidasa and Bharavi.',
    tags: ['aihole', 'cradle', '120 temples', 'ayyavole', 'chalukya', 'ravikirti', 'meguti', 'pulakeshin', 'importance', 'why', 'dynasty', 'architecture', 'sandstone']
  },
  {
    id: 'aihole-durga-ladkhan',
    title: 'Durga Temple, Lad Khan Temple & Meguti Hill',
    siteSlug: 'aihole',
    siteName: 'Aihole',
    monumentSlug: 'durga-temple',
    dynasty: 'Early Chalukyas',
    period: '5th–8th Century CE',
    category: 'Key Monuments',
    sourceRef: 'ASI Aihole Archaeological Museum Notes • Meguti Inscription (634 CE)',
    relatedRoute: '#/3d-world/aihole',
    relatedLabel: 'View Aihole Monuments',
    summary: 'Durga Temple showcases a rare curved apsidal (elephant-back) peristyle plan, while Lad Khan models early flat-roofed hall temples and Meguti holds the 634 CE Ravikirti inscription.',
    content: 'Aihole’s standout monument is the Durga Temple (late 7th–8th century CE)—named not after the goddess Durga, but from the Kannada word "durg" meaning fortress wall, as it stood near an old fortified enclosure. Its rare semi-circular apsidal plan (Gajaprishtha, meaning "elephant-back") wraps an open pillared circumambulatory verandah around an inner shrine crowned by a now-truncated northern Nagara spire, with crisp niche reliefs of Mahishasuramardini, Narasimha, and Shiva. Nearby stands Lad Khan Temple (one of Aihole’s earliest surviving structural temples, originally dedicated to Shiva and later named after a resident who lived there), built like an assembly hall with a gently sloping stone roof, square perforated stone windows, and an upper shrine chamber. On the sandstone ridge above rises the Meguti Jain Temple (634 CE), noted for its historic Ravikirti inscription, while the rock-cut Ravana Phadi cave showcases elongated Chalukya dancing Shiva reliefs.',
    tags: ['durga temple', 'apsidal', 'gajaprishtha', 'elephant back', 'lad khan', 'meguti', 'ravana phadi', 'ravikirti', 'aihole', 'simple', 'architecture', 'fort']
  },
  {
    id: 'aihole-4hour-guide',
    title: 'Aihole in Four Hours — Laboratory of Stone Walk',
    siteSlug: 'aihole',
    siteName: 'Aihole',
    monumentSlug: null,
    dynasty: 'Early Chalukya Circuit',
    period: 'Practical Field Guide',
    category: 'Visiting Plan',
    sourceRef: 'Anvaya Nādu Field Route Notes • Aihole Heritage Village',
    relatedRoute: '#/3d-world/aihole',
    relatedLabel: 'Explore Aihole',
    summary: 'Spend 4 hours seeing the Durga Temple complex & museum, Lad Khan & Gaudara Gudi, rock-cut Ravana Phadi cave, and sunset views from Meguti Jain Hill.',
    content: 'Four hours gives enough breathing room to experience Aihole’s diversity beyond the headline monument. Hour 1: Start inside the main Durga Temple garden—walk the curved colonnaded verandah, inspect the relief niches, and visit the small on-site Archaeological Museum displaying early stone sculptures. Hour 2: Explore the neighboring Lad Khan, Kontigudi, and Gaudara Gudi shrines to observe how simple flat-roofed pillared halls evolved into sanctum temples. Hour 3: Head to the Ravana Phadi rock-cut cave to view its bold 6th-century Shiva sculptures carved inside the low sandstone ledge. Hour 4: Climb the stone steps to Meguti Jain Temple (634 CE) on the ridge for sweeping views over Aihole’s scattered shrines and the Malaprabha plain—an ideal way to grasp how many monuments cluster inside a single village.',
    tags: ['four hours', '4 hours', '4-hour', 'aihole', 'itinerary', 'what should i see', 'durga', 'lad khan', 'meguti', 'ravana phadi', 'guide', 'plan']
  },

  // --------------------------------------------------------------------------
  // BELUR, HALEBIDU, SOMANATHAPURA (HOYSALA DYNASTY)
  // --------------------------------------------------------------------------
  {
    id: 'belur-chennakeshava',
    title: 'Chennakeshava Temple at Belur (Hoysala Soapstone)',
    siteSlug: 'belur',
    siteName: 'Belur',
    monumentSlug: 'chennakeshava-temple',
    dynasty: 'Hoysala Dynasty (King Vishnuvardhana)',
    period: '1117 CE (over 100 years to finish intricate work)',
    category: 'Hoysala Architecture & 3D Asset',
    sourceRef: 'UNESCO Sacred Ensembles of the Hoysalas (2023) • Anvaya Nādu 3D Archive',
    relatedRoute: '#/3d-world/belur/chennakeshava-temple',
    relatedLabel: 'Inspect Chennakeshava in 3D',
    summary: 'Built in 1117 CE from chloritic schist (soapstone) on a star-shaped jagati platform, famed for 42 undercut Madanika bracket figures and lathe-turned pillars.',
    content: 'Commissioned by Hoysala King Vishnuvardhana in 1117 CE in ancient Velapura (Belur) to celebrate his victory over the Cholas at Talakad, the Chennakeshava Temple is a crowning jewel of Karnataka’s Hoysala architecture and a UNESCO World Heritage monument (part of the Sacred Ensembles of the Hoysalas, inscribed in 2023). Sculptors chose greenish-grey chloritic schist (soapstone), which is relatively soft and pliant when freshly quarried but hardens upon exposure to air—allowing jewelry-like undercut detailing, delicate beads, and hollow carving impossible in coarse granite. The temple sits on a raised star-shaped (stellate) platform called a jagati that creates an open circumambulation walkway matching the building’s zigzag perimeter. Around its overhanging eaves stand 42 famous Madanika (Shalabhanjika) bracket figures depicting dancers, musicians, and huntresses, including the famed Darpana Sundari (Lady with a Mirror). Inside, dark polished lathe-turned pillars support an intricately sculpted central ceiling dome (bhuvaneshwari).',
    tags: ['belur', 'chennakeshava', 'hoysala', 'vishnuvardhana', '1117', 'soapstone', 'chloritic schist', 'madanika', 'star', 'stellate', 'jagati', 'unesco', '3d', 'simple', 'architecture', 'dynasty']
  },
  {
    id: 'halebidu-somanathapura',
    title: 'Halebidu & Somanathapura — Mature Hoysala Ensembles',
    siteSlug: 'halebidu',
    siteName: 'Halebidu',
    monumentSlug: 'hoysaleshwara-temple',
    dynasty: 'Hoysala Dynasty',
    period: '12th–13th Century CE (Somanathapura 1268 CE)',
    category: 'Hoysala Architecture',
    sourceRef: 'UNESCO Sacred Ensembles of the Hoysalas • Hassan & Mysuru Survey',
    relatedRoute: '#/3d-world/halebidu',
    relatedLabel: 'Explore Halebidu',
    summary: 'Halebidu’s twin Hoysaleshwara temple holds continuous narrative friezes; Somanathapura’s Keshava temple exemplifies a complete three-shrine (trikuta) plan.',
    content: 'Together with Belur, Halebidu (ancient Dwarasamudra) and Somanathapura complete the UNESCO Sacred Ensembles of the Hoysalas. At Halebidu, the 12th-century Hoysaleshwara Temple is a twin-shrined (dvikuta) Shiva monument built by Ketamalla under King Vishnuvardhana. Its outer walls carry continuous horizontal narrative bands around the entire star-shaped base: bottom rows of elephants (symbolizing strength), lions (courage), floral scrolls (beauty), horses (speed), followed by episodes from the Ramayana, Mahabharata, and Bhagavata Purana—with no two carved panels repeating identically. At Somanathapura near Mysuru, the 1268 CE Prasanna Chennakeshava (Keshava) Temple commissioned under commander Somanatha represents the perfected three-shrined (trikuta) Hoysala plan with all three intricately carved stone towers still intact on a 16-pointed stellate platform.',
    tags: ['halebidu', 'hoysaleshwara', 'dwarasamudra', 'somanathapura', 'keshava', 'trikuta', 'dvikuta', 'hoysala', 'friezes', 'soapstone', 'unesco', 'sculpture']
  },

  // --------------------------------------------------------------------------
  // OTHER CATALOGUED KARNATAKA HERITAGE DESTINATIONS
  // --------------------------------------------------------------------------
  {
    id: 'shravanabelagola-bahubali',
    title: 'Shravanabelagola & the Gommateshwara Monolith',
    siteSlug: 'shravanabelagola',
    siteName: 'Shravanabelagola',
    monumentSlug: 'gommateshwara-monolith',
    dynasty: 'Western Ganga Dynasty',
    period: '981 CE (minister Chavundaraya)',
    category: 'Jain Heritage & Monoliths',
    sourceRef: 'Western Ganga Epigraphs • Hassan Heritage Archive',
    relatedRoute: '#/3d-world/shravanabelagola/gommateshwara-monolith',
    relatedLabel: 'Inspect Gommateshwara in 3D',
    summary: 'A 57-foot free-standing monolithic grey granite statue of Gommateshwara (Bahubali) sculpted atop Vindhyagiri Hill, bathed during Mahamastakabhisheka every 12 years.',
    content: 'Shravanabelagola in Hassan district is one of India’s foremost Jain pilgrimage centers, framed by two granite hills—Vindhyagiri (Indragiri) and Chandragiri—on either side of the reflective Belagola pond. Atop Vindhyagiri stands the monumental 57-foot (17.4-meter) monolithic statue of Gommateshwara (Lord Bahubali), carved from a single fine-grained grey granite tor around 981 CE by the Western Ganga minister and general Chavundaraya. Depicted standing upright in the Kayotsarga meditation posture with creeper vines (madhavi) winding around his limbs and anthills at his feet, the statue conveys serene stillness and renunciation. Every 12 years, devotees gather for the Mahamastakabhisheka anointing ceremony. Opposite on Chandragiri lie earlier Jain basadis and inscriptions recalling Emperor Chandragupta Maurya’s traditional association with the hill.',
    tags: ['shravanabelagola', 'gommateshwara', 'bahubali', 'jain', 'ganga', 'chavundaraya', '981', 'granite', 'monolith', 'mahamastakabhisheka', 'hassan']
  },
  {
    id: 'mysuru-srirangapatna',
    title: 'Mysuru & Srirangapatna — Wadiyar & Kaveri Heritage',
    siteSlug: 'mysuru',
    siteName: 'Mysuru',
    monumentSlug: 'mysore-palace',
    dynasty: 'Mysore Wadiyars & Hyder Ali / Tipu Sultan Era',
    period: '14th–20th Century CE (Amba Vilas rebuilt 1912)',
    category: 'Palaces & River Forts',
    sourceRef: 'Mysuru Palace Board • Karnataka State Gazetteer',
    relatedRoute: '#/3d-world/mysuru',
    relatedLabel: 'Explore Mysuru',
    summary: 'Mysuru’s Indo-Saracenic Amba Vilas Palace and nearby island fortress Srirangapatna (Ranganathaswamy Temple and Daria Daulat Bagh) anchor southern Karnataka’s royal heritage.',
    content: 'Mysuru (Mysore), historic seat of the Wadiyar dynasty, is best known for Amba Vilas Palace (Mysore Palace), redesigned by architect Henry Irwin and completed in 1912 after an earlier wooden structure burned in 1897. Built of fine grey granite with deep pink marble domes, the three-story palace blends Hindu, Mughal, Rajput, and Gothic elements (Indo-Saracenic style) and features Belgian stained-glass peacock ceilings, carved rosewood doors, and ceremonial durbar halls illuminated during Dasara. Just north lies Srirangapatna, a fortified island encircled by the Kaveri River. It houses the ancient Sri Ranganathaswamy Temple (rooted in Ganga and Hoysala patronage, one of the major Pancharanga Kshetras) alongside Tipu Sultan’s 18th-century teakwood summer palace, Daria Daulat Bagh, celebrated for vivid murals depicting historical court scenes and the Battle of Pollilur.',
    tags: ['mysuru', 'mysore', 'palace', 'amba vilas', 'wadiyar', 'indo-saracenic', 'henry irwin', 'srirangapatna', 'tipu sultan', 'daria daulat', 'ranganathaswamy', 'kaveri']
  },
  {
    id: 'vijayapura-bidar',
    title: 'Vijayapura (Bijapur) & Bidar — Deccan Sultanate Architecture',
    siteSlug: 'vijayapura',
    siteName: 'Vijayapura',
    monumentSlug: 'gol-gumbaz',
    dynasty: 'Adil Shahi, Bahmani & Barid Shahi',
    period: '15th–17th Century CE (Gol Gumbaz 1656 CE)',
    category: 'Deccan Sultanate & Acoustics',
    sourceRef: 'ASI Mini Circle Vijayapura & Bidar Fort Archive',
    relatedRoute: '#/3d-world/vijayapura/gol-gumbaz',
    relatedLabel: 'Inspect Gol Gumbaz in 3D',
    summary: 'Northern Karnataka’s Deccan Sultanate capitals highlight basalt dome engineering at Gol Gumbaz (whispering gallery) and laterite fortifications with Persian tilework at Bidar.',
    content: 'Vijayapura (formerly Bijapur) flourished under the Adil Shahi dynasty and preserves some of the Deccan’s boldest Indo-Islamic stone engineering. Its centerpiece, Gol Gumbaz (built 1656 CE as the mausoleum of Sultan Muhammad Adil Shah), spans a gigantic square chamber capped by an unsupported masonry dome roughly 44 meters in external diameter using intersecting stone arches (pendentives). Around the dome’s interior runs the famous Whispering Gallery, where even a faint whisper echoes seven to ten times around the curved plaster wall. Nearby Ibrahim Rauza pairs balanced minarets and delicate stucco ornament. Further northeast, Bidar served as capital of the Bahmani and later Barid Shahi dynasties, marked by a triple-moated red laterite citadel (Bidar Fort), the grand 15th-century Mahmud Gawan Madrasa inlaid with Persian-style glazed tiles, and the mother-of-pearl woodwork of Rangin Mahal.',
    tags: ['vijayapura', 'bijapur', 'gol gumbaz', 'whispering gallery', 'adil shahi', 'dome', 'ibrahim rauza', 'bidar', 'bahmani', 'mahmud gawan', 'madrasa', 'laterite', 'basalt']
  },

  // --------------------------------------------------------------------------
  // CROSS-SITE ARCHITECTURAL & CIRCUIT GUIDES
  // --------------------------------------------------------------------------
  {
    id: 'karnataka-styles-stones',
    title: 'Karnataka Temple Styles & Stone Mediums Explained Simply',
    siteSlug: null,
    siteName: 'All Karnataka',
    monumentSlug: null,
    dynasty: 'Chalukya • Hoysala • Vijayanagara • Deccan Sultanate',
    period: '6th–20th Century CE',
    category: 'Architectural Primer',
    sourceRef: 'Anvaya Nādu Comparative Architecture Notes',
    relatedRoute: '#/explore',
    relatedLabel: 'Browse All 12 Destinations',
    summary: 'How stone geology shaped Karnataka’s monuments: red sandstone in Badami–Pattadakal–Aihole, carveable soapstone in Belur–Halebidu, tough granite in Hampi, and basalt/laterite in the north.',
    content: 'A simple way to understand Karnataka’s architectural heritage is to follow the stone beneath the builders’ feet. In Northern Karnataka (Aihole, Badami, Pattadakal, 6th–8th C. CE), Badami Chalukyas carved iron-rich red sandstone cliffs and masonry blocks, testing flat roofs, apsidal plans, stepped southern Dravidian towers (vimanas), and curved northern Nagara towers side by side. In Southern Karnataka (Belur, Halebidu, Somanathapura, 12th–13th C. CE), Hoysalas switched to soft chloritic schist (soapstone) that hardened in the sun, turning star-shaped temples into lace-like stone jewelry. In Central Karnataka (Hampi, 14th–16th C. CE), Vijayanagara builders worked hard local granite, trading delicate micro-filigree for monumental scale, soaring gopuras, pillared halls, and interlocking granite joinery. In the Deccan plains (Vijayapura, Bidar, 15th–17th C. CE), Sultanate engineers used dark basalt, brick, lime mortar, and red laterite to build vast unsupported domes, vaults, forts, and acoustic galleries.',
    tags: ['simple', 'styles', 'stone', 'granite', 'sandstone', 'soapstone', 'chloritic schist', 'basalt', 'laterite', 'dravidian', 'nagara', 'vesara', 'difference', 'compare', 'karnataka', 'architecture']
  },
  {
    id: 'mvp-heritage-circuit',
    title: 'The Northern & Central Karnataka Circuit (Hampi–Aihole–Pattadakal–Badami)',
    siteSlug: null,
    siteName: 'Heritage Circuit',
    monumentSlug: null,
    dynasty: 'Early Chalukya → Vijayanagara',
    period: '6th–16th Century CE',
    category: 'Circuit Overview',
    sourceRef: 'Anvaya Nādu Project Synopsis • Initial Heritage Circuit',
    relatedRoute: '#/explore',
    relatedLabel: 'Explore Heritage Corridors',
    summary: 'Connecting Aihole, Badami, Pattadakal, and Hampi reveals a continuous 1,000-year story of Indian stone architecture within a single regional corridor.',
    content: 'Anvaya Nādu’s initial heritage circuit unites four interconnected sites across Central and Northern Karnataka: Aihole (the experimental cradle with 120+ shrines), Badami (6th-century red sandstone cave temples around Agastya Lake), Pattadakal (the 8th-century UNESCO coronation sanctuary uniting Dravidian and Nagara towers), and Hampi (the 14th–16th-century imperial Vijayanagara capital on the Tungabhadra). Geographically, Badami, Pattadakal (~22 km from Badami), and Aihole (~13 km from Pattadakal) sit tightly clustered in the Malaprabha valley of Bagalkot district, while Hampi lies roughly 140–160 km southeast across the Deccan plain. Reading them chronologically—Aihole → Badami → Pattadakal → Hampi—traces how modest sandstone shrines evolved into towering imperial granite cities over a full millennium.',
    tags: ['circuit', 'route', 'hampi', 'aihole', 'pattadakal', 'badami', 'order', 'chronology', 'distance', 'connect', 'karnataka', 'overview', 'trail']
  },
  {
    id: 'karnataka-senior-accessibility',
    title: 'Senior Citizen, Wheelchair & Medical Access Across Karnataka Sites',
    siteSlug: null,
    siteName: 'Karnataka Accessibility Guide',
    monumentSlug: null,
    dynasty: 'Visitor Accessibility & Care',
    period: 'Practical Site Access',
    category: 'Accessibility & Senior Travel',
    sourceRef: 'Anvaya Nādu Field Accessibility Survey • ASI Visitor Facilities',
    relatedRoute: '#/roadmap',
    relatedLabel: 'Plan Senior-Friendly Package',
    summary: 'Mysuru, Belur, Halebidu, Somanathapura, Srirangapatna, and Pattadakal offer flat, wheelchair/ramp-friendly grounds; Hampi offers electric buggies at Vittala; Badami Caves and Shravanabelagola involve steep steps.',
    content: 'For senior citizens and travellers needing wheelchair or low-step access in Karnataka: Mysuru (Amba Vilas Palace provides free wheelchairs, paved pathways, ramps, and lift access, with full city hospitals nearby), Belur (paved lawns, entry ramps, and wheelchairs near the ASI gate; government hospital & medical stores within 1 km), Halebidu (level garden lawns and gentle ramps), Somanathapura (flat compact courtyard), Srirangapatna (level Daria Daulat Bagh gardens), and Pattadakal (barrier-free flat garden paths and entrance wheelchairs) are the easiest sites. At Hampi, Vijaya Vittala Temple operates battery-operated electric buggies from the parking gate and provides wheelchairs, though Virupaksha and Hemakuta have stone thresholds; Hospet (~12 km) and Kamalapura (~4 km) provide medical stores and clinics. Challenging sites with steep stone steps include Badami Caves (though the lakeside Bhutanatha road and museum are flat; Badami Taluk Hospital and pharmacies are ~1.5 km away), Vijayapura Gol Gumbaz’s upper Whispering Gallery (120+ spiral stairs, though the ground mausoleum hall and gardens are flat), and Shravanabelagola Vindhyagiri (~650+ steps, where traditional carried palanquins/dolis can be hired at the base). For senior packages, travel with a private cab, schedule walking between 6:30–10:30 AM, carry socks for hot stone floors, and use the Heritage Map’s Medical Stores & Hospitals lookup.',
    tags: ['senior', 'elderly', 'wheelchair', 'buggy', 'ramp', 'steps', 'stairs', 'medical', 'pharmacy', 'hospital', 'accessible', 'accessibility', 'mobility', 'package', 'knee']
  },
  {
    id: 'sringeri-vidyashankara',
    title: 'Vidyashankara Stone Temple, Sringeri',
    siteSlug: 'sringeri',
    siteName: 'Sringeri',
    monumentSlug: 'vidyashankara-temple',
    dynasty: 'Early Vijayanagara & Hoysala Transition',
    period: '14th Century CE (1338–1357 CE)',
    category: 'Temples & Astronomical Architecture',
    sourceRef: 'ASI Vidyashankara Temple Monograph • Anvaya Nādu 3D Archive',
    relatedRoute: '#/3d-world/sringeri/vidyashankara-temple',
    relatedLabel: 'Inspect Vidyashankara Temple in 3D',
    summary: 'Built overlooking the Tunga River, Vidyashankara Temple bridges Hoysala stellate stonework and Vijayanagara architecture and features 12 solar zodiac pillars.',
    content: 'Constructed in the mid-14th century in Sringeri (Chikkamagaluru district) in honor of sage Vidyatirtha with patronage from early Vijayanagara rulers Harihara I and Bukka Raya I, the Vidyashankara Stone Temple sits on an elevated carved granite platform along the Tunga River. Its dual-apsidal plan unites Hoysala-style horizontal basement friezes (elephants, horses, lions, and epics) with early Vijayanagara granite structural proportions. Inside the main hall stand twelve famous Rashi (zodiac) pillars arranged so sunrise rays fall sequentially upon the pillar of the corresponding solar month.',
    tags: ['sringeri', 'vidyashankara', 'zodiac', 'rashi', 'pillars', 'tunga', 'chikkamagaluru', 'hoysala', 'vijayanagara', 'stone temple', '3d']
  },
  {
    id: 'murudeshwar-coastal',
    title: 'Murudeshwar Temple & Raja Gopuram (Coastal Karnataka)',
    siteSlug: 'murudeshwar',
    siteName: 'Murudeshwar',
    monumentSlug: 'murudeshwar-temple',
    dynasty: 'Coastal Dravidian Heritage',
    period: 'Ancient Coastal Sanctuary • 2008 CE Raja Gopuram',
    category: 'Coastal Temples & Gopurams',
    sourceRef: 'Uttara Kannada District Heritage Gazetteer • Anvaya Nādu 3D Archive',
    relatedRoute: '#/3d-world/murudeshwar/murudeshwar-temple',
    relatedLabel: 'Inspect Murudeshwar in 3D',
    summary: 'Built on the Kanduka Giri peninsula overlooking the Arabian Sea in Uttara Kannada, Murudeshwar combines an ancient coastal Shiva sanctum with a towering 20-story Dravidian Raja Gopuram and oceanfront Shiva statue.',
    content: 'Located on the dramatic Kanduka Giri headland surrounded on three sides by the Arabian Sea in Bhatkal taluk, Uttara Kannada district, Murudeshwar is one of Coastal Karnataka’s landmark sacred complexes. Linked traditionally with the Gokarna Atmalinga legend where the sacred Mridesha Linga settled by the sea, the historic temple complex today rises behind an ornate 237-foot, 20-story Raja Gopuram inspired by classical Chalukya, Kadamba, and Dravidian sculptural proportions, complete with twin life-size elephant guardians and an internal elevator to the viewing gallery. Behind the sanctum sits a 123-foot seated statue of Lord Shiva facing the Arabian Sea.',
    tags: ['murudeshwar', 'mrudeshwar', 'coastal', 'uttara kannada', 'bhatkal', 'gopuram', 'shiva', 'kanduka giri', 'arabian sea', 'atmalinga', '3d']
  }
];

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'of', 'to', 'in',
  'for', 'with', 'about', 'me', 'tell', 'what', 'why', 'how', 'does', 'did',
  'can', 'you', 'this', 'that', 'these', 'those', 'are', 'was', 'were', 'be',
  'it', 'its', 'my', 'have', 'only', 'if', 'i', 'do', 'from', 'by', 'as', 'into'
]);

const SITE_KEYWORDS = {
  hampi: ['hampi', 'vijayanagara', 'vittala', 'chariot', 'narasimha', 'virupaksha', 'lotus mahal', 'tungabhadra', 'krishnadevaraya', 'badavilinga'],
  badami: ['badami', 'vatapi', 'agastya', 'cave 1', 'cave 2', 'cave 3', 'cave 4', 'mangalesha', 'bhutanatha', 'nataraja'],
  pattadakal: ['pattadakal', 'lokeshwara', 'lokamahadevi', 'papanatha', 'mallikarjuna', 'galaganatha', 'coronation', 'kisuvolal'],
  aihole: ['aihole', 'durga temple', 'lad khan', 'meguti', 'ravana phadi', 'ravikirti', 'ayyavole', 'gajaprishtha', 'apsidal'],
  belur: ['belur', 'chennakeshava', 'madanika', 'velapura', 'vishnuvardhana', 'hoysala'],
  halebidu: ['halebidu', 'hoysaleshwara', 'dwarasamudra'],
  somanathapura: ['somanathapura', 'trikuta', 'somnathpur'],
  shravanabelagola: ['shravanabelagola', 'gommateshwara', 'bahubali', 'chavundaraya', 'mahamastakabhisheka'],
  mysuru: ['mysuru', 'mysore', 'amba vilas', 'wadiyar', 'dasara', 'srirangapatna', 'tipu', 'daria daulat'],
  srirangapatna: ['srirangapatna', 'ranganathaswamy', 'tipu', 'daria daulat'],
  vijayapura: ['vijayapura', 'bijapur', 'gol gumbaz', 'whispering', 'adil shahi', 'ibrahim rauza'],
  bidar: ['bidar', 'mahmud gawan', 'bahmani', 'rangin mahal'],
  sringeri: ['sringeri', 'vidyashankara', 'tunga', 'zodiac', 'rashi', 'chikkamagaluru', 'sharada'],
  murudeshwar: ['murudeshwar', 'mrudeshwar', 'murdeshwar', 'kanduka giri', 'uttara kannada', 'bhatkal', 'coastal']
};

function normalizeToken(token) {
  let t = token.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (t.length > 4 && t.endsWith('ing')) t = t.slice(0, -3);
  else if (t.length > 4 && t.endsWith('ies')) t = t.slice(0, -3) + 'y';
  else if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) t = t.slice(0, -1);
  return t;
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map(normalizeToken)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

/**
 * Retrieves the top-K most relevant knowledge base entries for a user question,
 * optional site/monument scoping, and optional guide mode.
 */
export function retrieveHeritageContext({ query, siteSlug = null, monumentSlug = null, mode = 'balanced', topK = 4 }) {
  const lowerQuery = String(query || '').toLowerCase().trim();
  const queryTokens = tokenize(lowerQuery);
  const queryTokenSet = new Set(queryTokens);

  // Detect any site explicitly mentioned in the question
  const detectedSites = new Set();
  for (const [slug, words] of Object.entries(SITE_KEYWORDS)) {
    if (words.some((w) => lowerQuery.includes(w))) {
      detectedSites.add(slug);
    }
  }

  const wantsItinerary = /four hour|4 hour|4-hour|itinerary|short visit|half day|half-day|what should i see|plan|schedule/.test(lowerQuery) || mode === 'four-hour';
  const wantsSimple = /simple|easy|beginner|explain|plain|eli5/.test(lowerQuery) || mode === 'simple';
  const wantsDynasty = /dynasty|built|king|queen|ruler|who|when|period|century|date/.test(lowerQuery);
  const wantsImportance = /important|significance|special|famous|why|unesco/.test(lowerQuery);
  const wantsAccessibility = /senior|elderly|wheelchair|ramp|stairs|steps|medical|pharmacy|hospital|accessible|accessibility|mobility|knee|walk|buggy/.test(lowerQuery);

  // Map closely related catalog slugs onto shared knowledge-base records
  const siteAlias = {
    somanathapura: 'halebidu',
    srirangapatna: 'mysuru',
    bidar: 'vijayapura'
  };
  const scopedSite = siteSlug && siteSlug !== 'all' ? (siteAlias[siteSlug] || siteSlug) : null;

  const scored = KNOWLEDGE_BASE.map((entry) => {
    let score = 0;

    // 1. Explicit site/monument scoping from UI selector
    if (scopedSite && entry.siteSlug === scopedSite) {
      score += 8;
    }
    if (monumentSlug && entry.monumentSlug === monumentSlug) {
      score += 12;
    }

    // 2. Site mentioned directly in user prompt
    if (entry.siteSlug && detectedSites.has(entry.siteSlug)) {
      score += 9;
    }
    for (const [dSite, aliasTarget] of Object.entries(siteAlias)) {
      if (detectedSites.has(dSite) && entry.siteSlug === aliasTarget) {
        score += 8;
      }
    }

    // 3. Exact tag & phrase matching
    for (const tag of entry.tags) {
      const lowerTag = tag.toLowerCase();
      if (lowerQuery.includes(lowerTag)) {
        score += lowerTag.includes(' ') ? 7 : 3.5;
      }
    }

    // 4. Token overlap across title, summary, content, and dynasty
    const titleTokens = new Set(tokenize(`${entry.title} ${entry.dynasty} ${entry.siteName} ${entry.category}`));
    const bodyTokens = new Set(tokenize(`${entry.summary} ${entry.content}`));

    for (const qt of queryTokenSet) {
      if (titleTokens.has(qt)) score += 3;
      else if (bodyTokens.has(qt)) score += 1.2;
    }

    // 5. Intent-aware boosting
    if (wantsItinerary && entry.category === 'Visiting Plan') score += 9;
    if (wantsSimple && entry.id === 'karnataka-styles-stones') score += 4;
    if (wantsDynasty && (entry.category.includes('History') || entry.category.includes('World Heritage') || entry.category.includes('Architectural'))) {
      score += 2.5;
    }
    if (wantsImportance && (entry.id.endsWith('-overview') || entry.monumentSlug === monumentSlug)) {
      score += 2.5;
    }
    if (wantsAccessibility && entry.id === 'karnataka-senior-accessibility') {
      score += 12;
    }

    // 6. Keep cross-site guides slightly boosted when no single site is scoped/detected
    if (!scopedSite && detectedSites.size === 0 && entry.siteSlug === null) {
      score += 3;
    }

    return { entry, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const positive = scored.filter((item) => item.score > 0);
  const selected = (positive.length > 0 ? positive : scored).slice(0, topK);

  const maxScore = selected[0]?.score || 1;

  return selected.map((item, idx) => ({
    refId: `S${idx + 1}`,
    relevance: Math.min(100, Math.max(45, Math.round((item.score / Math.max(maxScore, 1)) * 100))),
    ...item.entry
  }));
}

export function getKnowledgeBaseSummary(siteSlug = null) {
  const filtered = siteSlug && siteSlug !== 'all'
    ? KNOWLEDGE_BASE.filter((e) => e.siteSlug === siteSlug || e.siteSlug === null)
    : KNOWLEDGE_BASE;

  return {
    totalSources: KNOWLEDGE_BASE.length,
    filteredCount: filtered.length,
    sitesCovered: [
      { slug: 'hampi', name: 'Hampi', tier: 'MVP Circuit' },
      { slug: 'badami', name: 'Badami', tier: 'MVP Circuit' },
      { slug: 'pattadakal', name: 'Pattadakal', tier: 'MVP Circuit' },
      { slug: 'aihole', name: 'Aihole', tier: 'MVP Circuit' },
      { slug: 'belur', name: 'Belur', tier: 'Hoysala' },
      { slug: 'halebidu', name: 'Halebidu', tier: 'Hoysala' },
      { slug: 'somanathapura', name: 'Somanathapura', tier: 'Hoysala' },
      { slug: 'shravanabelagola', name: 'Shravanabelagola', tier: 'Ganga / Jain' },
      { slug: 'mysuru', name: 'Mysuru', tier: 'Wadiyar' },
      { slug: 'srirangapatna', name: 'Srirangapatna', tier: 'Kaveri Fort' },
      { slug: 'vijayapura', name: 'Vijayapura', tier: 'Deccan Sultanate' },
      { slug: 'bidar', name: 'Bidar', tier: 'Deccan Sultanate' },
      { slug: 'sringeri', name: 'Sringeri', tier: 'Malnad / Vijayanagara' },
      { slug: 'murudeshwar', name: 'Murudeshwar', tier: 'Coastal Karnataka' }
    ],
    sources: filtered.map((e) => ({
      id: e.id,
      title: e.title,
      siteSlug: e.siteSlug,
      siteName: e.siteName,
      dynasty: e.dynasty,
      period: e.period,
      category: e.category,
      sourceRef: e.sourceRef,
      summary: e.summary,
      relatedRoute: e.relatedRoute,
      relatedLabel: e.relatedLabel
    }))
  };
}
