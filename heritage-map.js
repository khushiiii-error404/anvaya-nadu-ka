// ============================================================================
// ANVAYA NĀDU — INTERACTIVE KARNATAKA HERITAGE MAP (GOOGLE MAPS PLATFORM)
// ============================================================================
// Uses modern Maps JavaScript API libraries loaded dynamically on demand:
//   - maps (Map, InfoWindow)
//   - marker (AdvancedMarkerElement)
//   - places (Place.searchByText, Place.searchNearby)
//   - routes (Route.computeRoutes, createPolylines)
//   - core (LatLngBounds)
// No hardcoded site coordinates: every heritage site resolves live via Places API (New).

import {
  DESTINATIONS,
  KARNATAKA_DISTRICTS,
  getDestination,
  getMonumentsForDestination
} from './catalog.js';
import { fetchJsonWithTimeout } from './api-client.js';

const USAGE_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';
const MVP_CIRCUIT_SLUGS = ['aihole', 'badami', 'pattadakal', 'hampi'];

// Safe text queries per curated catalog destination (no LLM-sourced coordinates)
const SITE_SEARCH_QUERIES = {
  hampi: 'Hampi UNESCO World Heritage Site, Vijayanagara, Karnataka, India',
  badami: 'Badami Cave Temples, Bagalkot, Karnataka, India',
  pattadakal: 'Pattadakal Group of Monuments, Bagalkot, Karnataka, India',
  aihole: 'Durga Temple Aihole, Bagalkot, Karnataka, India',
  belur: 'Chennakeshava Temple Belur, Hassan, Karnataka, India',
  halebidu: 'Hoysaleshwara Temple Halebidu, Hassan, Karnataka, India',
  somanathapura: 'Chennakeshava Temple Somanathapura, Mysuru, Karnataka, India',
  mysuru: 'Mysore Palace Amba Vilas, Mysuru, Karnataka, India',
  vijayapura: 'Gol Gumbaz Vijayapura, Karnataka, India',
  bidar: 'Bidar Fort, Bidar, Karnataka, India',
  shravanabelagola: 'Gommateshwara Statue Shravanabelagola, Hassan, Karnataka, India',
  srirangapatna: 'Ranganathaswamy Temple Srirangapatna, Mandya, Karnataka, India',
  sringeri: 'Vidyashankara Temple Sringeri, Chikkamagaluru, Karnataka, India',
  murudeshwar: 'Murudeshwar Temple and Shiva Statue, Uttara Kannada, Karnataka, India'
};

// Expanded district heritage landmarks spanning all 31 districts of Karnataka
const EXTRA_MAP_HERITAGE_SITES = [
  // Bagalkot (Northern)
  {
    slug: 'kudalasangama',
    name: 'Kudalasangama',
    kannadaName: 'ಕೂಡಲಸಂಗಮ',
    district: 'Bagalkot',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Early Chalukya & Sharana Heritage',
    period: '12th Century CE',
    stone: 'Red Sandstone & Granite',
    description: 'Sacred confluence of the Krishna and Malaprabha rivers housing the ancient Sangameshwara temple and the Aikya Mantapa of social reformer Basavanna.',
    searchQuery: 'Kudalasangama, Bagalkot, Karnataka, India'
  },
  // Vijayapura (Northern)
  {
    slug: 'ibrahim-rauza',
    name: 'Ibrahim Rauza',
    kannadaName: 'ಇಬ್ರಾಹಿಂ ರೌಜಾ',
    district: 'Vijayapura',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Adil Shahi Sultanate',
    period: '1627 CE',
    stone: 'Deccan Basalt & Lime Mortar',
    description: 'Twin-structure royal tomb and mosque built by Ibrahim Adil Shah II, celebrated for delicate carved stone minarets, symmetrical gardens, and hanging stone chains.',
    searchQuery: 'Ibrahim Rauza, Vijayapura, Karnataka, India'
  },
  // Bidar (Northern)
  {
    slug: 'mahmud-gawan-madrasa',
    name: 'Mahmud Gawan Madrasa',
    kannadaName: 'ಮಹಮೂದ್ ಗವಾನ್ ಮದರಸಾ',
    district: 'Bidar',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Bahmani Sultanate',
    period: '1472 CE',
    stone: 'Laterite Masonry & Glazed Tiles',
    description: 'Three-storeyed medieval residential college built by Bahmani Prime Minister Mahmud Gawan, featuring Timurid-inspired polychrome tilework and towering corner minarets.',
    searchQuery: 'Mahmud Gawan Madrasa, Bidar, Karnataka, India'
  },
  // Belagavi (Northern)
  {
    slug: 'belagavi-fort-kamal-basadi',
    name: 'Kamal Basadi & Belagavi Fort',
    kannadaName: 'ಕಮಲ ಬಸದಿ',
    district: 'Belagavi',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Ratta & Later Chalukya',
    period: '1204 CE',
    stone: 'Black Chloritic Schist & Laterite',
    description: 'Inside the oval Belagavi mud-and-stone fort stands the Kamal Basadi Jain shrine, famous for its suspended 72-petal lotus ceiling and black-stone Neminatha idol.',
    searchQuery: 'Kamal Basadi Belagavi Fort, Belagavi, Karnataka, India'
  },
  {
    slug: 'kittur-fort',
    name: 'Kittur Rani Chennamma Fort',
    kannadaName: 'ಕಿತ್ತೂರು ಕೋಟೆ',
    district: 'Belagavi',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Kittur Desais Heritage',
    period: '17th–19th Century CE',
    stone: 'Laterite & Dressed Stone',
    description: 'Historic seat of Queen Chennamma of Kittur who led an early 1824 armed uprising against the British East India Company; preserves palace foundations and memorial gates.',
    searchQuery: 'Kittur Fort, Belagavi, Karnataka, India'
  },
  // Dharwad (Northern)
  {
    slug: 'unkal-chandramouleshwara',
    name: 'Chandramouleshwara Temple, Unkal',
    kannadaName: 'ಚಂದ್ರಮೌಳೇಶ್ವರ ದೇವಾಲಯ',
    district: 'Dharwad',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Kalyana Chalukya',
    period: '11th–12th Century CE',
    stone: 'Carved Black Schist',
    description: 'Four-doored Kalyana Chalukya Shiva shrine beside Unkal Lake featuring lathe-turned stone pillars, Chaturmukha Linga, and finely pierced stone screens.',
    searchQuery: 'Chandramouleshwara Temple Unkal, Hubballi, Dharwad, Karnataka, India'
  },
  // Gadag (Northern)
  {
    slug: 'trikuteshwara-gadag',
    name: 'Trikuteshwara Temple Complex',
    kannadaName: 'ತ್ರಿಕೂಟೇಶ್ವರ ದೇವಾಲಯ',
    district: 'Gadag',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Kalyana Chalukya',
    period: '11th–12th Century CE',
    stone: 'Soapstone (Chloritic Schist)',
    description: 'Triple-linga Kalyana Chalukya complex featuring an ornate Saraswati shrine with intricately bell-shaped polished pillars and sculpted friezes.',
    searchQuery: 'Trikuteshwara Temple, Gadag, Karnataka, India'
  },
  {
    slug: 'lakkundi-stepped-wells',
    name: 'Lakkundi Brahma Jinalaya & Stepped Wells',
    kannadaName: 'ಲಕ್ಕುಂಡಿ',
    district: 'Gadag',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Kalyana Chalukya',
    period: '11th Century CE',
    stone: 'Soapstone & Dressed Masonry',
    description: 'Historic temple town celebrated for the Kashi Vishveshvara temple, Brahma Jinalaya, and monumental geometric stepped kalyani tanks like Musukina Bavi.',
    searchQuery: 'Brahma Jinalaya Temple Lakkundi, Gadag, Karnataka, India'
  },
  // Haveri (Northern)
  {
    slug: 'siddheswara-haveri',
    name: 'Siddheswara Temple, Haveri',
    kannadaName: 'ಸಿದ್ಧೇಶ್ವರ ದೇವಾಲಯ',
    district: 'Haveri',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Kalyana Chalukya',
    period: '11th–12th Century CE',
    stone: 'Soapstone',
    description: 'West-facing Kalyana Chalukya shrine renowned for its stepped tank, carved saptamatrika frieze, and sculpted open pillared sabha-mandapa.',
    searchQuery: 'Siddheswara Temple, Haveri, Karnataka, India'
  },
  // Kalaburagi (Northern)
  {
    slug: 'kalaburagi-fort',
    name: 'Gulbarga Fort & Jama Masjid',
    kannadaName: 'ಕಲಬುರಗಿ ಕೋಟೆ',
    district: 'Kalaburagi',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Bahmani Sultanate',
    period: '14th Century CE',
    stone: 'Basalt & Lime Concrete',
    description: 'First capital fortress of the Bahmani Sultanate, enclosing a 1367 CE domed Jama Masjid modeled uniquely with completely covered arched bays.',
    searchQuery: 'Kalaburagi Fort, Kalaburagi, Karnataka, India'
  },
  {
    slug: 'sannati-stupa',
    name: 'Sannati / Kanaganahalli Buddhist Stupa',
    kannadaName: 'ಸನ್ನತಿ ಸ್ತೂಪ',
    district: 'Kalaburagi',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Mauryan & Satavahana',
    period: '3rd Century BCE – 3rd Century CE',
    stone: 'Limestone & Brick',
    description: 'Major Buddhist archaeological site on the Bhima River containing Ashokan edicts and rare inscribed limestone relief portraits of Emperor Ashoka.',
    searchQuery: 'Kanaganahalli Buddhist Stupa Sannati, Kalaburagi, Karnataka, India'
  },
  // Koppal (Northern)
  {
    slug: 'itagi-mahadeva',
    name: 'Mahadeva Temple, Itagi',
    kannadaName: 'ಇಟಗಿ ಮಹಾದೇವ ದೇವಾಲಯ',
    district: 'Koppal',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Kalyana Chalukya',
    period: '1112 CE',
    stone: 'Soapstone',
    description: 'Hailed in medieval Kannada inscriptions as "Devalaya Chakravarti" (Emperor among Temples), featuring 68 lathe-turned pillars and a deeply carved makara torana.',
    searchQuery: 'Mahadeva Temple Itagi, Koppal, Karnataka, India'
  },
  {
    slug: 'anegundi-heritage',
    name: 'Anegundi Heritage Village',
    kannadaName: 'ಆನೆಗುಂದಿ',
    district: 'Koppal',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Pre-Vijayanagara & Empire Cradle',
    period: '14th–16th Century CE',
    stone: 'Granite Boulders & Brick',
    description: 'Older sister settlement across the Tungabhadra from Hampi, home to the Huchappayana Matha, Gagan Palace, and Chintamani rock shelters.',
    searchQuery: 'Anegundi Heritage Village, Koppal, Karnataka, India'
  },
  // Raichur (Northern)
  {
    slug: 'raichur-fort',
    name: 'Raichur Hill Fort',
    kannadaName: 'ರಾಯಚೂರು ಕೋಟೆ',
    district: 'Raichur',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Kakatiya, Bahmani & Vijayanagara',
    period: '1294–16th Century CE',
    stone: 'Cyclopean Granite Blocks',
    description: 'Double-walled citadel built by Kakatiya general Gona Ganna Reddy in 1294 CE; long contested between Vijayanagara and the Bahmani Sultanate across the Doab.',
    searchQuery: 'Raichur Fort, Raichur, Karnataka, India'
  },
  {
    slug: 'maski-ashoka-edict',
    name: 'Maski Ashokan Rock Edict',
    kannadaName: 'ಮಸ್ಕಿ ಅಶೋಕ ಶಾಸನ',
    district: 'Raichur',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Mauryan Empire',
    period: '3rd Century BCE',
    stone: 'Natural Granite Outcrop',
    description: 'Landmark 1915 archaeological discovery whose Prakrit Brahmi inscription explicitly identified the Mauryan title "Devanampiya" with Emperor Ashoka for the first time.',
    searchQuery: 'Ashoka Rock Edict Maski, Raichur, Karnataka, India'
  },
  // Yadgir (Northern)
  {
    slug: 'yadgir-fort',
    name: 'Yadgir Hill Fort',
    kannadaName: 'ಯಾದಗಿರಿ ಕೋಟೆ',
    district: 'Yadgir',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Yadava & Bahmani',
    period: '14th–16th Century CE',
    stone: 'Granite Monolith Masonry',
    description: 'Hilltop fortification perched atop an ancient granite inselberg with stepwells, stone cisterns, and gateways overlooking the Bhima basin.',
    searchQuery: 'Yadgir Fort, Yadgir, Karnataka, India'
  },

  // Chikkamagaluru (Central)
  {
    slug: 'belavadi-veeranarayana',
    name: 'Veeranarayana Temple, Belavadi',
    kannadaName: 'ಬೇಲವಾಡಿ ವೀರನಾರಾಯಣ',
    district: 'Chikkamagaluru',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Hoysala Dynasty',
    period: '1200 CE',
    stone: 'Chloritic Schist (Soapstone)',
    description: 'Vast trikuta Hoysala masterpiece built by Veera Ballala II, noted for 108 varied lathe-turned pillars and expansive twin-hall layout.',
    searchQuery: 'Veeranarayana Temple Belavadi, Chikkamagaluru, Karnataka, India'
  },
  {
    slug: 'amruthapura-amruteshwara',
    name: 'Amruteshwara Temple, Amruthapura',
    kannadaName: 'ಅಮೃತಾಪುರ ಅಮೃತೇಶ್ವರ',
    district: 'Chikkamagaluru',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Hoysala Dynasty',
    period: '1196 CE',
    stone: 'Soapstone',
    description: 'Constructed by Hoysala general Amriteshwara Dandanayaka, celebrated for circular wall medallions depicting the Ramayana, Mahabharata, and Bhagavata.',
    searchQuery: 'Amruteshwara Temple Amruthapura, Chikkamagaluru, Karnataka, India'
  },
  // Ballari (Central)
  {
    slug: 'ballari-fort',
    name: 'Ballari Hill Fort',
    kannadaName: 'ಬಳ್ಳಾರಿ ಕೋಟೆ',
    district: 'Ballari',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Vijayanagara & Mysore Era',
    period: '16th–18th Century CE',
    stone: 'Granite Hill Masonry',
    description: 'Twin-hill granite fortress built by Hanumappa Nayaka and expanded under Hyder Ali across Balakote and Kumbara Gudda.',
    searchQuery: 'Bellary Fort, Ballari, Karnataka, India'
  },
  {
    slug: 'sandur-kumaraswamy',
    name: 'Kumaraswamy Temple, Sandur',
    kannadaName: 'ಸಂಡೂರು ಕುಮಾರಸ್ವಾಮಿ',
    district: 'Ballari',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Badami Chalukya & Rashtrakuta',
    period: '8th–10th Century CE',
    stone: 'Dressed Stone Masonry',
    description: 'Forested hill sanctuary surrounded by ancient iron-ore ridges, preserving Early Chalukya and Rashtrakuta architectural reliefs and stepped shrines.',
    searchQuery: 'Kumaraswamy Temple Sandur, Ballari, Karnataka, India'
  },
  // Chitradurga (Central)
  {
    slug: 'chitradurga-fort',
    name: 'Chitradurga Seven-Tiered Fort',
    kannadaName: 'ಚಿತ್ರದುರ್ಗ ಕೋಟೆ',
    district: 'Chitradurga',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Nayakas of Chitradurga',
    period: '15th–18th Century CE',
    stone: 'Granite Boulders & Bastions',
    description: 'Seven concentric rings of fortified granite walls enclosing ancient temples, interconnected rainwater reservoirs, and Onake Obavva’s narrow pass.',
    searchQuery: 'Chitradurga Fort, Chitradurga, Karnataka, India'
  },
  // Davanagere (Central)
  {
    slug: 'harihareshwara-harihara',
    name: 'Harihareshwara Temple, Harihara',
    kannadaName: 'ಹರಿಹರೇಶ್ವರ ದೇವಾಲಯ',
    district: 'Davanagere',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Hoysala Dynasty',
    period: '1224 CE',
    stone: 'Soapstone & Granite',
    description: 'Built by Polalva Dandanayaka on the Tungabhadra riverbank, housing a rare syncretic murti combining Shiva (Hara) and Vishnu (Hari).',
    searchQuery: 'Harihareshwara Temple Harihara, Davanagere, Karnataka, India'
  },
  {
    slug: 'santhebennur-pushkarni',
    name: 'Santhebennur Stepped Pushkarni',
    kannadaName: 'ಸಂತೆಬೆನ್ನೂರು ಪುಷ್ಕರಣಿ',
    district: 'Davanagere',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Keladi & Vijayanagara Nayakas',
    period: '16th–17th Century CE',
    stone: 'Granite & Stucco Mantapa',
    description: 'Monumental square stepped temple tank featuring eight arched pavilions and a graceful Vasantotsava pavilion resting at the center of the water.',
    searchQuery: 'Santhebennur Pushkarni, Davanagere, Karnataka, India'
  },
  // Shivamogga (Central)
  {
    slug: 'ikkeri-aghoreshwara',
    name: 'Aghoreshwara Temple, Ikkeri',
    kannadaName: 'ಇಕ್ಕೇರಿ ಅಘೋರೇಶ್ವರ',
    district: 'Shivamogga',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Keladi Nayakas',
    period: '16th Century CE',
    stone: 'Dark Granite',
    description: 'Flagship granite shrine of the Keladi Nayaka rulers blending Hoysala-Dravidian proportions with delicate perforated screens and Nandi pavilions.',
    searchQuery: 'Aghoreshwara Temple Ikkeri, Shivamogga, Karnataka, India'
  },
  {
    slug: 'balligavi-kedareshwara',
    name: 'Kedareshwara Temple, Balligavi',
    kannadaName: 'ಬಳ್ಳಿಗಾವಿ ಕೇದಾರೇಶ್ವರ',
    district: 'Shivamogga',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Kalyana Chalukya & Hoysala',
    period: '11th–12th Century CE',
    stone: 'Soapstone',
    description: 'Ancient university town of Balligavi preserving the three-shrined Kedareshwara temple, Tripurantakeshwara carvings, and over 50 medieval Kannada inscriptions.',
    searchQuery: 'Kedareshwara Temple Balligavi, Shivamogga, Karnataka, India'
  },

  // Hassan (Southern)
  {
    slug: 'manjarabad-fort',
    name: 'Manjarabad Star Fort',
    kannadaName: 'ಮಂಜರಾಬಾದ್ ಕೋಟೆ',
    district: 'Hassan',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Mysore Kingdom (Tipu Sultan)',
    period: '1792 CE',
    stone: 'Granite & Fired Brick',
    description: 'Eight-pointed star-shaped military fortification overlooking the Sakleshpur Western Ghats passes, engineered with subterranean chambers and cross-shaped water tank.',
    searchQuery: 'Manjarabad Fort Sakleshpur, Hassan, Karnataka, India'
  },
  // Mysuru (Southern)
  {
    slug: 'nanjangud-srikanteshwara',
    name: 'Srikanteshwara Temple, Nanjangud',
    kannadaName: 'ನಂಜನಗೂಡು ಶ್ರೀಕಂಠೇಶ್ವರ',
    district: 'Mysuru',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Ganga, Chola, Hoysala & Wadiyars',
    period: '9th–19th Century CE',
    stone: 'Granite & Stucco Gopuram',
    description: 'Sprawling 147-pillared Dravidian riverside temple on the Kabini bank, enriched over centuries by Western Gangas, Cholas, Hoysalas, and Mysore Wadiyars.',
    searchQuery: 'Srikanteshwara Temple Nanjangud, Mysuru, Karnataka, India'
  },
  // Mandya (Southern)
  {
    slug: 'melukote-cheluvanarayana',
    name: 'Cheluvanarayana Swamy Temple, Melukote',
    kannadaName: 'ಮೇಲುಕೋಟೆ ಚೆಲುವನಾರಾಯಣ',
    district: 'Mandya',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Hoysala & Mysore Wadiyars',
    period: '12th–18th Century CE',
    stone: 'Granite Masonry',
    description: 'Hilltop Yadugiri sanctuary associated with philosopher Ramanujacharya and King Vishnuvardhana, framed by dramatic stepped temple kalyanis and twin rayagopuras.',
    searchQuery: 'Cheluvanarayana Swamy Temple Melukote, Mandya, Karnataka, India'
  },
  // Bengaluru Urban (Southern)
  {
    slug: 'tipu-summer-palace-bengaluru',
    name: 'Tipu Sultan’s Summer Palace & Fort',
    kannadaName: 'ಬೆಂಗಳೂರು ಕೋಟೆ',
    district: 'Bengaluru Urban',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Kempegowda & Mysore Kingdom',
    period: '1537–1791 CE',
    stone: 'Teakwood, Brick & Granite Bastions',
    description: 'Indo-Islamic carved teakwood palace beside the granite Delhi Gate of Kempegowda’s 1537 CE Bengaluru fort.',
    searchQuery: 'Tipu Sultans Summer Palace, Bengaluru, Karnataka, India'
  },
  {
    slug: 'halasuru-someshwara',
    name: 'Someshwara Temple, Halasuru',
    kannadaName: 'ಹಲಸೂರು ಸೋಮೇಶ್ವರ',
    district: 'Bengaluru Urban',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Chola & Kempegowda Heritage',
    period: '10th–16th Century CE',
    stone: 'Dravidian Granite',
    description: 'One of Bengaluru’s oldest living stone temples, expanded by Kempegowda II with a sculpted Vijayanagara-style Navaranga and towering gopuram.',
    searchQuery: 'Someshwara Temple Halasuru, Bengaluru, Karnataka, India'
  },
  // Bengaluru Rural (Southern)
  {
    slug: 'devanahalli-fort',
    name: 'Devanahalli Fort',
    kannadaName: 'ದೇವನಹಳ್ಳಿ ಕೋಟೆ',
    district: 'Bengaluru Rural',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Avati Chieftains & Mysore Era',
    period: '1501–18th Century CE',
    stone: 'Granite Semi-Circular Bastions',
    description: 'Twelve-bastion granite fortification originally built in 1501 CE and rebuilt by Hyder Ali, enclosing Venugopalaswamy and Siddheshwara temples.',
    searchQuery: 'Devanahalli Fort, Bengaluru Rural, Karnataka, India'
  },
  {
    slug: 'shivagange-hill',
    name: 'Shivagange Sacred Hill & Shrines',
    kannadaName: 'ಶಿವಗಂಗೆ',
    district: 'Bengaluru Rural',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Hoysala & Kempegowda',
    period: '12th–17th Century CE',
    stone: 'Natural Granite Peak & Cave Shrines',
    description: 'Monolithic peak resembling a Shivalinga, housing rock-cut Gavi Gangadhareshwara cave shrines and summit Nandi sculpture.',
    searchQuery: 'Shivagange Hill Temple, Bengaluru Rural, Karnataka, India'
  },
  // Chamarajanagar (Southern)
  {
    slug: 'br-hills-temple',
    name: 'Biligiriranganatha Swamy Temple',
    kannadaName: 'ಬಿಳಿಗಿರಿರಂಗನ ಬೆಟ್ಟ',
    district: 'Chamarajanagar',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Western Ganga, Hoysala & Wadiyars',
    period: '11th–18th Century CE',
    stone: 'Granite Hill Shrine',
    description: 'Ancient cliff-edge Dravidian temple atop the white-rock Biligirirangana range where the Eastern and Western Ghats converge.',
    searchQuery: 'Biligiriranganatha Swamy Temple BR Hills, Chamarajanagar, Karnataka, India'
  },
  // Chikkaballapura (Southern)
  {
    slug: 'bhoga-nandeeshwara',
    name: 'Bhoga Nandeeshwara Temple Complex',
    kannadaName: 'ಭೋಗ ನಂದೀಶ್ವರ',
    district: 'Chikkaballapura',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Bana, Nolamba, Chola & Vijayanagara',
    period: '9th–16th Century CE',
    stone: 'Granite & Basalt',
    description: 'At the foot of Nandi Hills stands a living architectural museum uniting five dynasties: twin Arunachaleshwara and Bhoga Nandeeshwara sanctums and the Kalyana Mantapa.',
    searchQuery: 'Bhoga Nandeeshwara Temple Nandi, Chikkaballapura, Karnataka, India'
  },
  {
    slug: 'nandi-hills-fort',
    name: 'Nandi Hills Fort',
    kannadaName: 'ನಂದಿ ದುರ್ಗ',
    district: 'Chikkaballapura',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Chola, Kempegowda & Mysore Era',
    period: '11th–18th Century CE',
    stone: 'Granite Bastions',
    description: 'Summit hill citadel enclosing the Chola-era Yoga Nandeeshwara shrine, Tipu’s Drop escarpment, and Amrita Sarovara stepwell.',
    searchQuery: 'Nandi Hills Fort, Chikkaballapura, Karnataka, India'
  },
  // Kodagu (Southern)
  {
    slug: 'madikeri-fort',
    name: 'Madikeri Fort & Palace',
    kannadaName: 'ಮಡಿಕೇರಿ ಕೋಟೆ',
    district: 'Kodagu',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Haleri Dynasty',
    period: '17th–19th Century CE',
    stone: 'Laterite, Granite & Timber',
    description: 'Initially erected in mud by Mudduraja in 1681 CE and rebuilt in granite under Tipu Sultan and Lingarajendra II, featuring twin life-size stone elephants.',
    searchQuery: 'Madikeri Fort, Kodagu, Karnataka, India'
  },
  {
    slug: 'omkareshwara-kodagu',
    name: 'Omkareshwara Temple, Madikeri',
    kannadaName: 'ಓಂಕಾರೇಶ್ವರ ದೇವಾಲಯ',
    district: 'Kodagu',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Haleri Dynasty',
    period: '1820 CE',
    stone: 'Mortar, Brick & Timber',
    description: 'Distinctive Kodagu temple built by King Lingarajendra II fusing traditional Kerala-style sloped roofs with central dome and corner turrets.',
    searchQuery: 'Omkareshwara Temple Madikeri, Kodagu, Karnataka, India'
  },
  // Kolar (Southern)
  {
    slug: 'someshwara-kolar',
    name: 'Someshwara Temple, Kolar',
    kannadaName: 'ಕೋಲಾರ ಸೋಮೇಶ್ವರ',
    district: 'Kolar',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Vijayanagara & Dravidian',
    period: '14th–16th Century CE',
    stone: 'Hard Granite',
    description: 'Finely proportioned Vijayanagara granite temple boasting a soaring gateway gopuram and richly carved Kalyana Mantapa pillars.',
    searchQuery: 'Someshwara Temple, Kolar, Karnataka, India'
  },
  {
    slug: 'kurudumale-ganesha',
    name: 'Kurudumale Ganesha Temple',
    kannadaName: 'ಕುರುಡುಮಲೆ',
    district: 'Kolar',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Chola & Vijayanagara',
    period: '12th–15th Century CE',
    stone: 'Monolithic Black Stone & Granite',
    description: 'Features a 14-foot monolithic Ganesha idol flanked by a Someshwara shrine erected uniquely without mortar.',
    searchQuery: 'Kurudumale Maha Ganapathi Temple, Kolar, Karnataka, India'
  },
  // Ramanagara (Southern)
  {
    slug: 'magadi-ranganathaswamy',
    name: 'Magadi Fort & Ranganathaswamy Temple',
    kannadaName: 'ಮಾಗಡಿ ಕೋಟೆ',
    district: 'Ramanagara',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Chola, Hoysala & Kempegowda',
    period: '12th–17th Century CE',
    stone: 'Granite',
    description: 'Founded by Chola kings and deeply fortified by Bengaluru founder Kempegowda’s lineage around Magadi and nearby Savandurga.',
    searchQuery: 'Ranganathaswamy Temple Magadi, Ramanagara, Karnataka, India'
  },
  {
    slug: 'savandurga-hill',
    name: 'Savandurga Monolith & Veerabhadra',
    kannadaName: 'ಸಾವನದುರ್ಗ',
    district: 'Ramanagara',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Hoysala & Kempegowda',
    period: '14th–18th Century CE',
    stone: 'Granite Monolith',
    description: 'One of Asia’s largest monolithic hills (Karigudda & Biligudda), topped with ruined fort walls and foothill temples of Savandi Veerabhadreshwara.',
    searchQuery: 'Savandurga Hill, Ramanagara, Karnataka, India'
  },
  // Tumakuru (Southern)
  {
    slug: 'madhugiri-fort',
    name: 'Madhugiri Monolith Fort',
    kannadaName: 'ಮಧುಗಿರಿ ಕೋಟೆ',
    district: 'Tumakuru',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Vijayanagara & Mysore Era',
    period: '16th–18th Century CE',
    stone: 'Monolithic Granite Hill',
    description: 'Steep fortification ascending Asia’s second-largest granite monolith, guarded by tiered gates named Antaralada Bagilu, Diddibagilu, and Mysore Gate.',
    searchQuery: 'Madhugiri Fort, Tumakuru, Karnataka, India'
  },
  {
    slug: 'devarayanadurga',
    name: 'Devarayanadurga Hill Temples',
    kannadaName: 'ದೇವರಾಯನದುರ್ಗ',
    district: 'Tumakuru',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Mysore Wadiyars & Hoysala',
    period: '17th Century CE',
    stone: 'Granite Ridge Shrines',
    description: 'Three-tiered granite fortress-hill housing Bhoga Narasimha at the base and Yoga Narasimha atop the forested summit.',
    searchQuery: 'Devarayanadurga, Tumakuru, Karnataka, India'
  },

  // Dakshina Kannada (Coastal)
  {
    slug: 'moodabidri-1000-pillar',
    name: 'Saavira Kambada Basadi, Moodabidri',
    kannadaName: 'ಸಾವಿರ ಕಂಬದ ಬಸದಿ',
    district: 'Dakshina Kannada',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    traditionName: 'Alupa & Vijayanagara Coastal Jain',
    period: '1430 CE',
    stone: 'Granite & Coastal Laterite',
    description: 'Iconic 1000-pillared Chandranatha Swamy Jain temple famous for the principle that no two carved pillars share the same decorative motif.',
    searchQuery: 'Thousand Pillars Temple Moodabidri, Dakshina Kannada, Karnataka, India'
  },
  {
    slug: 'kadri-manjunatha',
    name: 'Kadri Manjunatha Temple',
    kannadaName: 'ಕದ್ರಿ ಮಂಜುನಾಥ',
    district: 'Dakshina Kannada',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    traditionName: 'Alupa Dynasty',
    period: '10th–11th Century CE',
    stone: 'Laterite, Timber & Bronze',
    description: 'Venerable coastal shrine preserving the celebrated 968 CE Alupa bronze statue of Lokeshwara alongside hillside laterite cave springs.',
    searchQuery: 'Kadri Manjunath Temple Mangaluru, Dakshina Kannada, Karnataka, India'
  },
  // Udupi (Coastal)
  {
    slug: 'udupi-krishna-matha',
    name: 'Udupi Sri Krishna Matha',
    kannadaName: 'ಉಡುಪಿ ಶ್ರೀ ಕೃಷ್ಣ ಮಠ',
    district: 'Udupi',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    traditionName: 'Alupa & Dvaita Tradition',
    period: '8th–13th Century CE',
    stone: 'Coastal Laterite, Wood & Copper Roofs',
    description: 'Consecrated by Acharya Madhvacharya beside the Ananteshwara and Chandramoulishwara temples, noted for Kanakana Kindi and pitched coastal timber architecture.',
    searchQuery: 'Sri Krishna Matha, Udupi, Karnataka, India'
  },
  {
    slug: 'karkala-gommateshwara',
    name: 'Karkala Gommateshwara & Chaturmukha Basadi',
    kannadaName: 'ಕಾರ್ಕಳ ಗೊಮ್ಮಟೇಶ್ವರ',
    district: 'Udupi',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    traditionName: 'Bhairarasa Wodeyars of Karkala',
    period: '1432–1586 CE',
    stone: 'Monolithic Grey Granite',
    description: '42-foot granite Bahubali monolith sculpted in 1432 CE facing the symmetric four-doored Chaturmukha Basadi across granite rock.',
    searchQuery: 'Gommateshwara Statue Karkala, Udupi, Karnataka, India'
  },
  // Uttara Kannada (Coastal)
  {
    slug: 'banavasi-madhukeshwara',
    name: 'Madhukeshwara Temple, Banavasi',
    kannadaName: 'ಬನವಾಸಿ ಮಧುಕೇಶ್ವರ',
    district: 'Uttara Kannada',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    traditionName: 'Kadamba & Chalukya Dynasties',
    period: '4th–11th Century CE',
    stone: 'Granite & Soapstone',
    description: 'Ancient temple of Karnataka’s first Kannada royal dynasty—the Kadambas of Banavasi—housing a honey-colored Shivalinga and carved stone mantapa.',
    searchQuery: 'Madhukeshwara Temple Banavasi, Uttara Kannada, Karnataka, India'
  },
  {
    slug: 'mirjan-fort',
    name: 'Mirjan Laterite Fort',
    kannadaName: 'ಮಿರ್ಜಾನ್ ಕೋಟೆ',
    district: 'Uttara Kannada',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    traditionName: 'Queen Chennabhairadevi & Bijapur',
    period: '16th Century CE',
    stone: 'Red Laterite Blocks',
    description: 'Lush moss-draped coastal laterite fort built by Gerusoppa’s "Pepper Queen" Chennabhairadevi along the Aghanashini river estuary.',
    searchQuery: 'Mirjan Fort, Uttara Kannada, Karnataka, India'
  },
  {
    slug: 'gokarna-mahabaleshwar',
    name: 'Gokarna Mahabaleshwar Temple',
    kannadaName: 'ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ',
    district: 'Uttara Kannada',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    traditionName: 'Kadamba & Vijayanagara Coastal',
    period: '4th–16th Century CE',
    stone: 'Granite & Sloped Coastal Roofs',
    description: 'Historic Dravidian seaside shrine beside the Arabian Sea preserving ancient Atmalinga worship traditions.',
    searchQuery: 'Mahabaleshwar Temple Gokarna, Uttara Kannada, Karnataka, India'
  }
];

function buildAllMapSites() {
  const curated = DESTINATIONS.map((d) => ({
    ...d,
    isCurated: true,
    isDistrict: false,
    searchQuery: SITE_SEARCH_QUERIES[d.slug] || `${d.name}, ${d.district}, Karnataka, India`
  }));
  const extras = EXTRA_MAP_HERITAGE_SITES.map((e) => ({
    ...e,
    isCurated: false,
    isDistrict: false,
    unesco: false,
    thumbnail: null
  }));
  const districts = KARNATAKA_DISTRICTS.map((dist) => ({
    slug: `district-${dist.id}`,
    districtId: dist.id,
    name: `${dist.name} District`,
    kannadaName: dist.kannadaName,
    district: dist.name,
    region: dist.region,
    regionName: dist.regionName,
    traditionName: dist.traditionName,
    period: dist.period,
    stone: 'District Headquarters & Heritage Zone',
    description: dist.tagline,
    highlights: Array.isArray(dist.highlights) ? dist.highlights : [],
    destinationSlugs: Array.isArray(dist.destinationSlugs) ? dist.destinationSlugs : [],
    isCurated: false,
    isDistrict: true,
    unesco: false,
    thumbnail: null,
    searchQuery: `${dist.name} district, Karnataka, India`
  }));
  return [...curated, ...extras, ...districts];
}

export const ALL_MAP_SITES = buildAllMapSites();

function getMapSite(slug) {
  return ALL_MAP_SITES.find((s) => s.slug === slug) || null;
}

// Rough regional center for the Karnataka state viewport
const KARNATAKA_VIEWPORT_CENTER = { lat: 15.05, lng: 75.85 };

const mapState = {
  initialized: false,
  apiLoaded: false,
  apiLoadPromise: null,
  mvpBootstrapped: false,
  mapConfig: null,
  map: null,
  mapTypeId: 'roadmap',
  infoWindow: null,
  quotaExceeded: false,
  filter: 'all',
  district: 'all',
  search: '',
  selectedSlug: null,
  placeCache: new Map(),        // slug -> normalized place object (session only)
  pinnedSlugs: new Set(),       // slugs currently visible as pins on the map
  inFlightLookups: new Map(),   // slug -> Promise
  failedSlugs: new Set(),       // latched errors: never auto-retry
  markers: new Map(),           // slug -> AdvancedMarkerElement (reused across pin/unpin)
  markerElements: new Map(),    // slug -> HTMLElement button inside marker
  nearbyMarkers: [],
  nearbyCache: new Map(),       // `${slug}:${includedType}` -> normalized nearby array (session only)
  inFlightNearby: new Map(),    // cacheKey -> Promise
  failedNearbyKeys: new Set(),  // latched errors: never auto-retry
  routePolylines: [],
  routeWaypointMarkers: [],
  routeCache: new Map(),        // routeKey -> { pathPoints, legs, distanceMeters, durationMillis, label } (session only)
  inFlightRoutes: new Map(),    // routeKey -> Promise
  activeRouteKey: null,
  failedRouteKeys: new Set(),
  isComputingRoute: false,
  bulkLoading: false
};

// ----------------------------------------------------------------------------
// Early Two-Tier Demo Key Quota Handling
// ----------------------------------------------------------------------------
function triggerQuotaExceeded() {
  if (mapState.quotaExceeded) return;
  mapState.quotaExceeded = true;
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
}

function isQuotaError(err) {
  const msg = String(err?.message || err?.code || err?.status || '');
  return (
    err?.status === 429 ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError') ||
    msg.includes('429')
  );
}

// Register global Maps auth/tile quota listeners once at module root
if (typeof window !== 'undefined' && !window.__anvayaMapsQuotaTapInstalled) {
  window.__anvayaMapsQuotaTapInstalled = true;
  const prevAuthFailure = window.gm_authFailure;
  window.gm_authFailure = () => {
    if (typeof prevAuthFailure === 'function') prevAuthFailure();
    triggerQuotaExceeded();
  };
  const origConsoleError = console.error;
  console.error = (...args) => {
    origConsoleError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      triggerQuotaExceeded();
    }
  };
  window.addEventListener('gmp-quota-exceeded', () => {
    const banner = document.getElementById('gmp-quota-banner');
    if (banner) banner.classList.remove('hidden');
  });
}

// ----------------------------------------------------------------------------
// Utilities
// ----------------------------------------------------------------------------
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDistanceMeters(meters) {
  if (!Number.isFinite(meters) || meters <= 0) return '—';
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

function toLatLngLiteral(loc) {
  if (!loc) return null;
  if (typeof loc.lat === 'function' && typeof loc.lng === 'function') {
    const lat = loc.lat();
    const lng = loc.lng();
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  }
  if (Number.isFinite(loc.lat) && Number.isFinite(loc.lng)) {
    return { lat: loc.lat, lng: loc.lng };
  }
  return null;
}

function formatDurationMillis(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  return formatSeconds(ms / 1000);
}

function formatDurationValue(duration) {
  if (duration === null || duration === undefined) return '—';
  if (typeof duration === 'string') {
    const secs = parseFloat(duration.replace('s', ''));
    if (Number.isFinite(secs)) return formatSeconds(secs);
    return duration;
  }
  if (typeof duration === 'number') return formatSeconds(duration);
  if (typeof duration === 'object' && Number.isFinite(duration.seconds)) {
    return formatSeconds(duration.seconds);
  }
  return '—';
}

function formatLocalizedText(value) {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && typeof value.text === 'string') return value.text;
  return null;
}

function formatSeconds(secs) {
  const totalMin = Math.round(secs / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

function setMapStatus(message, isError = false) {
  const el = document.getElementById('map-status-note');
  if (!el) return;
  if (!message) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  el.textContent = message;
  el.className = isError ? 'map-status-note error' : 'map-status-note';
}

function clearMapError() {
  const box = document.getElementById('map-error-box');
  if (box) {
    box.classList.add('hidden');
    box.textContent = '';
  }
}

function showMapError(message) {
  const box = document.getElementById('map-error-box');
  if (!box) return;
  box.textContent = message;
  box.classList.remove('hidden');
}

// ----------------------------------------------------------------------------
// Dynamic Maps JavaScript API Bootstrap Loader (inline official pattern)
// ----------------------------------------------------------------------------
function installGoogleMapsBootstrap({ key, language = 'en', region = 'IN' }) {
  if (window.google?.maps?.importLibrary) return;
  // Adapted from official Google Maps Platform dynamic library import loader
  ((g) => {
    let h;
    let a;
    let k;
    const p = 'The Google Maps JavaScript API';
    const c = 'google';
    const l = 'importLibrary';
    const q = '__ib__';
    const m = document;
    let b = window;
    b = b[c] || (b[c] = {});
    const d = b.maps || (b.maps = {});
    const r = new Set();
    const e = new URLSearchParams();
    const u = () =>
      h ||
      (h = new Promise(async (f, n) => {
        a = m.createElement('script');
        e.set('libraries', [...r] + '');
        for (k in g) {
          e.set(k.replace(/[A-Z]/g, (t) => '_' + t[0].toLowerCase()), g[k]);
        }
        e.set('callback', c + '.maps.' + q);
        a.src = `https://maps.${c}apis.com/maps/api/js?` + e;
        d[q] = f;
        a.onerror = () => (h = n(new Error(p + ' could not load.')));
        a.nonce = m.querySelector('script[nonce]')?.nonce || '';
        m.head.append(a);
      }));
    if (d[l]) {
      console.warn(p + ' only loads once. Ignoring:', g);
    } else {
      d[l] = (f, ...n) => r.add(f) && u().then(() => d[l](f, ...n));
    }
  })({
    key,
    v: 'weekly',
    language,
    region
  });
}

async function ensureMapsInitialized() {
  if (mapState.map) {
    const canvasEl = document.getElementById('heritage-map-canvas');
    if (!canvasEl || mapState.map.getDiv() === canvasEl) {
      return mapState.map;
    }
  }
  if (mapState.quotaExceeded) {
    throw new Error('Google Maps Platform quota reached. Unable to initialize additional map requests right now.');
  }
  if (mapState.apiLoadPromise) return mapState.apiLoadPromise;

  mapState.apiLoadPromise = (async () => {
    clearMapError();
    setMapStatus('Connecting to Google Maps...');

    const config = await fetchJsonWithTimeout('/api/maps/config', {}, 12000);
    mapState.mapConfig = config;

    if (!config.configured || !config.apiKey) {
      throw new Error('Google Maps API key is not configured. Enable Google Maps or set VITE_GOOGLE_MAPS_API_KEY in Secrets.');
    }

    installGoogleMapsBootstrap({
      key: config.apiKey,
      language: config.language || 'en',
      region: config.region || 'IN'
    });

    const [{ Map: GoogleMap, InfoWindow }] = await Promise.all([
      window.google.maps.importLibrary('maps'),
      window.google.maps.importLibrary('marker'),
      window.google.maps.importLibrary('places'),
      window.google.maps.importLibrary('core')
    ]);

    const canvasEl = document.getElementById('heritage-map-canvas');
    if (!canvasEl) throw new Error('Map container is missing.');

    mapState.map = new GoogleMap(canvasEl, {
      center: KARNATAKA_VIEWPORT_CENTER,
      zoom: 7,
      mapId: config.mapId || 'DEMO_MAP_ID',
      mapTypeId: mapState.mapTypeId || 'roadmap',
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      gestureHandling: 'greedy',
      internalUsageAttributionIds: [USAGE_ATTRIBUTION_ID]
    });

    mapState.infoWindow = new InfoWindow({ maxWidth: 320 });
    mapState.apiLoaded = true;
    setMapStatus('');
    return mapState.map;
  })().catch((err) => {
    mapState.apiLoadPromise = null;
    if (isQuotaError(err)) triggerQuotaExceeded();
    setMapStatus('');
    showMapError(err?.message || 'Unable to initialize the interactive Karnataka map.');
    throw err;
  });

  return mapState.apiLoadPromise;
}

// ----------------------------------------------------------------------------
// Places API (New) Resolution — Session Cached, Error Latched, No Auto-Retry
// ----------------------------------------------------------------------------
async function resolveDestinationPlace(slug, { pin = true } = {}) {
  // Always serve cached place data locally (zero API calls, even after quota errors)
  if (mapState.placeCache.has(slug)) {
    const cached = mapState.placeCache.get(slug);
    const site = getMapSite(slug);
    if (pin && site) {
      mapState.pinnedSlugs.add(slug);
      upsertHeritageMarker(site, cached);
      updatePinCountersAndButtons();
    }
    return cached;
  }
  if (mapState.quotaExceeded) return null;
  if (mapState.failedSlugs.has(slug)) return null;
  if (mapState.inFlightLookups.has(slug)) return mapState.inFlightLookups.get(slug);

  const site = getMapSite(slug);
  if (!site) return null;

  const promise = (async () => {
    try {
      await ensureMapsInitialized();
      if (mapState.quotaExceeded) return null;
      const { Place } = await window.google.maps.importLibrary('places');
      const query = site.searchQuery || `${site.name}, ${site.district}, Karnataka, India`;

      const { places } = await Place.searchByText({
        textQuery: query,
        fields: ['id', 'displayName', 'location', 'formattedAddress', 'rating', 'userRatingCount', 'googleMapsURI'],
        maxResultCount: 1,
        language: 'en',
        region: 'in'
      });

      const place = places?.[0];
      if (!place || !place.location) {
        mapState.failedSlugs.add(slug);
        return null;
      }

      const normalized = {
        slug,
        id: place.id || '',
        displayName: place.displayName || site.name,
        location: place.location,
        formattedAddress: place.formattedAddress || `${site.district}, Karnataka`,
        rating: typeof place.rating === 'number' ? place.rating : null,
        userRatingCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : null,
        googleMapsURI: place.googleMapsURI || null
      };

      mapState.placeCache.set(slug, normalized);
      if (pin) {
        mapState.pinnedSlugs.add(slug);
        upsertHeritageMarker(site, normalized);
      }
      renderSidebarList();
      renderRoutePinsPreview();
      if (mapState.selectedSlug === slug) {
        renderDetailPanel(site, normalized, false);
      }
      return normalized;
    } catch (err) {
      mapState.failedSlugs.add(slug);
      console.error(`Failed to resolve place for ${slug}:`, err);
      if (isQuotaError(err)) {
        triggerQuotaExceeded();
      } else {
        setMapStatus(`Unable to locate ${site.name} right now. Try again later or open its overview.`, true);
      }
      return null;
    } finally {
      mapState.inFlightLookups.delete(slug);
    }
  })();

  mapState.inFlightLookups.set(slug, promise);
  return promise;
}

// ----------------------------------------------------------------------------
// Pin / Unpin Management (Reversible without Duplicate Places API Calls)
// ----------------------------------------------------------------------------
async function pinSiteOnMap(slug, { pan = false, openInfo = false } = {}) {
  const site = getMapSite(slug);
  if (!site) return null;

  // Local-only re-pin when place data is already cached (zero API calls, reuses marker instance)
  if (mapState.placeCache.has(slug)) {
    const placeData = mapState.placeCache.get(slug);
    mapState.pinnedSlugs.add(slug);
    upsertHeritageMarker(site, placeData);
    renderSidebarList();
    renderRoutePinsPreview();
    if (mapState.selectedSlug === slug) {
      renderDetailPanel(site, placeData, false);
    }
    if (mapState.map) {
      if (pan) {
        mapState.map.panTo(placeData.location);
        if ((mapState.map.getZoom() || 7) < 10) mapState.map.setZoom(11);
      }
      if (openInfo) openDestinationInfoWindow(site, placeData);
    }
    return placeData;
  }

  if (mapState.quotaExceeded) {
    setMapStatus('Google Maps Platform quota reached. Unable to resolve unpinned locations right now.', true);
    return null;
  }

  // resolveDestinationPlace already sets pinnedSlugs, upserts marker, and updates sidebar & detail panel
  const placeData = await resolveDestinationPlace(slug, { pin: true });
  if (!placeData) return null;

  if (mapState.map) {
    if (pan) {
      mapState.map.panTo(placeData.location);
      if ((mapState.map.getZoom() || 7) < 10) mapState.map.setZoom(11);
    }
    if (openInfo) openDestinationInfoWindow(site, placeData);
  }
  return placeData;
}

function unpinSiteFromMap(slug) {
  mapState.pinnedSlugs.delete(slug);

  // Detach marker from map locally without destroying it so re-pinning is instant with zero API calls
  const marker = mapState.markers.get(slug);
  if (marker) {
    marker.map = null;
  }

  if (mapState.infoWindow && mapState.selectedSlug === slug) {
    mapState.infoWindow.close();
  }

  const site = getMapSite(slug);
  renderSidebarList();
  renderRoutePinsPreview();
  if (site && mapState.selectedSlug === slug) {
    renderDetailPanel(site, mapState.placeCache.get(slug) || null, false);
  }
}

function unpinAllSitesFromMap() {
  for (const marker of mapState.markers.values()) {
    marker.map = null;
  }
  mapState.pinnedSlugs.clear();
  if (mapState.infoWindow) mapState.infoWindow.close();
  clearNearbyMarkers();

  renderSidebarList();
  renderRoutePinsPreview();
  if (mapState.selectedSlug) {
    const site = getMapSite(mapState.selectedSlug);
    if (site) renderDetailPanel(site, mapState.placeCache.get(site.slug) || null, false);
  }
  setMapStatus('Cleared all map pins. Click Pin on any heritage site or district to drop pins again.');
}

// ----------------------------------------------------------------------------
// AdvancedMarkerElement Pins (CF7 compliant: marker.append + plain click)
// ----------------------------------------------------------------------------
function buildMarkerElement(site, isMvp, isSelected) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `hmap-pin ${isMvp ? 'hmap-pin-mvp' : ''} ${site.isDistrict ? 'hmap-pin-district' : ''} ${isSelected ? 'hmap-pin-selected' : ''}`;
  el.title = site.isDistrict ? `${site.name} (${site.regionName})` : `${site.name} (${site.district} District)`;

  const dot = document.createElement('span');
  dot.className = 'hmap-pin-dot';

  const label = document.createElement('span');
  label.className = 'hmap-pin-label';
  label.textContent = site.isDistrict ? site.district : site.name.split(' (')[0];

  el.append(dot, label);
  return el;
}

function upsertHeritageMarker(site, placeData) {
  if (!mapState.map || !window.google?.maps?.marker?.AdvancedMarkerElement) return;
  const { AdvancedMarkerElement } = window.google.maps.marker;
  const isMvp = MVP_CIRCUIT_SLUGS.includes(site.slug);
  const isSelected = mapState.selectedSlug === site.slug;

  // Reuse existing AdvancedMarkerElement instance when re-pinning
  const existing = mapState.markers.get(site.slug);
  if (existing) {
    existing.position = placeData.location;
    existing.zIndex = isSelected ? 50 : (isMvp ? 20 : (site.isDistrict ? 15 : 10));
    const el = mapState.markerElements.get(site.slug);
    if (el) {
      el.classList.toggle('hmap-pin-selected', isSelected);
      el.classList.toggle('hmap-pin-mvp', isMvp);
      el.classList.toggle('hmap-pin-district', Boolean(site.isDistrict));
    }
    if (existing.map !== mapState.map) {
      existing.map = mapState.map;
    }
    return;
  }

  const markerEl = buildMarkerElement(site, isMvp, isSelected);
  const marker = new AdvancedMarkerElement({
    map: mapState.map,
    position: placeData.location,
    title: site.isDistrict ? `${site.name} — ${site.regionName}` : `${site.name} — ${site.district} District`,
    zIndex: isSelected ? 50 : (isMvp ? 20 : (site.isDistrict ? 15 : 10))
  });

  marker.append(markerEl);
  marker.addEventListener('click', () => {
    void selectDestinationOnMap(site.slug, { pan: true, openInfo: true, autoPin: false });
  });

  mapState.markers.set(site.slug, marker);
  mapState.markerElements.set(site.slug, markerEl);
}

function refreshMarkerSelectionStyles() {
  for (const [slug, marker] of mapState.markers.entries()) {
    const site = getMapSite(slug);
    const isMvp = MVP_CIRCUIT_SLUGS.includes(slug);
    const isSelected = mapState.selectedSlug === slug;
    const el = mapState.markerElements.get(slug);
    if (el) {
      el.classList.toggle('hmap-pin-selected', isSelected);
    }
    marker.zIndex = isSelected ? 50 : (isMvp ? 20 : (site?.isDistrict ? 15 : 10));
  }
}

function openDestinationInfoWindow(site, placeData) {
  const marker = mapState.markers.get(site.slug);
  if (!mapState.infoWindow || !mapState.map || !marker || !placeData) return;

  const content = document.createElement('div');
  content.className = 'hmap-infowindow';
  const monuments = site.isCurated ? getMonumentsForDestination(site.slug) : [];
  const modelCount = monuments.filter((m) => m.modelStatus === 'available').length;
  const ratingLine = placeData.rating
    ? `★ ${placeData.rating.toFixed(1)}${placeData.userRatingCount ? ` (${placeData.userRatingCount.toLocaleString()})` : ''}`
    : '';
  const primaryActionHtml = site.isDistrict
    ? `<a href="#/district/${escapeHtml(site.districtId)}" class="hmap-iw-link primary">District Page &rarr;</a>`
    : (site.isCurated
      ? `<a href="#/3d-world/${escapeHtml(site.slug)}" class="hmap-iw-link primary">Location Page${modelCount > 0 ? ` (${modelCount} 3D)` : ''} &rarr;</a>`
      : `<a href="#/explore" class="hmap-iw-link primary">Explore Districts &rarr;</a>`);

  content.innerHTML = `
    <div class="hmap-iw-meta">${escapeHtml(site.isDistrict ? site.regionName : `${site.district} District`)} • ${escapeHtml(site.traditionName)}</div>
    <div class="hmap-iw-title">${escapeHtml(site.name)} <span class="hmap-iw-kn">${escapeHtml(site.kannadaName)}</span></div>
    ${ratingLine ? `<div class="hmap-iw-rating">${escapeHtml(ratingLine)}</div>` : ''}
    <div class="hmap-iw-addr">${escapeHtml(placeData.formattedAddress)}</div>
    <div class="hmap-iw-actions">
      ${primaryActionHtml}
      <a href="${site.isCurated ? `#/ai-guide/${escapeHtml(site.slug)}` : '#/ai-guide'}" class="hmap-iw-link">Ask AI Guide</a>
      <button type="button" class="hmap-iw-unpin" data-iw-unpin="${escapeHtml(site.slug)}">Unpin</button>
    </div>
  `;

  content.querySelector('[data-iw-unpin]')?.addEventListener('click', () => {
    unpinSiteFromMap(site.slug);
  });

  mapState.infoWindow.setContent(content);
  mapState.infoWindow.open({ map: mapState.map, anchor: marker, shouldFocus: false });
}

async function fitMapToPinnedPlaces(slugs = null) {
  if (!mapState.map) return;
  const { LatLngBounds } = await window.google.maps.importLibrary('core');
  const bounds = new LatLngBounds();
  let count = 0;

  const targetSlugs = Array.isArray(slugs) ? slugs : [...mapState.pinnedSlugs];
  for (const slug of targetSlugs) {
    const place = mapState.placeCache.get(slug);
    if (place?.location) {
      bounds.extend(place.location);
      count += 1;
    }
  }

  if (count === 0) {
    mapState.map.panTo(KARNATAKA_VIEWPORT_CENTER);
    mapState.map.setZoom(7);
  } else if (count === 1) {
    mapState.map.panTo(bounds.getCenter());
    mapState.map.setZoom(12);
  } else {
    mapState.map.fitBounds(bounds, 56);
  }
}

// ----------------------------------------------------------------------------
// Location Selection & Detail Panel
// ----------------------------------------------------------------------------
async function selectDestinationOnMap(slug, { pan = true, openInfo = true, autoPin = true } = {}) {
  const site = getMapSite(slug);
  if (!site) return;

  mapState.selectedSlug = slug;
  const shouldPin = autoPin || mapState.pinnedSlugs.has(slug);
  const isCached = mapState.placeCache.has(slug);
  renderSidebarList();
  renderDetailPanel(site, mapState.placeCache.get(slug) || null, !isCached && !mapState.quotaExceeded && !mapState.failedSlugs.has(slug));
  refreshMarkerSelectionStyles();

  // Clear stale nearby pins when switching locations
  clearNearbyMarkers();

  const placeData = await resolveDestinationPlace(slug, { pin: shouldPin });
  if (mapState.selectedSlug !== slug) return;

  renderDetailPanel(site, placeData, false);
  refreshMarkerSelectionStyles();

  if (placeData && mapState.map) {
    if (pan) {
      mapState.map.panTo(placeData.location);
      if ((mapState.map.getZoom() || 7) < 11) mapState.map.setZoom(12);
    }
    if (openInfo && mapState.pinnedSlugs.has(slug)) {
      openDestinationInfoWindow(site, placeData);
    }
  }
}

function renderDetailPanel(site, placeData, isLoading) {
  const panel = document.getElementById('map-detail-panel');
  if (!panel) return;

  if (!site) {
    panel.innerHTML = `
      <div class="hmap-detail-empty">
        <span class="section-label">ALL 31 KARNATAKA DISTRICTS • HERITAGE INSPECTOR</span>
        <h3>Select a Heritage Site from Any District</h3>
        <p>Browse all ${ALL_MAP_SITES.length} heritage sites across Karnataka’s 31 districts. Use Pin / Unpin buttons to control markers on the map, inspect nearby landmarks, or calculate driving routes.</p>
      </div>
    `;
    return;
  }

  const monuments = site.isCurated ? getMonumentsForDestination(site.slug) : [];
  const avail3D = monuments.filter((m) => m.modelStatus === 'available');
  const isMvp = MVP_CIRCUIT_SLUGS.includes(site.slug);
  const isPinned = mapState.pinnedSlugs.has(site.slug);

  let liveMetaHtml = '';
  if (isLoading) {
    liveMetaHtml = `<div class="hmap-live-loading"><span class="ai-inline-spinner"></span><span>Fetching live Google Maps location details...</span></div>`;
  } else if (placeData) {
    const ratingHtml = placeData.rating
      ? `<span class="hmap-rating-badge">★ ${placeData.rating.toFixed(1)}${placeData.userRatingCount ? ` <small>(${placeData.userRatingCount.toLocaleString()} reviews)</small>` : ''}</span>`
      : '';
    const mapsLinkHtml = placeData.googleMapsURI
      ? `<a href="${escapeHtml(placeData.googleMapsURI)}" target="_blank" rel="noopener noreferrer" class="hmap-gmaps-link">Open in Google Maps &nearr;</a>`
      : '';
    liveMetaHtml = `
      <div class="hmap-live-meta">
        <div class="hmap-live-meta-top">
          ${ratingHtml}
          ${mapsLinkHtml}
        </div>
        <p class="hmap-live-address">${escapeHtml(placeData.formattedAddress)}</p>
      </div>
    `;
  } else {
    liveMetaHtml = `<div class="hmap-live-meta"><p class="hmap-live-address">Location coordinates could not be retrieved right now. You can retry pinning or browse the district overview below.</p></div>`;
  }

  const monumentsPreview = monuments.length > 0
    ? `
      <div class="hmap-detail-monuments">
        <div class="hmap-detail-subhead">Key Monuments (${monuments.length})</div>
        <div class="hmap-monument-mini-list">
          ${monuments.slice(0, 4).map((m) => `
            <a href="#/3d-world/${escapeHtml(site.slug)}/${escapeHtml(m.slug)}" class="hmap-monument-mini">
              <span>${escapeHtml(m.name)}</span>
              <span class="${m.modelStatus === 'available' ? 'badge-available' : 'badge-coming-soon'}">
                ${m.modelStatus === 'available' ? '3D' : 'Archive'}
              </span>
            </a>
          `).join('')}
        </div>
      </div>
    `
    : '';

  const mediaHtml = site.thumbnail
    ? `
      <div class="hmap-detail-media">
        <img src="${escapeHtml(site.thumbnail)}" alt="${escapeHtml(site.name)}" class="hmap-detail-img">
        <div class="hmap-detail-badges">
          ${isMvp ? '<span class="tag-pill tag-terracotta">MVP CIRCUIT</span>' : ''}
          ${site.unesco ? '<span class="tag-pill tag-sandstone">UNESCO</span>' : ''}
        </div>
      </div>
    `
    : '';

  const districtHighlightsPreview = site.isDistrict && Array.isArray(site.highlights) && site.highlights.length > 0
    ? `
      <div class="hmap-detail-monuments">
        <div class="hmap-detail-subhead">Notable Landmarks in ${escapeHtml(site.district)} (${site.highlights.length})</div>
        <div class="hmap-monument-mini-list">
          ${site.highlights.slice(0, 6).map((label) => `
            <a href="#/district/${escapeHtml(site.districtId)}" class="hmap-monument-mini">
              <span>${escapeHtml(label)}</span>
              <span class="badge-coming-soon">District</span>
            </a>
          `).join('')}
        </div>
      </div>
    `
    : '';

  panel.innerHTML = `
    <div class="hmap-detail-card ${site.thumbnail ? '' : 'no-media'}">
      ${mediaHtml}
      <div class="hmap-detail-body">
        <span class="dest-card-tradition">${escapeHtml(site.regionName)} • ${escapeHtml(site.traditionName)} • ${escapeHtml(site.period)}</span>
        <h3 class="hmap-detail-title">${escapeHtml(site.name)} <span class="dest-card-kannada">${escapeHtml(site.kannadaName)}</span></h3>
        <p class="hmap-detail-meta">${escapeHtml(site.isDistrict ? 'Karnataka Official District' : `${site.district} District`)} • ${escapeHtml(site.stone)}</p>
        <p class="hmap-detail-desc">${escapeHtml(site.description)}</p>
        ${liveMetaHtml}

        <div class="hmap-detail-actions">
          <button type="button" id="hmap-detail-pin-toggle" class="btn btn-sm ${isPinned ? 'btn-stone' : 'btn-forest'}">
            ${isPinned ? 'Unpin from Map' : 'Pin on Map'}
          </button>
          ${site.isDistrict
            ? `
              <a href="#/district/${escapeHtml(site.districtId)}" class="btn btn-sm btn-terracotta">
                Open District Page &rarr;
              </a>
              <a href="#/roadmap" class="btn btn-sm btn-outline">
                Plan Karnataka Trip
              </a>
              <a href="#/ai-guide" class="btn btn-sm btn-forest">
                Ask AI Guide
              </a>
            `
            : (site.isCurated
              ? `
                <a href="#/3d-world/${escapeHtml(site.slug)}" class="btn btn-sm btn-terracotta">
                  Location Page${avail3D.length > 0 ? ` (${avail3D.length} 3D)` : ''} &rarr;
                </a>
                <a href="#/roadmap/${escapeHtml(site.slug)}" class="btn btn-sm btn-outline">
                  Plan Trip Here
                </a>
                <a href="#/ai-guide/${escapeHtml(site.slug)}" class="btn btn-sm btn-forest">
                  Ask AI Guide
                </a>
              `
              : `
                <a href="#/explore" class="btn btn-sm btn-terracotta">
                  Explore All 31 Districts &rarr;
                </a>
                <a href="#/roadmap" class="btn btn-sm btn-outline">
                  Plan Karnataka Trip
                </a>
                <a href="#/ai-guide" class="btn btn-sm btn-forest">
                  Ask AI Guide
                </a>
              `)}
          <button type="button" class="btn btn-sm btn-stone" id="hmap-route-from-btn" data-origin="${escapeHtml(site.slug)}">
            Set as Route Start
          </button>
          <button type="button" class="btn btn-sm btn-stone" id="hmap-route-to-btn" data-dest="${escapeHtml(site.slug)}">
            Set as Route End
          </button>
        </div>

        ${monumentsPreview || districtHighlightsPreview}

        <div class="hmap-nearby-section">
          <div class="hmap-detail-subhead">Explore Nearby on Google Maps</div>
          <div class="hmap-nearby-btns">
            <button type="button" class="filter-pill" data-nearby-type="pharmacy">Medical Stores</button>
            <button type="button" class="filter-pill" data-nearby-type="hospital">Hospitals</button>
            <button type="button" class="filter-pill" data-nearby-type="tourist_attraction">Attractions</button>
            <button type="button" class="filter-pill" data-nearby-type="museum">Museums</button>
            <button type="button" class="filter-pill" data-nearby-type="restaurant">Dining</button>
            <button type="button" class="filter-pill" data-nearby-type="lodging">Stays</button>
          </div>
          <div id="hmap-nearby-results" class="hmap-nearby-results"></div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('hmap-detail-pin-toggle')?.addEventListener('click', () => {
    if (mapState.pinnedSlugs.has(site.slug)) {
      unpinSiteFromMap(site.slug);
    } else {
      void pinSiteOnMap(site.slug, { pan: true, openInfo: true });
    }
  });

  const routeFromBtn = document.getElementById('hmap-route-from-btn');
  if (routeFromBtn) {
    routeFromBtn.addEventListener('click', () => {
      const originSelect = document.getElementById('map-route-origin');
      if (originSelect) originSelect.value = site.slug;
      renderRoutePinsPreview();
      originSelect?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  const routeToBtn = document.getElementById('hmap-route-to-btn');
  if (routeToBtn) {
    routeToBtn.addEventListener('click', () => {
      const destSelect = document.getElementById('map-route-destination');
      if (destSelect) destSelect.value = site.slug;
      renderRoutePinsPreview();
      destSelect?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  panel.querySelectorAll('[data-nearby-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-nearby-type');
      panel.querySelectorAll('[data-nearby-type]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (placeData && type) {
        void loadNearbyPointsOfInterest(placeData, type);
      } else {
        const resEl = document.getElementById('hmap-nearby-results');
        if (resEl) resEl.textContent = 'Pin or select this location on the map first to load nearby places.';
      }
    });
  });
}

// ----------------------------------------------------------------------------
// Nearby Points of Interest (Place.searchNearby — on-demand only)
// ----------------------------------------------------------------------------
function clearNearbyMarkers() {
  for (const m of mapState.nearbyMarkers) m.map = null;
  mapState.nearbyMarkers = [];
}

async function renderNearbyResults(centerPlace, items, resultsEl) {
  if (!resultsEl || !centerPlace?.location) return;
  if (items.length === 0) {
    resultsEl.innerHTML = `<p class="hmap-nearby-empty">No nearby places found within 5 km for this category.</p>`;
    return;
  }

  const { AdvancedMarkerElement, PinElement } = await window.google.maps.importLibrary('marker');
  const { LatLngBounds } = await window.google.maps.importLibrary('core');
  const bounds = new LatLngBounds();
  bounds.extend(centerPlace.location);

  items.forEach((p) => {
    if (!p.location) return;
    bounds.extend(p.location);
    const pin = new PinElement({
      background: '#FFC928',
      borderColor: '#05070B',
      glyphColor: '#05070B',
      scale: 0.78
    });
    const marker = new AdvancedMarkerElement({
      map: mapState.map,
      position: p.location,
      title: p.displayName || 'Nearby place'
    });
    marker.append(pin);
    marker.addEventListener('click', () => {
      const iwContent = document.createElement('div');
      iwContent.className = 'hmap-infowindow';
      iwContent.innerHTML = `
        <div class="hmap-iw-meta">Nearby Point of Interest</div>
        <div class="hmap-iw-title">${escapeHtml(p.displayName || 'Place')}</div>
        ${typeof p.rating === 'number' ? `<div class="hmap-iw-rating">★ ${p.rating.toFixed(1)}</div>` : ''}
        <div class="hmap-iw-addr">${escapeHtml(p.formattedAddress || '')}</div>
        ${p.googleMapsURI ? `<div class="hmap-iw-actions"><a href="${escapeHtml(p.googleMapsURI)}" target="_blank" rel="noopener noreferrer" class="hmap-iw-link primary">View on Google Maps &nearr;</a></div>` : ''}
      `;
      mapState.infoWindow.setContent(iwContent);
      mapState.infoWindow.open({ map: mapState.map, anchor: marker, shouldFocus: false });
    });
    mapState.nearbyMarkers.push(marker);
  });

  if (mapState.map) {
    mapState.map.fitBounds(bounds, 60);
  }

  resultsEl.innerHTML = items.map((p) => `
    <div class="hmap-nearby-item">
      <div>
        <div class="hmap-nearby-name">${escapeHtml(p.displayName || 'Place')}</div>
        <div class="hmap-nearby-addr">${escapeHtml(p.formattedAddress || '')}</div>
      </div>
      <div class="hmap-nearby-right">
        ${typeof p.rating === 'number' ? `<span class="hmap-nearby-score">★ ${p.rating.toFixed(1)}</span>` : ''}
        ${p.googleMapsURI ? `<a href="${escapeHtml(p.googleMapsURI)}" target="_blank" rel="noopener noreferrer" class="ai-source-link">&nearr;</a>` : ''}
      </div>
    </div>
  `).join('');
}

async function loadNearbyPointsOfInterest(centerPlace, includedType) {
  const resultsEl = document.getElementById('hmap-nearby-results');
  if (!resultsEl || !centerPlace?.location || !includedType) return;

  const cacheKey = `${centerPlace.slug || centerPlace.id || 'center'}:${includedType}`;
  clearNearbyMarkers();

  // Serve cached nearby POIs immediately with zero API calls
  if (mapState.nearbyCache.has(cacheKey)) {
    await renderNearbyResults(centerPlace, mapState.nearbyCache.get(cacheKey), resultsEl);
    return;
  }

  if (mapState.quotaExceeded) {
    resultsEl.innerHTML = `<p class="hmap-nearby-empty">Google Maps Platform quota reached. Unable to search nearby places right now.</p>`;
    return;
  }
  if (mapState.failedNearbyKeys.has(cacheKey)) {
    resultsEl.innerHTML = `<p class="hmap-nearby-empty">Unable to load nearby places for this category right now.</p>`;
    return;
  }
  if (mapState.inFlightNearby.has(cacheKey)) {
    return mapState.inFlightNearby.get(cacheKey);
  }

  resultsEl.innerHTML = `<div class="hmap-live-loading"><span class="ai-inline-spinner"></span><span>Searching nearby places...</span></div>`;

  const promise = (async () => {
    try {
      await ensureMapsInitialized();
      if (mapState.quotaExceeded) return;
      const { Place } = await window.google.maps.importLibrary('places');

      const { places } = await Place.searchNearby({
        fields: ['id', 'displayName', 'location', 'formattedAddress', 'rating', 'googleMapsURI'],
        locationRestriction: {
          center: centerPlace.location,
          radius: 5000
        },
        includedPrimaryTypes: [includedType],
        maxResultCount: 5,
        language: 'en',
        region: 'in'
      });

      const items = (places || []).map((p) => ({
        id: p.id || '',
        displayName: p.displayName || 'Place',
        location: p.location || null,
        formattedAddress: p.formattedAddress || '',
        rating: typeof p.rating === 'number' ? p.rating : null,
        googleMapsURI: p.googleMapsURI || null
      }));

      mapState.nearbyCache.set(cacheKey, items);
      await renderNearbyResults(centerPlace, items, resultsEl);
    } catch (err) {
      mapState.failedNearbyKeys.add(cacheKey);
      console.error('Nearby search failed:', err);
      if (isQuotaError(err)) {
        triggerQuotaExceeded();
        resultsEl.innerHTML = `<p class="hmap-nearby-empty">Google Maps Platform quota reached. Please try again later.</p>`;
      } else {
        resultsEl.innerHTML = `<p class="hmap-nearby-empty">Unable to load nearby places right now.</p>`;
      }
    } finally {
      mapState.inFlightNearby.delete(cacheKey);
    }
  })();

  mapState.inFlightNearby.set(cacheKey, promise);
  return promise;
}

// ----------------------------------------------------------------------------
// Route & Circuit Plotting via Route.computeRoutes() (No legacy DirectionsService!)
// Replaces legacy DirectionsService: https://developers.google.com/maps/documentation/javascript/reference/route?utm_campaign=gmp_mcp_codeassist_v1_aistudio#Route.computeRoutes
// ----------------------------------------------------------------------------
function setRouteButtonsDisabled(disabled) {
  const customBtn = document.getElementById('btn-plot-custom-route');
  const mvpBtn = document.getElementById('btn-plot-mvp-circuit');
  if (customBtn) customBtn.disabled = disabled;
  if (mvpBtn) mvpBtn.disabled = disabled;
}

function clearActiveRoute() {
  for (const poly of mapState.routePolylines) poly.setMap(null);
  mapState.routePolylines = [];
  for (const m of mapState.routeWaypointMarkers) m.map = null;
  mapState.routeWaypointMarkers = [];
  mapState.activeRouteKey = null;

  const summaryEl = document.getElementById('map-route-summary');
  if (summaryEl) {
    summaryEl.classList.add('hidden');
    summaryEl.innerHTML = '';
  }
}

async function fitMapToRoutePath(pathPoints) {
  if (!mapState.map || !Array.isArray(pathPoints) || pathPoints.length === 0) return;
  const { LatLngBounds } = await window.google.maps.importLibrary('core');
  const bounds = new LatLngBounds();
  pathPoints.forEach((pt) => {
    if (pt) bounds.extend(pt);
  });
  mapState.map.fitBounds(bounds, 56);
}

function renderRouteSummary(summaryEl, routeData) {
  if (!summaryEl) return;
  const totalDistance = formatDistanceMeters(routeData.distanceMeters);
  const totalDuration = Number.isFinite(routeData.durationMillis)
    ? formatDurationMillis(routeData.durationMillis)
    : formatDurationValue(routeData.durationFallback);

  const legsHtml = (routeData.legs || []).map((leg) => {
    const dist = leg.distanceLabel || formatDistanceMeters(leg.distanceMeters);
    const dur = leg.durationLabel || (
      Number.isFinite(leg.durationMillis)
        ? formatDurationMillis(leg.durationMillis)
        : formatDurationValue(leg.durationFallback)
    );
    return `
      <div class="hmap-route-leg">
        <span class="hmap-leg-names">${escapeHtml(leg.fromName)} &rarr; ${escapeHtml(leg.toName)}</span>
        <span class="hmap-leg-meta">${escapeHtml(dist)} • ${escapeHtml(dur)}</span>
      </div>
    `;
  }).join('');

  summaryEl.className = 'hmap-route-summary';
  summaryEl.innerHTML = `
    <div class="hmap-route-head">
      <div>
        <div class="hmap-route-label">${escapeHtml(routeData.label)}</div>
        <div class="hmap-route-totals">${escapeHtml(totalDistance)} • ${escapeHtml(totalDuration)} driving</div>
      </div>
      <button type="button" class="btn btn-stone btn-sm" id="hmap-clear-route-btn">Clear</button>
    </div>
    ${legsHtml ? `<div class="hmap-route-legs">${legsHtml}</div>` : ''}
  `;
  document.getElementById('hmap-clear-route-btn')?.addEventListener('click', clearActiveRoute);
}

// Pure helper exported for unit testing: orders pinned intermediate stops between origin & destination
export function haversineKm(a, b) {
  if (!a || !b || !Number.isFinite(a.lat) || !Number.isFinite(a.lng) || !Number.isFinite(b.lat) || !Number.isFinite(b.lng)) {
    return Infinity;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function orderRouteWaypoints(originSlug, destinationSlug, pinnedSlugs = [], coordsBySlug = new Map(), maxIntermediates = 25) {
  if (!originSlug || !destinationSlug) {
    return { slugs: [], intermediates: [], omittedCount: 0, isRoundTrip: false };
  }
  const isRoundTrip = originSlug === destinationSlug;
  const getCoord = (slug) => {
    if (!coordsBySlug) return null;
    if (typeof coordsBySlug.get === 'function') return toLatLngLiteral(coordsBySlug.get(slug));
    return toLatLngLiteral(coordsBySlug[slug]);
  };

  const uniquePins = [];
  const seen = new Set([originSlug, destinationSlug]);
  for (const s of pinnedSlugs) {
    if (s && !seen.has(s)) {
      seen.add(s);
      uniquePins.push(s);
    }
  }

  const withCoords = [];
  const withoutCoords = [];
  for (const s of uniquePins) {
    if (getCoord(s)) withCoords.push(s);
    else withoutCoords.push(s);
  }

  const orderedWithCoords = [];
  let currentCoord = getCoord(originSlug);
  if (currentCoord && withCoords.length > 1) {
    const remaining = [...withCoords];
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = haversineKm(currentCoord, getCoord(remaining[0]));
      for (let i = 1; i < remaining.length; i += 1) {
        const d = haversineKm(currentCoord, getCoord(remaining[i]));
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      const nextSlug = remaining.splice(bestIdx, 1)[0];
      orderedWithCoords.push(nextSlug);
      currentCoord = getCoord(nextSlug) || currentCoord;
    }
  } else {
    orderedWithCoords.push(...withCoords);
  }

  const allOrdered = [...orderedWithCoords, ...withoutCoords];
  const capped = allOrdered.slice(0, Math.max(0, maxIntermediates));
  const omittedCount = Math.max(0, allOrdered.length - capped.length);

  return {
    slugs: [originSlug, ...capped, destinationSlug],
    intermediates: capped,
    omittedCount,
    isRoundTrip
  };
}

function getCachedCoordsMap() {
  const coords = new Map();
  for (const [slug, place] of mapState.placeCache.entries()) {
    const lit = toLatLngLiteral(place?.location);
    if (lit) coords.set(slug, lit);
  }
  return coords;
}

function buildRouteLabel(slugs) {
  return slugs.map((s) => getMapSite(s)?.name || s).join(' → ');
}

function renderRoutePinsPreview() {
  const previewEl = document.getElementById('map-route-pins-preview');
  const originSel = document.getElementById('map-route-origin');
  const destSel = document.getElementById('map-route-destination');
  const includeToggle = document.getElementById('map-route-include-pins');
  if (!previewEl) return;

  const o = originSel?.value || '';
  const d = destSel?.value || '';
  const includePins = includeToggle ? includeToggle.checked : true;

  if (!includePins) {
    previewEl.textContent = 'Direct route only (pinned intermediate stops excluded).';
    return;
  }

  const { intermediates, omittedCount, isRoundTrip } = orderRouteWaypoints(
    o,
    d,
    [...mapState.pinnedSlugs],
    getCachedCoordsMap()
  );

  if (intermediates.length === 0) {
    previewEl.textContent = isRoundTrip
      ? 'Start and end match — pin intermediate stops to build a round-trip route.'
      : 'No extra pinned stops between start and end yet.';
    return;
  }

  const names = [o, ...intermediates, d].map((s) => getMapSite(s)?.name.split(' (')[0] || s);
  const overflowNote = omittedCount > 0 ? ` (Routes API limit: first 25 of ${intermediates.length + omittedCount} pinned stops)` : '';
  previewEl.innerHTML = `<strong>${intermediates.length} pinned ${intermediates.length === 1 ? 'stop' : 'stops'} included:</strong> ${escapeHtml(names.join(' → '))}${escapeHtml(overflowNote)}`;
}

async function renderRouteWaypointMarkers(stops = []) {
  if (!mapState.map || !Array.isArray(stops) || stops.length === 0) return;
  const { AdvancedMarkerElement } = await window.google.maps.importLibrary('marker');
  const isRoundTrip = stops.length >= 2 && stops[0].slug && stops[0].slug === stops[stops.length - 1].slug;

  for (const m of mapState.routeWaypointMarkers) m.map = null;
  mapState.routeWaypointMarkers = [];

  stops.forEach((stop, idx) => {
    if (!stop?.location) return;
    // Avoid overlapping a second marker on top of Start for round trips
    if (isRoundTrip && idx === stops.length - 1) return;

    const isStart = idx === 0;
    const isEnd = idx === stops.length - 1;
    const badge = document.createElement('div');
    badge.className = `hmap-waypoint-badge ${isStart && isRoundTrip ? 'is-roundtrip' : (isStart ? 'is-start' : (isEnd ? 'is-end' : 'is-stop'))}`;
    badge.textContent = isStart && isRoundTrip ? 'S/E' : (isStart ? 'S' : (isEnd ? 'E' : String(idx)));
    badge.title = `${isStart && isRoundTrip ? 'Start & End' : (isStart ? 'Start' : (isEnd ? 'End' : `Stop ${idx}`))}: ${stop.name || ''}`;

    const marker = new AdvancedMarkerElement({
      map: mapState.map,
      position: stop.location,
      title: badge.title,
      zIndex: isStart ? 90 : (isEnd ? 88 : 80 + idx)
    });
    marker.append(badge);
    mapState.routeWaypointMarkers.push(marker);
  });
}

async function renderCachedRouteOnMap(routeKey, cachedRoute, summaryEl) {
  await ensureMapsInitialized();
  const { Polyline } = await window.google.maps.importLibrary('maps');

  clearActiveRoute();
  mapState.activeRouteKey = routeKey;

  if (Array.isArray(cachedRoute.pathPoints) && cachedRoute.pathPoints.length > 0) {
    const poly = new Polyline({
      path: cachedRoute.pathPoints,
      strokeColor: '#D62828',
      strokeOpacity: 0.9,
      strokeWeight: 4,
      map: mapState.map
    });
    mapState.routePolylines = [poly];
    await fitMapToRoutePath(cachedRoute.pathPoints);
  }

  if (Array.isArray(cachedRoute.stops) && cachedRoute.stops.length > 0) {
    await renderRouteWaypointMarkers(cachedRoute.stops);
  }

  renderRouteSummary(summaryEl, cachedRoute);
  setMapStatus('');
}

async function computeAndRenderRoute(slugs, routeLabel, { optimizeWithPins = false } = {}) {
  if (!Array.isArray(slugs) || slugs.length < 2) return;
  const routeKey = slugs.join('->');
  const summaryEl = document.getElementById('map-route-summary');

  // 1. Short-circuit if the exact same route is already active on the map (zero API calls)
  if (mapState.activeRouteKey === routeKey && mapState.routePolylines.length > 0 && mapState.routeCache.has(routeKey)) {
    await fitMapToRoutePath(mapState.routeCache.get(routeKey).pathPoints);
    return;
  }

  // 2. Serve from session-only route cache if previously calculated (zero API calls)
  if (mapState.routeCache.has(routeKey)) {
    try {
      await renderCachedRouteOnMap(routeKey, mapState.routeCache.get(routeKey), summaryEl);
    } catch (err) {
      console.error('Cached route render failed:', err);
    }
    return;
  }

  // 3. Deduplicate concurrent in-flight clicks for the same route key
  if (mapState.inFlightRoutes.has(routeKey)) {
    return mapState.inFlightRoutes.get(routeKey);
  }

  // 4. Never issue new API calls after quota exhaustion
  if (mapState.quotaExceeded) {
    setMapStatus('Google Maps Platform quota reached. Unable to calculate new routes right now.', true);
    if (summaryEl) {
      summaryEl.className = 'hmap-route-summary error';
      summaryEl.textContent = 'Unable to calculate route data right now because the API quota has been reached.';
    }
    return;
  }

  // 5. Do not auto-retry routes that already failed in this session
  if (mapState.failedRouteKeys.has(routeKey)) {
    setMapStatus('Route calculation failed previously for this selection. Choose another route to avoid retries.', true);
    return;
  }

  mapState.isComputingRoute = true;
  setRouteButtonsDisabled(true);

  if (summaryEl) {
    summaryEl.className = 'hmap-route-summary';
    summaryEl.innerHTML = `<div class="hmap-live-loading"><span class="ai-inline-spinner"></span><span>Calculating road route via Google Routes API...</span></div>`;
  }

  const promise = (async () => {
    try {
      await ensureMapsInitialized();
      if (mapState.quotaExceeded) {
        throw new Error('Google Maps Platform quota reached. Unable to calculate new routes right now.');
      }

      const [{ Route }, { Polyline }] = await Promise.all([
        window.google.maps.importLibrary('routes'),
        window.google.maps.importLibrary('maps')
      ]);

      // Resolve unique stops along the route via session Places cache
      const uniqueSlugs = [...new Set(slugs)];
      const resolvedEntries = await Promise.all(uniqueSlugs.map((s) => resolveDestinationPlace(s, { pin: true })));
      if (mapState.quotaExceeded) {
        throw new Error('Google Maps Platform quota reached. Unable to calculate new routes right now.');
      }

      const resolvedBySlug = new Map();
      const resolvedCoords = new Map();
      resolvedEntries.forEach((p, idx) => {
        if (p) {
          resolvedBySlug.set(uniqueSlugs[idx], p);
          const lit = toLatLngLiteral(p.location);
          if (lit) resolvedCoords.set(uniqueSlugs[idx], lit);
        }
      });

      // Re-order intermediates using freshly resolved coordinates when traversing user pins
      let orderedSlugs = slugs;
      if (optimizeWithPins && slugs.length > 2) {
        const originSlug = slugs[0];
        const destSlug = slugs[slugs.length - 1];
        const middle = slugs.slice(1, -1).filter((s) => resolvedBySlug.has(s));
        orderedSlugs = orderRouteWaypoints(originSlug, destSlug, middle, resolvedCoords).slugs;
      }

      const valid = orderedSlugs.map((s) => resolvedBySlug.get(s)).filter(Boolean);
      if (valid.length < 2) {
        throw new Error('Could not resolve enough locations to compute this route.');
      }

      const finalRouteKey = valid.map((p) => p.slug).join('->');
      const finalLabel = optimizeWithPins ? buildRouteLabel(valid.map((p) => p.slug)) : routeLabel;

      if (finalRouteKey !== routeKey && mapState.routeCache.has(finalRouteKey)) {
        const existing = mapState.routeCache.get(finalRouteKey);
        mapState.routeCache.set(routeKey, existing);
        await renderCachedRouteOnMap(finalRouteKey, existing, summaryEl);
        return;
      }

      const origin = toLatLngLiteral(valid[0].location);
      const destination = toLatLngLiteral(valid[valid.length - 1].location);
      if (!origin || !destination) {
        throw new Error('Invalid origin or destination coordinates for route calculation.');
      }

      const intermediates = valid
        .slice(1, -1)
        .map((p) => ({ location: toLatLngLiteral(p.location) }))
        .filter((w) => w.location);

      // IMPORTANT: Maps JS SDK Route.computeRoutes() uses `durationMillis` (NOT REST `duration`).
      const request = {
        origin,
        destination,
        ...(intermediates.length > 0 ? { intermediates } : {}),
        travelMode: 'DRIVING',
        fields: ['path', 'legs', 'distanceMeters', 'durationMillis']
      };

      const { routes } = await Route.computeRoutes(request);
      const route = routes?.[0];
      if (!route) {
        throw new Error('No drivable route was returned between these destinations.');
      }

      const pathPoints = Array.isArray(route.path)
        ? route.path.map(toLatLngLiteral).filter(Boolean)
        : [];

      const rawLegs = Array.isArray(route.legs) ? route.legs : [];
      const normalizedLegs = rawLegs.map((leg, i) => ({
        fromName: getMapSite(valid[i]?.slug)?.name || valid[i]?.displayName || `Stop ${i + 1}`,
        toName: getMapSite(valid[i + 1]?.slug)?.name || valid[i + 1]?.displayName || `Stop ${i + 2}`,
        distanceMeters: Number.isFinite(leg.distanceMeters) ? leg.distanceMeters : null,
        distanceLabel: formatLocalizedText(leg.localizedValues?.distance),
        durationMillis: Number.isFinite(leg.durationMillis)
          ? leg.durationMillis
          : (Number.isFinite(leg.staticDurationMillis) ? leg.staticDurationMillis : null),
        durationFallback: leg.duration ?? null,
        durationLabel: formatLocalizedText(leg.localizedValues?.duration) || formatLocalizedText(leg.localizedValues?.staticDuration)
      }));

      const stops = valid.map((p) => ({
        slug: p.slug,
        name: getMapSite(p.slug)?.name || p.displayName || p.slug,
        location: toLatLngLiteral(p.location)
      }));

      const cachedRoute = {
        label: finalLabel,
        pathPoints,
        distanceMeters: Number.isFinite(route.distanceMeters) ? route.distanceMeters : null,
        durationMillis: Number.isFinite(route.durationMillis)
          ? route.durationMillis
          : (Number.isFinite(route.staticDurationMillis) ? route.staticDurationMillis : null),
        durationFallback: route.duration ?? null,
        legs: normalizedLegs,
        stops
      };

      // Cache normalized route data in memory for this session only
      mapState.routeCache.set(routeKey, cachedRoute);
      mapState.routeCache.set(finalRouteKey, cachedRoute);

      clearActiveRoute();
      mapState.activeRouteKey = finalRouteKey;

      let polylines = [];
      if (typeof route.createPolylines === 'function') {
        polylines = route.createPolylines() || [];
      }
      if (polylines.length > 0) {
        polylines.forEach((poly) => {
          poly.setOptions({
            strokeColor: '#D62828',
            strokeOpacity: 0.9,
            strokeWeight: 4
          });
          poly.setMap(mapState.map);
        });
      } else if (pathPoints.length > 0) {
        polylines = [new Polyline({
          path: pathPoints,
          strokeColor: '#D62828',
          strokeOpacity: 0.9,
          strokeWeight: 4,
          map: mapState.map
        })];
      }
      mapState.routePolylines = polylines;

      await renderRouteWaypointMarkers(stops);
      await fitMapToRoutePath(pathPoints);
      renderRouteSummary(summaryEl, cachedRoute);
      setMapStatus('');
    } catch (err) {
      mapState.failedRouteKeys.add(routeKey);
      console.error('Route computation failed:', err);
      if (isQuotaError(err)) triggerQuotaExceeded();
      if (summaryEl) {
        summaryEl.className = 'hmap-route-summary error';
        summaryEl.textContent = err?.message || 'Unable to compute route data right now.';
      }
    } finally {
      mapState.inFlightRoutes.delete(routeKey);
      mapState.isComputingRoute = false;
      setRouteButtonsDisabled(false);
    }
  })();

  mapState.inFlightRoutes.set(routeKey, promise);
  return promise;
}

// ----------------------------------------------------------------------------
// District Dropdown & Sidebar Directory Rendering
// ----------------------------------------------------------------------------
function getFilteredDestinations() {
  const q = mapState.search.trim().toLowerCase();
  return ALL_MAP_SITES.filter((site) => {
    const isPinned = mapState.pinnedSlugs.has(site.slug);
    const matchFilter =
      mapState.filter === 'all' ||
      (mapState.filter === 'pinned' && isPinned) ||
      (mapState.filter === 'districts' && site.isDistrict) ||
      (mapState.filter === 'mvp' && MVP_CIRCUIT_SLUGS.includes(site.slug)) ||
      (mapState.filter === 'unesco' && site.unesco) ||
      (mapState.filter === '3d' && site.isCurated && getMonumentsForDestination(site.slug).some((m) => m.modelStatus === 'available')) ||
      site.region === mapState.filter;

    const matchDistrict = mapState.district === 'all' || site.district === mapState.district;

    const matchSearch =
      !q ||
      site.name.toLowerCase().includes(q) ||
      site.kannadaName.includes(q) ||
      site.district.toLowerCase().includes(q) ||
      site.regionName.toLowerCase().includes(q) ||
      site.traditionName.toLowerCase().includes(q) ||
      (Array.isArray(site.highlights) && site.highlights.some((h) => h.toLowerCase().includes(q)));

    return matchFilter && matchDistrict && matchSearch;
  });
}

function renderDistrictSelectOptions() {
  const select = document.getElementById('map-district-select');
  if (!select) return;

  const regionFilter = ['northern', 'central', 'southern', 'coastal'].includes(mapState.filter)
    ? mapState.filter
    : 'all';

  const visibleDistricts = KARNATAKA_DISTRICTS.filter(
    (d) => regionFilter === 'all' || d.region === regionFilter
  );

  if (mapState.district !== 'all' && !visibleDistricts.some((d) => d.name === mapState.district)) {
    mapState.district = 'all';
  }

  const sorted = [...visibleDistricts].sort((a, b) => a.name.localeCompare(b.name));
  select.innerHTML = `
    <option value="all">All ${visibleDistricts.length} Districts</option>
    ${sorted.map((dist) => {
      const count = ALL_MAP_SITES.filter((s) => s.district === dist.name).length;
      return `<option value="${escapeHtml(dist.name)}">${escapeHtml(dist.name)} (${count})</option>`;
    }).join('')}
  `;
  select.value = mapState.district;
}

function updatePinCountersAndButtons() {
  const pinnedCount = mapState.pinnedSlugs.size;
  const totalCount = ALL_MAP_SITES.length;
  const totalDistricts = ALL_MAP_SITES.filter((s) => s.isDistrict).length;

  const pinnedCountEl = document.getElementById('map-pinned-count');
  if (pinnedCountEl) pinnedCountEl.textContent = String(pinnedCount);

  const totalCountEl = document.getElementById('map-total-count');
  if (totalCountEl) totalCountEl.textContent = String(totalCount);

  const allPill = document.querySelector('#map-filter-pills [data-map-filter="all"]');
  if (allPill) allPill.textContent = `All (${totalCount})`;

  const distPill = document.querySelector('#map-filter-pills [data-map-filter="districts"]');
  if (distPill) distPill.textContent = `Districts (${totalDistricts})`;

  const pinnedPillNum = document.getElementById('map-filter-pinned-num');
  if (pinnedPillNum) pinnedPillNum.textContent = String(pinnedCount);

  const visibleSites = getFilteredDestinations();
  const unpinnedVisible = visibleSites.filter((s) => !mapState.pinnedSlugs.has(s.slug));

  const summaryEl = document.getElementById('map-visible-summary');
  if (summaryEl) {
    const visibleHeritage = visibleSites.filter((s) => !s.isDistrict).length;
    const visibleDistrictEntries = visibleSites.length - visibleHeritage;
    const distinctDistricts = new Set(visibleSites.map((s) => s.district)).size;
    if (visibleHeritage > 0 && visibleDistrictEntries > 0) {
      summaryEl.textContent = `Showing ${visibleSites.length} places (${visibleHeritage} heritage sites + ${visibleDistrictEntries} districts) across ${distinctDistricts} ${distinctDistricts === 1 ? 'district' : 'districts'}`;
    } else if (visibleDistrictEntries > 0) {
      summaryEl.textContent = `Showing ${visibleDistrictEntries} ${visibleDistrictEntries === 1 ? 'district' : 'districts'}`;
    } else {
      summaryEl.textContent = `Showing ${visibleSites.length} heritage ${visibleSites.length === 1 ? 'site' : 'sites'} across ${distinctDistricts} ${distinctDistricts === 1 ? 'district' : 'districts'}`;
    }
  }

  const pinVisibleBtn = document.getElementById('btn-pin-visible-sites');
  if (pinVisibleBtn && !mapState.bulkLoading) {
    if (visibleSites.length === 0) {
      pinVisibleBtn.disabled = true;
      pinVisibleBtn.textContent = 'Pin Visible';
    } else if (unpinnedVisible.length === 0) {
      pinVisibleBtn.disabled = true;
      pinVisibleBtn.textContent = 'All Visible Pinned';
    } else {
      pinVisibleBtn.disabled = false;
      pinVisibleBtn.textContent = `Pin Visible (${unpinnedVisible.length})`;
    }
  }

  const unpinAllBtn = document.getElementById('btn-unpin-all-sites');
  if (unpinAllBtn) {
    unpinAllBtn.disabled = pinnedCount === 0;
    unpinAllBtn.textContent = pinnedCount > 0 ? `Unpin All (${pinnedCount})` : 'Unpin All';
  }
}

function renderSidebarList() {
  const list = document.getElementById('map-destinations-list');
  if (!list) return;

  const items = getFilteredDestinations();
  updatePinCountersAndButtons();

  if (items.length === 0) {
    list.innerHTML = `<div class="hmap-empty-list">${
      mapState.filter === 'pinned'
        ? 'No sites are currently pinned. Switch filters or click Pin on any heritage site.'
        : 'No heritage sites match this district or search filter.'
    }</div>`;
    return;
  }

  list.innerHTML = items.map((site) => {
    const isSelected = mapState.selectedSlug === site.slug;
    const isMvp = MVP_CIRCUIT_SLUGS.includes(site.slug);
    const isPinned = mapState.pinnedSlugs.has(site.slug);
    const modelCount = site.isCurated
      ? getMonumentsForDestination(site.slug).filter((m) => m.modelStatus === 'available').length
      : 0;

    return `
      <div
        class="hmap-site-item ${isSelected ? 'active' : ''}"
        role="button"
        tabindex="0"
        data-map-slug="${escapeHtml(site.slug)}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
      >
        <div class="hmap-site-item-top">
          <span class="hmap-site-name">${escapeHtml(site.name)} <span class="hmap-site-kn">${escapeHtml(site.kannadaName)}</span></span>
          <button
            type="button"
            class="hmap-pin-toggle-btn ${isPinned ? 'is-pinned' : ''}"
            data-pin-toggle="${escapeHtml(site.slug)}"
            aria-label="${isPinned ? `Unpin ${escapeHtml(site.name)} from map` : `Pin ${escapeHtml(site.name)} on map`}"
          >
            ${isPinned ? 'Unpin' : '+ Pin'}
          </button>
        </div>
        <div class="hmap-site-meta">${escapeHtml(site.isDistrict ? site.regionName : site.district)} • ${escapeHtml(site.traditionName)}</div>
        <div class="hmap-site-tags">
          ${isPinned ? '<span class="hmap-mini-tag pinned-badge">Pinned</span>' : ''}
          ${site.isDistrict ? '<span class="hmap-mini-tag district-badge">District</span>' : ''}
          ${isMvp ? '<span class="hmap-mini-tag mvp">MVP Circuit</span>' : ''}
          ${site.unesco ? '<span class="hmap-mini-tag">UNESCO</span>' : ''}
          ${modelCount > 0 ? `<span class="hmap-mini-tag model">${modelCount} 3D</span>` : ''}
        </div>
      </div>
    `;
  }).join('');

  list.querySelectorAll('[data-pin-toggle]').forEach((pinBtn) => {
    pinBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const slug = pinBtn.getAttribute('data-pin-toggle');
      if (!slug) return;
      if (mapState.pinnedSlugs.has(slug)) {
        unpinSiteFromMap(slug);
      } else {
        void pinSiteOnMap(slug, { pan: true, openInfo: false });
      }
    });
  });

  list.querySelectorAll('[data-map-slug]').forEach((card) => {
    const activate = () => {
      const slug = card.getAttribute('data-map-slug');
      if (slug) void selectDestinationOnMap(slug, { pan: true, openInfo: true, autoPin: true });
    };
    card.addEventListener('click', activate);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });
}

// ----------------------------------------------------------------------------
// UI Controls Initialization
// ----------------------------------------------------------------------------
function populateRouteSelects() {
  const originSel = document.getElementById('map-route-origin');
  const destSel = document.getElementById('map-route-destination');
  if (!originSel && !destSel) return;

  const grouped = new Map();
  ALL_MAP_SITES.forEach((s) => {
    if (!grouped.has(s.district)) grouped.set(s.district, []);
    grouped.get(s.district).push(s);
  });

  const sortedDistricts = Array.from(grouped.keys()).sort((a, b) => a.localeCompare(b));
  const optionsHtml = sortedDistricts.map((dist) => {
    const sites = [...grouped.get(dist)].sort((a, b) => Number(Boolean(b.isDistrict)) - Number(Boolean(a.isDistrict)));
    return `
      <optgroup label="${escapeHtml(dist)} District">
        ${sites.map((s) => `<option value="${escapeHtml(s.slug)}">${escapeHtml(s.name)}</option>`).join('')}
      </optgroup>
    `;
  }).join('');

  if (originSel) {
    originSel.innerHTML = optionsHtml;
    originSel.value = 'aihole';
  }
  if (destSel) {
    destSel.innerHTML = optionsHtml;
    destSel.value = 'hampi';
  }
}

function initMapControls() {
  if (mapState.initialized) return;
  mapState.initialized = true;

  populateRouteSelects();
  renderDistrictSelectOptions();
  renderRoutePinsPreview();

  document.getElementById('map-route-origin')?.addEventListener('change', renderRoutePinsPreview);
  document.getElementById('map-route-destination')?.addEventListener('change', renderRoutePinsPreview);
  document.getElementById('map-route-include-pins')?.addEventListener('change', renderRoutePinsPreview);

  // Search box
  document.getElementById('map-search-input')?.addEventListener('input', (e) => {
    mapState.search = e.target.value || '';
    renderSidebarList();
  });

  // District selector (all 31 Karnataka districts)
  document.getElementById('map-district-select')?.addEventListener('change', (e) => {
    mapState.district = e.target.value || 'all';
    renderSidebarList();
  });

  // Category / Region filters
  document.querySelectorAll('#map-filter-pills .filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#map-filter-pills .filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      mapState.filter = pill.getAttribute('data-map-filter') || 'all';
      renderDistrictSelectOptions();
      renderSidebarList();
    });
  });

  // Map type switcher (roadmap / terrain / hybrid satellite) — updates mapTypeId only
  document.querySelectorAll('#map-type-pills .filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const mapType = pill.getAttribute('data-map-type') || 'roadmap';
      document.querySelectorAll('#map-type-pills .filter-pill').forEach((p) => {
        const isActive = p === pill;
        p.classList.toggle('active', isActive);
        p.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
      if (mapState.mapTypeId === mapType) return;
      mapState.mapTypeId = mapType;
      if (mapState.map && mapState.map.getMapTypeId() !== mapType) {
        mapState.map.setMapTypeId(mapType);
      }
    });
  });

  // Plot MVP Circuit route (explicit click only)
  document.getElementById('btn-plot-mvp-circuit')?.addEventListener('click', () => {
    void computeAndRenderRoute(MVP_CIRCUIT_SLUGS, 'Initial Heritage Circuit: Aihole → Badami → Pattadakal → Hampi');
  });

  // Plot custom route from Start through all pinned stops to End (explicit click only)
  document.getElementById('btn-plot-custom-route')?.addEventListener('click', () => {
    const originSel = document.getElementById('map-route-origin');
    const destSel = document.getElementById('map-route-destination');
    const includeToggle = document.getElementById('map-route-include-pins');
    const o = originSel?.value;
    const d = destSel?.value;
    const includePins = includeToggle ? includeToggle.checked : true;

    if (!o || !d) {
      setMapStatus('Please select both a start point and an end point.', true);
      return;
    }

    const plan = includePins
      ? orderRouteWaypoints(o, d, [...mapState.pinnedSlugs], getCachedCoordsMap())
      : { slugs: [o, d], intermediates: [], omittedCount: 0, isRoundTrip: o === d };

    if (o === d && plan.intermediates.length === 0) {
      setMapStatus('Select two different heritage sites, or pin stops in between to create a round trip.', true);
      return;
    }

    if (plan.omittedCount > 0) {
      setMapStatus(`Including the first 25 pinned stops between start and end (${plan.omittedCount} omitted due to Google Routes API limit).`);
    }

    const routeLabel = buildRouteLabel(plan.slugs);
    void computeAndRenderRoute(plan.slugs, routeLabel, {
      optimizeWithPins: includePins && plan.intermediates.length > 0
    });
  });

  // Fit bounds to pinned sites
  document.getElementById('btn-fit-map')?.addEventListener('click', () => {
    void fitMapToPinnedPlaces();
  });

  // Pin all currently visible (filtered) sites on demand
  document.getElementById('btn-pin-visible-sites')?.addEventListener('click', async () => {
    if (mapState.bulkLoading) return;
    const visibleToPin = getFilteredDestinations().filter((s) => !mapState.pinnedSlugs.has(s.slug));
    if (visibleToPin.length === 0) return;

    // Re-pin any cached sites strictly locally (zero API calls)
    const cachedToPin = visibleToPin.filter((s) => mapState.placeCache.has(s.slug));
    const uncachedToPin = visibleToPin.filter((s) => !mapState.placeCache.has(s.slug));

    if (cachedToPin.length > 0) {
      cachedToPin.forEach((site) => {
        mapState.pinnedSlugs.add(site.slug);
        upsertHeritageMarker(site, mapState.placeCache.get(site.slug));
      });
      renderSidebarList();
    }

    if (uncachedToPin.length === 0) {
      await fitMapToPinnedPlaces(visibleToPin.map((s) => s.slug));
      setMapStatus('');
      return;
    }

    if (mapState.quotaExceeded) {
      setMapStatus('Google Maps Platform quota reached. Showing previously loaded pins only.', true);
      if (cachedToPin.length > 0) await fitMapToPinnedPlaces(cachedToPin.map((s) => s.slug));
      return;
    }

    mapState.bulkLoading = true;
    const btn = document.getElementById('btn-pin-visible-sites');
    if (btn) {
      btn.disabled = true;
      btn.textContent = `Pinning 0/${uncachedToPin.length}...`;
    }
    setMapStatus(`Resolving ${uncachedToPin.length} Karnataka heritage ${uncachedToPin.length === 1 ? 'site' : 'sites'}...`);

    try {
      await ensureMapsInitialized();
      for (let i = 0; i < uncachedToPin.length; i += 1) {
        if (mapState.quotaExceeded) break;
        const site = uncachedToPin[i];
        if (btn) btn.textContent = `Pinning ${i + 1}/${uncachedToPin.length}...`;
        await resolveDestinationPlace(site.slug, { pin: true });
      }
      await fitMapToPinnedPlaces(visibleToPin.map((s) => s.slug));
      setMapStatus('');
    } finally {
      mapState.bulkLoading = false;
      updatePinCountersAndButtons();
    }
  });

  // Unpin all pins cleanly
  document.getElementById('btn-unpin-all-sites')?.addEventListener('click', () => {
    unpinAllSitesFromMap();
  });
}

// ----------------------------------------------------------------------------
// Public View Entrypoint (called by app.js router for #/map and #/map/:slug)
// ----------------------------------------------------------------------------
export async function renderHeritageMapView(focusSlug = null) {
  initMapControls();
  renderSidebarList();

  if (focusSlug && getMapSite(focusSlug)) {
    const isCached = mapState.placeCache.has(focusSlug);
    renderDetailPanel(
      getMapSite(focusSlug),
      mapState.placeCache.get(focusSlug) || null,
      !isCached && !mapState.quotaExceeded && !mapState.failedSlugs.has(focusSlug)
    );
  } else if (!mapState.selectedSlug) {
    renderDetailPanel(null, null, false);
  }

  try {
    await ensureMapsInitialized();
  } catch {
    return;
  }

  // Load the 4 core MVP circuit sites strictly once per session on first map open
  let didBootstrap = false;
  if (!mapState.mvpBootstrapped && !mapState.quotaExceeded) {
    mapState.mvpBootstrapped = true;
    didBootstrap = true;
    const unpinnedMvp = MVP_CIRCUIT_SLUGS.filter(
      (s) => !mapState.placeCache.has(s) && !mapState.failedSlugs.has(s)
    );
    if (unpinnedMvp.length > 0) {
      setMapStatus('Locating the core Karnataka Heritage Circuit...');
      await Promise.all(unpinnedMvp.map((s) => resolveDestinationPlace(s, { pin: true })));
      setMapStatus('');
    }
  }

  if (focusSlug && getMapSite(focusSlug)) {
    await selectDestinationOnMap(focusSlug, { pan: true, openInfo: true, autoPin: true });
  } else if (didBootstrap && mapState.pinnedSlugs.size > 0 && !mapState.activeRouteKey) {
    await fitMapToPinnedPlaces();
  }
}
