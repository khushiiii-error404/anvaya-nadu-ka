// ============================================================================
// ANVAYA NĀDU (ಅನ್ವಯ ನಾಡು) — CENTRAL KARNATAKA HERITAGE CATALOGUE
// ============================================================================

export const REGIONS = [
  { id: 'all', name: 'All Regions' },
  { id: 'northern', name: 'Northern Karnataka' },
  { id: 'southern', name: 'Southern Karnataka' },
  { id: 'central', name: 'Central Karnataka' },
  { id: 'coastal', name: 'Coastal Karnataka' }
];

export const TRADITIONS = [
  { id: 'all', name: 'All Traditions' },
  { id: 'vijayanagara', name: 'Vijayanagara Empire' },
  { id: 'hoysala', name: 'Hoysala Dynasty' },
  { id: 'chalukya', name: 'Badami & Early Chalukyas' },
  { id: 'deccan-sultanate', name: 'Deccan Sultanates' },
  { id: 'ganga-jain', name: 'Western Ganga & Jain Heritage' },
  { id: 'wadiyar', name: 'Mysore Wadiyars' }
];

export const DESTINATIONS = [
  {
    id: 'hampi',
    slug: 'hampi',
    name: 'Hampi',
    kannadaName: 'ಹಂಪಿ',
    region: 'central',
    regionName: 'Central Karnataka',
    district: 'Vijayanagara',
    tradition: 'vijayanagara',
    traditionName: 'Vijayanagara Empire',
    period: '14th–16th Century CE',
    description: 'Capital of the Vijayanagara Empire situated on the southern bank of the Tungabhadra River, renowned for monolithic granite shrines, boulder-strewn sacred hills, and grand ceremonial temple complexes.',
    stone: 'Granite Monoliths',
    unesco: true,
    thumbnail: './dest_hampi.jpg',
    featured: true,
    categories: ['Temples & Shrines', 'Monolithic Sculptures', 'Royal Architecture', 'Water Architecture'],
    accessibility: {
      seniorRating: 'moderate',
      seniorLabel: 'Moderate (Buggy-Friendly Core)',
      wheelchairAccess: 'partial',
      wheelchairNote: 'Battery-operated electric buggies run at Vijaya Vittala Temple; wheelchairs are available at the Vittala & Virupaksha ticket counters. Flat lawns at Royal Centre; Virupaksha & Hemakuta have stone thresholds.',
      restAndShade: 'Shaded pillared mandapas inside temples and benches near Lotus Mahal; visit 6:30–10:30 AM or after 4:00 PM to avoid hot granite slabs.',
      medicalSupport: 'Kamalapura Primary Health Centre (~4 km) & Hospet hospitals and 24-hour pharmacies/medical stores (~12 km).',
      seniorPackageTip: 'Book a private cab between zones + electric buggy at Vittala Temple to keep walking minimal.'
    }
  },
  {
    id: 'belur',
    slug: 'belur',
    name: 'Belur',
    kannadaName: 'ಬೇಲೂರು',
    region: 'southern',
    regionName: 'Southern Karnataka',
    district: 'Hassan',
    tradition: 'hoysala',
    traditionName: 'Hoysala Dynasty',
    period: '12th Century CE (1117 CE)',
    description: 'The ancient capital of the Hoysala dynasty along the Yagachi River, celebrated for the Chennakeshava Temple featuring microscopic filigree stone carvings, bracket Madanikas, and stellate plinths.',
    stone: 'Chloritic Schist (Soapstone)',
    unesco: true,
    thumbnail: './dest_belur.jpg',
    featured: true,
    categories: ['Temples & Shrines', 'Sculptural Panels', 'Pillars & Mandapas'],
    accessibility: {
      seniorRating: 'high',
      seniorLabel: 'Senior-Friendly',
      wheelchairAccess: 'available',
      wheelchairNote: 'Step-free paved garden approaches and entry ramp into the main courtyard; wheelchairs available near the ASI entry gate. Low steps only at the inner sanctum doorway.',
      restAndShade: 'Shaded stone platforms, courtyard trees, and cool dark interior mandapa ideal for midday breaks.',
      medicalSupport: 'Belur Town Government Hospital and multiple medical stores within 1 km along Main Road.',
      seniorPackageTip: 'Excellent flat-terrain stop for seniors; pair comfortably with Halebidu in a half-day cab trip.'
    }
  },
  {
    id: 'halebidu',
    slug: 'halebidu',
    name: 'Halebidu',
    kannadaName: 'ಹಳೇಬೀಡು',
    region: 'southern',
    regionName: 'Southern Karnataka',
    district: 'Hassan',
    tradition: 'hoysala',
    traditionName: 'Hoysala Dynasty',
    period: '12th Century CE',
    description: 'Historic Dwarasamudra, featuring the twin Hoysaleshwara temple ensemble adorned with over 20,000 horizontal relief friezes depicting epics, mythic beasts, and celestial iconography.',
    stone: 'Chloritic Schist',
    unesco: true,
    thumbnail: './dest_halebidu.jpg',
    featured: false,
    categories: ['Temples & Shrines', 'Decorative Friezes', 'Pillars & Mandapas'],
    accessibility: {
      seniorRating: 'high',
      seniorLabel: 'Senior-Friendly',
      wheelchairAccess: 'available',
      wheelchairNote: 'Level manicured lawns surround the twin Hoysaleshwara temple with gentle stone ramps onto the outer courtyard; wheelchairs available at the ASI museum/ticket desk.',
      restAndShade: 'Wide shady garden paths and seating benches along the Dwarasamudra tank side.',
      medicalSupport: 'Halebidu Community Health Centre & local medical stores within 1 km; major hospitals in Hassan (~31 km).',
      seniorPackageTip: 'Seniors can view all lower narrative friezes from level garden pathways without climbing stairs.'
    }
  },
  {
    id: 'badami',
    slug: 'badami',
    name: 'Badami',
    kannadaName: 'ಬಾದಾಮಿ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    district: 'Bagalkot',
    tradition: 'chalukya',
    traditionName: 'Badami Chalukyas',
    period: '6th–8th Century CE',
    description: 'Ancient Vatapi carved into red sandstone cliffs surrounding the sacred Agastya Lake, known for four magnificent rock-cut cave temples dedicated to Shiva, Vishnu, and the Jain Tirthankaras.',
    stone: 'Red Sandstone',
    unesco: false,
    thumbnail: './dest_badami.jpg',
    featured: true,
    categories: ['Rock-Cut Caves', 'Structural Temples', 'Fortifications'],
    accessibility: {
      seniorRating: 'challenging',
      seniorLabel: 'Steep Cliff Stairs (Caves)',
      wheelchairAccess: 'limited',
      wheelchairNote: 'Caves 1–4 require climbing steep uneven sandstone flights; Cave 1 is accessible with moderate effort while upper caves are steep. The lakeside Bhutanatha Temple road and Archaeological Museum are largely flat.',
      restAndShade: 'Shaded rock verandahs inside each cave with stone ledges for resting; morning visits strongly recommended.',
      medicalSupport: 'Badami Taluk Hospital and town medical stores/pharmacies ~1.5 km from the caves.',
      seniorPackageTip: 'Seniors with knee/mobility limits can enjoy Cave 1, the museum, and lakeside Bhutanatha views while skipping Caves 3–4.'
    }
  },
  {
    id: 'pattadakal',
    slug: 'pattadakal',
    name: 'Pattadakal',
    kannadaName: 'ಪಟ್ಟದಕಲ್ಲು',
    region: 'northern',
    regionName: 'Northern Karnataka',
    district: 'Bagalkot',
    tradition: 'chalukya',
    traditionName: 'Badami Chalukyas',
    period: '7th–8th Century CE',
    description: 'The royal coronation sanctuary on the banks of the Malaprabha River, recognized as a UNESCO World Heritage site for its unique harmonious synthesis of southern Dravidian and northern Nagara architectural forms.',
    stone: 'Sandstone Masonry',
    unesco: true,
    thumbnail: './dest_pattadakal.jpg',
    featured: false,
    categories: ['Dravidian Forms', 'Nagara Forms', 'Coronation Temples'],
    accessibility: {
      seniorRating: 'high',
      seniorLabel: 'Senior-Friendly',
      wheelchairAccess: 'available',
      wheelchairNote: 'One of northern Karnataka’s easiest sites for seniors: flat, barrier-free paved garden paths weave around all ten temples with gentle ramps and wheelchairs at the ASI entrance.',
      restAndShade: 'Benches beneath neem and tamarind trees along the Malaprabha riverbank courtyard.',
      medicalSupport: 'Local clinics in Pattadakal village; Badami Taluk Hospital & pharmacies ~22 km away.',
      seniorPackageTip: 'Ideal centerpiece for senior packages visiting northern Karnataka without steep climbs.'
    }
  },
  {
    id: 'aihole',
    slug: 'aihole',
    name: 'Aihole',
    kannadaName: 'ಐಹೊಳೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    district: 'Bagalkot',
    tradition: 'chalukya',
    traditionName: 'Early Chalukyas',
    period: '5th–12th Century CE',
    description: 'Acknowledged as the cradle of Indian temple architecture, hosting over 120 historic structural and rock-cut shrines showcasing the evolutionary transitions of medieval Indian temple designs.',
    stone: 'Sandstone & Laterite',
    unesco: false,
    thumbnail: './dest_aihole.jpg',
    featured: false,
    categories: ['Early Structural Shrines', 'Rock-Cut Caves', 'Jain Architecture'],
    accessibility: {
      seniorRating: 'high',
      seniorLabel: 'Senior-Friendly (Main Complex)',
      wheelchairAccess: 'partial',
      wheelchairNote: 'The Durga Temple garden complex, Lad Khan shrine, and ASI museum sit on flat lawn terrain suitable for wheelchairs/walkers. Avoid the hilltop Meguti Temple climb if stairs are difficult.',
      restAndShade: 'Tree-lined central lawns and shaded stone mandapa halls inside the main enclosure.',
      medicalSupport: 'Aihole Primary Health Centre & pharmacies in village center; Ilkal & Badami hospitals (~18–35 km).',
      seniorPackageTip: 'Keep the visit inside the flat Durga Temple & Lad Khan compound for an effortless senior experience.'
    }
  },
  {
    id: 'somanathapura',
    slug: 'somanathapura',
    name: 'Somanathapura',
    kannadaName: 'ಸೋಮನಾಥಪುರ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    district: 'Mysuru',
    tradition: 'hoysala',
    traditionName: 'Hoysala Dynasty',
    period: '13th Century CE (1268 CE)',
    description: 'Home to the pristine trikuta (three-sanctum) Prasanna Chennakeshava Temple standing on a symmetrical 16-pointed star platform on the banks of the Kaveri River.',
    stone: 'Chloritic Schist',
    unesco: true,
    thumbnail: './dest_somanathapura.jpg',
    featured: false,
    categories: ['Temples & Shrines', 'Star-Shaped Plinths', 'Outer Wall Sculptures'],
    accessibility: {
      seniorRating: 'high',
      seniorLabel: 'Senior-Friendly',
      wheelchairAccess: 'available',
      wheelchairNote: 'Compact, peaceful, and completely flat walled garden courtyard; wheelchair ramps reach the outer lawn so seniors can admire all three towers and friezes comfortably.',
      restAndShade: 'Quiet shaded garden lawns and cool stone mandapa benches.',
      medicalSupport: 'Local medical stores in Somanathapura/Bannur (~2–6 km); full hospitals in Mysuru (~35 km).',
      seniorPackageTip: 'Less crowded than Belur and compact enough for a relaxed 60-minute senior stop.'
    }
  },
  {
    id: 'mysuru',
    slug: 'mysuru',
    name: 'Mysuru (Mysore)',
    kannadaName: 'ಮೈಸೂರು',
    region: 'southern',
    regionName: 'Southern Karnataka',
    district: 'Mysuru',
    tradition: 'wadiyar',
    traditionName: 'Mysore Wadiyars',
    period: '14th–20th Century CE',
    description: 'The royal cultural capital of Karnataka, celebrated for the Indo-Saracenic masterpiece Amba Vilas Palace, royal heritage courts, and sacred shrines atop Chamundi Hill.',
    stone: 'Granite & Soapstone',
    unesco: false,
    thumbnail: './dest_mysuru.jpg',
    featured: true,
    categories: ['Royal Palaces', 'Civic Architecture', 'Sacred Shrines'],
    accessibility: {
      seniorRating: 'high',
      seniorLabel: 'Senior-Friendly',
      wheelchairAccess: 'available',
      wheelchairNote: 'Amba Vilas Palace provides free wheelchairs at the Varaha/South gate, paved pathways, ramps, and lift access for senior and mobility-impaired visitors. Chamundi Hill has direct road access to the temple gate.',
      restAndShade: 'Seating benches across the palace grounds, shaded galleries, and wheelchair-friendly museum corridors.',
      medicalSupport: 'K.R. Hospital, Apollo BGS, JSS Hospital, and 24-hour medical stores right in Mysuru city center (~1–4 km).',
      seniorPackageTip: 'Top senior-friendly base in Karnataka with full medical infrastructure, lifts, and smooth city transfers.'
    }
  },
  {
    id: 'vijayapura',
    slug: 'vijayapura',
    name: 'Vijayapura (Bijapur)',
    kannadaName: 'ವಿಜಯಪುರ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    district: 'Vijayapura',
    tradition: 'deccan-sultanate',
    traditionName: 'Deccan Sultanates',
    period: '15th–17th Century CE',
    description: 'The monumental bastion of the Adil Shahi dynasty, famed for Gol Gumbaz—possessing one of the world’s largest unsupported masonry domes and acoustic whispering galleries.',
    stone: 'Basalt & Mortar',
    unesco: false,
    thumbnail: './dest_bijapur.jpg',
    featured: false,
    categories: ['Domes & Mausoleums', 'Acoustic Architecture', 'Fortifications'],
    accessibility: {
      seniorRating: 'moderate',
      seniorLabel: 'Moderate (Ground Level OK)',
      wheelchairAccess: 'partial',
      wheelchairNote: 'Ground floor mausoleum chamber, museum, and landscaped gardens are flat and wheelchair accessible. However, reaching the upper Whispering Gallery requires climbing ~120+ narrow spiral stone stairs.',
      restAndShade: 'Wide shady garden lawns, benches, and cool vaulted ground chamber.',
      medicalSupport: 'Vijayapura District Hospital, BLDE Hospital, and numerous medical stores within 2 km.',
      seniorPackageTip: 'Seniors can comfortably explore the vast ground hall, gardens, and Ibrahim Rauza without climbing the spiral tower.'
    }
  },
  {
    id: 'bidar',
    slug: 'bidar',
    name: 'Bidar',
    kannadaName: 'ಬೀದರ್',
    region: 'northern',
    regionName: 'Northern Karnataka',
    district: 'Bidar',
    tradition: 'deccan-sultanate',
    traditionName: 'Bahmani & Barid Shahi',
    period: '15th–16th Century CE',
    description: 'The historic plateau citadel featuring the triple-moated Bidar Fort, Mahmud Gawan Islamic Madrasa, and exquisite Persian tilework at Rangin Mahal.',
    stone: 'Red Laterite & Inlay',
    unesco: false,
    thumbnail: './dest_bidar.jpg',
    featured: false,
    categories: ['Fortifications', 'Islamic Madrasas', 'Tile & Wood Inlay'],
    accessibility: {
      seniorRating: 'moderate',
      seniorLabel: 'Moderate (Vehicle Access)',
      wheelchairAccess: 'partial',
      wheelchairNote: 'Vehicles can drive right into the main Bidar Fort plateau near Solah Khamba Mosque and Rangin Mahal; courtyards are mostly level though uneven basalt cobbles occur near gates.',
      restAndShade: 'Shaded arches inside the fort palaces and cool underground karez/garden lawns.',
      medicalSupport: 'Bidar Institute of Medical Sciences (BRIMS) & city pharmacies within 2–3 km.',
      seniorPackageTip: 'Use a private car inside the fort plateau to avoid walking long distances in the sun.'
    }
  },
  {
    id: 'shravanabelagola',
    slug: 'shravanabelagola',
    name: 'Shravanabelagola',
    kannadaName: 'ಶ್ರವಣಬೆಳಗೊಳ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    district: 'Hassan',
    tradition: 'ganga-jain',
    traditionName: 'Western Ganga Dynasty',
    period: '10th Century CE (981 CE)',
    description: 'A preeminent Jain pilgrimage hill sanctuary housing the colossal 57-foot free-standing monolithic statue of Gommateshwara (Bahubali) chiseled from a single grey granite tor atop Vindhyagiri.',
    stone: 'Grey Granite Monolith',
    unesco: false,
    thumbnail: './dest_shravanabelagola.jpg',
    featured: false,
    categories: ['Monolithic Sculptures', 'Jain Basadis', 'Hill Sanctuaries'],
    accessibility: {
      seniorRating: 'challenging',
      seniorLabel: 'Steep Climb (~650 Steps)',
      wheelchairAccess: 'limited',
      wheelchairNote: 'Reaching the Gommateshwara monolith atop Vindhyagiri requires climbing ~650+ barefoot granite steps. Traditional carried palanquins (doli) are available for hire at the base for elderly visitors; ground-level basadis are flat.',
      restAndShade: 'Resting mandapas spaced along the stairway; carry socks for hot granite steps and climb before 8:30 AM.',
      medicalSupport: 'Shravanabelagola Primary Health Centre & pharmacies near the base bus stand; Channarayapatna hospitals (~13 km).',
      seniorPackageTip: 'Include doli carrier buffer in senior packages or admire the monument from Chandragiri/base basadis.'
    }
  },
  {
    id: 'srirangapatna',
    slug: 'srirangapatna',
    name: 'Srirangapatna',
    kannadaName: 'ಶ್ರೀರಂಗಪಟ್ಟಣ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    district: 'Mandya',
    tradition: 'wadiyar',
    traditionName: 'Vijayanagara & Mysore Era',
    period: '9th–18th Century CE',
    description: 'An island fortress surrounded by the Kaveri River, housing the ancient Sri Ranganathaswamy Temple, Tipu Sultan’s Dariya Daulat Bagh teak palace, and historic riverside battlements.',
    stone: 'Granite & Teakwood',
    unesco: false,
    thumbnail: './dest_srirangapatna.jpg',
    featured: false,
    categories: ['Island Fortifications', 'River Temples', 'Summer Palaces'],
    accessibility: {
      seniorRating: 'high',
      seniorLabel: 'Senior-Friendly',
      wheelchairAccess: 'available',
      wheelchairNote: 'Daria Daulat Bagh sits inside level landscaped gardens with wide paved walkways and ramp entry to the teakwood ground verandah. Sri Ranganathaswamy Temple courtyard is mostly flat.',
      restAndShade: 'Lush riverside garden shade at Daria Daulat Bagh and covered temple prakara corridors.',
      medicalSupport: 'Srirangapatna Taluk Hospital & medical stores within 1.5 km; full Mysuru hospitals ~18 km away.',
      seniorPackageTip: 'Easy 2–3 hour flat cultural excursion paired seamlessly with Mysuru.'
    }
  },
  {
    id: 'sringeri',
    slug: 'sringeri',
    name: 'Sringeri',
    kannadaName: 'ಶೃಂಗೇರಿ',
    region: 'central',
    regionName: 'Central Karnataka',
    district: 'Chikkamagaluru',
    tradition: 'vijayanagara',
    traditionName: 'Vijayanagara & Hoysala Heritage',
    period: '14th Century CE (1338–1357 CE)',
    description: 'Set along the gentle Tunga River in the Western Ghats foothills, Sringeri houses the 14th-century Vidyashankara Stone Temple—a rare architectural bridge uniting Hoysala stellate plinths with early Vijayanagara pillared halls and twelve zodiac (Rashi) columns.',
    stone: 'Granite & Schist',
    unesco: false,
    thumbnail: './dest_sringeri.jpg',
    featured: false,
    categories: ['Temples & Shrines', 'Astronomical Pillars', 'River Sanctuaries'],
    accessibility: {
      seniorRating: 'high',
      seniorLabel: 'Senior-Friendly',
      wheelchairAccess: 'available',
      wheelchairNote: 'Paved temple courtyard approaches and gentle stone walkways around the Vidyashankara Temple prakara; wheelchairs available via the Matha visitor office near the main gateway.',
      restAndShade: 'Shaded riverside pavilions along the Tunga River, courtyard benches, and cool pillared interior mandapa.',
      medicalSupport: 'Sringeri Taluk Government Hospital & Sharada Dhanvantari Hospital plus local medical stores within 1.5 km.',
      seniorPackageTip: 'Flat riverside temple precinct ideal for relaxed morning walks paired cleanly with Belur and Halebidu.'
    }
  },
  {
    id: 'murudeshwar',
    slug: 'murudeshwar',
    name: 'Murudeshwar',
    kannadaName: 'ಮುರುಡೇಶ್ವರ',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    district: 'Uttara Kannada',
    tradition: 'vijayanagara',
    traditionName: 'Coastal Dravidian Heritage',
    period: '16th–21st Century CE',
    description: 'Perched dramatically on the Kanduka Giri peninsula jutting into the Arabian Sea, Murudeshwar pairs an ancient coastal Shiva shrine with a towering 20-story Dravidian Raja Gopuram and a monumental oceanfront sculpture of Lord Shiva.',
    stone: 'Granite, Laterite & Sculpted Stucco',
    unesco: false,
    thumbnail: './dest_murudeshwar.jpg',
    featured: false,
    categories: ['Temples & Shrines', 'Coastal Sanctuaries', 'Monolithic Sculptures'],
    accessibility: {
      seniorRating: 'high',
      seniorLabel: 'Senior-Friendly (Lift & Promenade)',
      wheelchairAccess: 'available',
      wheelchairNote: 'Paved coastal promenade and gentle approach ramps serve the lower courtyard and Shiva statue terrace; an elevator inside the 20-story Raja Gopuram carries visitors to the upper viewing gallery.',
      restAndShade: 'Shaded coastal mandapas, oceanfront stone benches, and sheltered seating along the temple walkway.',
      medicalSupport: 'RNS Hospital Murudeshwar (~1 km) and Bhatkal Taluk Government Hospital (~16 km).',
      seniorPackageTip: 'Use the Gopuram elevator for panoramic Arabian Sea views without climbing stairs.'
    }
  }
];

export const MONUMENTS = [
  // AVAILABLE 3D MODELS
  {
    id: 'hampi-stone-chariot',
    slug: 'stone-chariot',
    name: 'Stone Chariot of Vittala',
    kannadaName: 'ಕಲ್ಲಿನ ರಥ',
    destinationSlug: 'hampi',
    destinationName: 'Hampi',
    category: 'Temples & Shrines',
    tradition: 'Vijayanagara Empire',
    period: '16th Century CE (King Krishnadevaraya)',
    description: 'Consecrated inside the sacred enclosure of the Vijaya Vittala Temple, this iconic stone chariot is dedicated to Garuda, the vahana (mount) of Lord Vishnu. While appearing monolithic, it is built from individually carved granite slabs fitted with concealed mortise-and-tenon interlocking joints.',
    thumbnail: './chariot_thumb.jpg',
    modelStatus: 'available',
    modelAssetPath: './hampistonechariot.glb',
    points: [
      { title: 'Rotating Granite Wheels', text: 'The four stone wheels originally turned freely on stone axles prior to modern preservation stabilization.' },
      { title: 'Concealed Interlocking Joints', text: 'Constructed from carved granite slabs bonded using mortise-and-tenon stone joinery without lime mortar.' },
      { title: 'Elephant Guardians', text: 'Two carved stone elephants flank the ramp, relocated during historical restoration to replace stone horses.' },
      { title: 'Dravidian Shikhara Remnants', text: 'A brick-and-stucco Dravidian tower originally crested the upper sanctum prior to the late 19th century.' }
    ]
  },
  {
    id: 'belur-chennakeshava',
    slug: 'chennakeshava-temple',
    name: 'Chennakeshava Temple',
    kannadaName: 'ಚನ್ನಕೇಶವ ದೇವಾಲಯ',
    destinationSlug: 'belur',
    destinationName: 'Belur',
    category: 'Temples & Shrines',
    tradition: 'Hoysala Dynasty',
    period: '12th Century CE (1117 CE)',
    description: 'Commissioned by Hoysala King Vishnuvardhana to commemorate a landmark military victory, this star-shaped temple is the pinnacle of soapstone filigree. Forty-two carved Madanika (bracket celestial maiden) figures adorn the roof eaves, each chiseled with microscopic lace-like anatomical precision.',
    thumbnail: './dest_belur.jpg',
    modelStatus: 'available',
    modelAssetPath: './chennakeshava.glb',
    points: [
      { title: 'Stellate Jagati Platform', text: 'The temple rests upon a 32-cornered star-shaped platform providing an elevated circumambulatory path.' },
      { title: 'Chloritic Schist Medium', text: 'Sculpted from green soapstone that remained pliant underground and hardened upon ambient sun exposure.' },
      { title: 'Madanika Bracket Figures', text: 'Masterpieces depicting celestial dancers, musicians, and huntresses with undercut stone filigree jewelry.' },
      { title: 'Horizontal Narrative Friezes', text: 'Continuous horizontal tiers around the basement portraying processions of elephants, lions, and horses.' }
    ]
  },
  {
    id: 'hampi-lakshmi-narasimha',
    slug: 'lakshmi-narasimha',
    name: 'Monolithic Lakshmi Narasimha',
    kannadaName: 'ಉಗ್ರ ನರಸಿಂಹ ವಿಗ್ರಹ',
    destinationSlug: 'hampi',
    destinationName: 'Hampi',
    category: 'Monolithic Sculptures',
    tradition: 'Vijayanagara Empire',
    period: '1528 CE (King Krishnadevaraya)',
    description: 'A colossal 6.7-meter monolithic statue sculpted in situ from a single natural granite boulder. Lord Narasimha sits in Utkutikasana with bulging eyes and fierce countenance beneath the protective canopy of the seven-headed serpent Adisesha.',
    thumbnail: './narasimha_thumb.jpg',
    modelStatus: 'available',
    modelAssetPath: './Narasimhaswamy.glb',
    points: [
      { title: 'Seven-Headed Adisesha Canopy', text: 'The serpent hoods fan out over the deity like a protective royal umbrella carved in unbroken stone.' },
      { title: 'Yoga-Patta Meditation Strap', text: 'A carved stone band supports the crossed knees in deep yogic equilibrium.' },
      { title: 'Monolithic Bedrock Scale', text: 'Chiseled directly from a natural granite tor without additional foundation stones or mortar joints.' },
      { title: 'Ugra Narasimha Iconography', text: 'Portrays the fierce lion avatar of Vishnu with protruding fangs, wide celestial gaze, and ornate crown.' }
    ]
  },
  {
    id: 'hampi-virupaksha',
    slug: 'virupaksha-temple',
    name: 'Virupaksha Temple Complex',
    kannadaName: 'ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯ',
    destinationSlug: 'hampi',
    destinationName: 'Hampi',
    category: 'Temples & Shrines',
    tradition: 'Vijayanagara Empire',
    period: '7th–16th Century CE',
    description: 'The oldest active shrine in Hampi, dedicated to Lord Shiva as Virupaksha, crowned by a soaring 50-meter eastern Raya Gopura overlooking the historic Hampi Bazaar and Tungabhadra waters.',
    thumbnail: './temple_thumb.jpg',
    modelStatus: 'available',
    modelAssetPath: './virupaksha.glb',
    points: [
      { title: 'Eastern Raya Gopura', text: 'A towering nine-tiered 50-meter brick-and-stucco gateway anchoring the monumental temple bazaar axis.' },
      { title: 'Pin-Hole Inversion Chamber', text: 'A natural camera obscura aperture inside the inner prakara projects the inverted shadow of the main gopura onto the sanctum wall.' },
      { title: 'Ranga Mandapa Ceiling Murals', text: '16th-century polychrome fresco paintings illustrating the Mahabharata, Ramayana, and royal processions of Vidyaranya.' },
      { title: 'Tungabhadra Sacred Tank & Axis', text: 'Aligned axially with the Manmatha Honda bathing tank and Hampi’s granite river ghats.' }
    ]
  },
  {
    id: 'sringeri-vidyashankara',
    slug: 'vidyashankara-temple',
    name: 'Vidyashankara Stone Temple',
    kannadaName: 'ವಿದ್ಯಾಶಂಕರ ದೇವಾಲಯ',
    destinationSlug: 'sringeri',
    destinationName: 'Sringeri',
    category: 'Temples & Shrines',
    tradition: 'Vijayanagara & Hoysala',
    period: '14th Century CE (1338–1357 CE)',
    description: 'Constructed on a raised apsidal-stellate stone terrace overlooking the Tunga River, the Vidyashankara Temple fuses Hoysala sculptural friezes with early Vijayanagara granite engineering and twelve solar zodiac pillars.',
    thumbnail: './dest_sringeri.jpg',
    modelStatus: 'available',
    modelAssetPath: './Sringeri-Stone-Temple.glb',
    points: [
      { title: 'Twelve Zodiac (Rashi) Pillars', text: 'Twelve carved mandapa columns engraved with astrological signs catch direct morning sunlight sequentially each solar month.' },
      { title: 'Hoysala–Vijayanagara Transition', text: 'Combines an elevated star-like molded jagati platform and animal friezes with bold Dravidian granite shikhara proportions.' },
      { title: 'Dual-Apsidal Garbhagriha', text: 'Features curved chariot-back exterior walls housing niches for Brahma, Vishnu, Maheshwara, Durga, and Vidyashankara.' },
      { title: 'Six Ceremonial Doorways', text: 'Entered via three stepped stone porches adorned with monolithic balustrade yalis and carved lotus ceilings.' }
    ]
  },
  {
    id: 'vijayapura-gol-gumbaz',
    slug: 'gol-gumbaz',
    name: 'Gol Gumbaz (Whispering Gallery)',
    kannadaName: 'ಗೋಲ್ ಗುಂಬಜ್',
    destinationSlug: 'vijayapura',
    destinationName: 'Vijayapura',
    category: 'Domes & Mausoleums',
    tradition: 'Deccan Sultanates',
    period: '1656 CE (Muhammad Adil Shah)',
    description: 'The monumental mausoleum of Sultan Muhammad Adil Shah, boasting an unsupported hemispherical dome 44 meters in diameter and an extraordinary acoustic whispering gallery.',
    thumbnail: './dest_bijapur.jpg',
    modelStatus: 'available',
    modelAssetPath: './golgumbazz.glb',
    points: [
      { title: 'Acoustic Whispering Gallery', text: 'Even the faintest whisper at one corner reflects repeatedly across the vast internal circumference.' },
      { title: 'Unsupported Masonry Dome', text: 'One of the largest hemispherical domes ever built without intermediate pillars or steel reinforcement.' },
      { title: 'Four Corner Octagonal Towers', text: 'Multi-story minarets housing internal spiral staircases leading to the upper whispering gallery.' },
      { title: 'Basalt & Mortar Construction', text: 'Constructed from dark basalt stone bonded with high-tensile lime mortar by master Deccan engineers.' }
    ]
  },
  {
    id: 'shravanabelagola-bahubali',
    slug: 'gommateshwara-monolith',
    name: 'Gommateshwara (Bahubali) Monolith',
    kannadaName: 'ಗೊಮ್ಮಟೇಶ್ವರ ಬಾಹುಬಲಿ',
    destinationSlug: 'shravanabelagola',
    destinationName: 'Shravanabelagola',
    category: 'Monolithic Sculptures',
    tradition: 'Western Ganga Dynasty',
    period: '981 CE (Chavundaraya)',
    description: 'A 57-foot free-standing monolithic statue sculpted from fine grey granite atop Vindhyagiri hill, celebrated worldwide for the Mahamastakabhisheka festival.',
    thumbnail: './dest_shravanabelagola.jpg',
    modelStatus: 'available',
    modelAssetPath: './gomteshwar.glb',
    points: [
      { title: 'Kayotsarga Meditative Posture', text: 'Stands in motionless absolute detachment symbolizing victory over earthly desires and ego.' },
      { title: 'Creeper Vine & Ant Hill Motifs', text: 'Vines entwine around the legs and anthills rise beside the feet reflecting decades of unbroken meditation.' },
      { title: 'Monolithic Granite Tor', text: 'Chiseled in situ from the top of Vindhyagiri granite hill as a single colossal sculpture.' },
      { title: 'Mahamastakabhisheka Rituals', text: 'Anointed once every 12 years with sacred milk, saffron, turmeric, and sandalwood paste from scaffolding above.' }
    ]
  },

  {
    id: 'hampi-lotus-mahal',
    slug: 'lotus-mahal',
    name: 'Lotus Mahal & Zenana Enclosure',
    kannadaName: 'ಕಮಲ ಮಹಲ್',
    destinationSlug: 'hampi',
    destinationName: 'Hampi',
    category: 'Royal Architecture',
    tradition: 'Vijayanagara Empire',
    period: '16th Century CE',
    description: 'A secular royal pavilion synthesizing Indo-Islamic cusped archways with stepped temple-tower pyramidal roofs and recessed multi-tiered eaves resembling an unfurled lotus flower.',
    thumbnail: './dest_hampi.jpg',
    modelStatus: 'available',
    modelAssetPath: './lotus.glb',
    points: [
      { title: 'Syncretic Indo-Islamic Pavilion', text: 'Fuses multi-lobed Bahmani-style cusped arches on the ground arcades with stepped Dravidian pyramidal sikharas above.' },
      { title: 'Passive Cooling Geometry', text: 'Terracotta channels inside thick lime-plastered masonry and open breezy cross-bays cooled royal visitors naturally.' },
      { title: 'Nine Lotus-Inspired Towers', text: 'A central lofty tiered dome surrounded by eight symmetrical corner spires creates the distinctive blooming lotus profile.' },
      { title: 'Stucco Plaster Finials', text: 'Lime mortar pilasters and scalloped medallions preserve intricate foliate and geometric Vijayanagara court detailing.' }
    ]
  },
  {
    id: 'pattadakal-virupaksha',
    slug: 'pattadakal-virupaksha',
    name: 'Virupaksha Temple (Lokeshwara)',
    kannadaName: 'ಪಟ್ಟದಕಲ್ಲು ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯ',
    destinationSlug: 'pattadakal',
    destinationName: 'Pattadakal',
    category: 'Dravidian Forms',
    tradition: 'Badami Chalukyas',
    period: '8th Century CE (c. 740 CE)',
    description: 'Commissioned by Queen Lokamahadevi to celebrate King Vikramaditya II’s victory, this grand sandstone shrine represents the peak of southern Dravida vimana architecture at UNESCO-listed Pattadakal.',
    thumbnail: './dest_pattadakal.jpg',
    modelStatus: 'available',
    modelAssetPath: './pattadakal.glb',
    points: [
      { title: 'Three-Tiered Dravida Vimana', text: 'Crowned with stepped Kuta and Shala miniature shrine motifs culminating in a square crowning dome over the sanctum.' },
      { title: 'Inscribed Master Architects', text: 'Eastern gateway epigraphs honor master architects Gundan Anivaritachari and Sarvasiddhi Achari for royal temple engineering.' },
      { title: 'Narrative Pillar Sculptures', text: 'Eighteen monolithic sandstone pillars inside the assembly hall carve scenes from the Ramayana, Mahabharata, and Panchatantra.' },
      { title: 'Axially Aligned Nandi Pavilion', text: 'A separate four-pillared pavilion shelters a monolithic sandstone bull facing straight into the eastern temple doorway.' }
    ]
  },
  {
    id: 'mysuru-palace',
    slug: 'mysore-palace',
    name: 'Amba Vilas Palace (Mysore Palace)',
    kannadaName: 'ಮೈಸೂರು ಅರಮನೆ',
    destinationSlug: 'mysuru',
    destinationName: 'Mysuru',
    category: 'Royal Palaces',
    tradition: 'Mysore Wadiyars',
    period: '1912 CE (Designed by Henry Irwin)',
    description: 'A world-famous three-story grey granite and pink marble palace crowned with gilded domes and a 145-foot five-story central tower, harmonizing Hindu, Muslim, Rajput, and Gothic architectural styles.',
    thumbnail: './dest_mysuru.jpg',
    modelStatus: 'available',
    modelAssetPath: './mysorepalace.glb',
    points: [
      { title: 'Indo-Saracenic Architectural Fusion', text: 'Blends cusped stone colonnades, Rajput jharokha balconies, onion domes, and symmetrical European classical proportions.' },
      { title: '145-Foot Golden Shikhara Tower', text: 'The five-tiered central tower crowned with a gilded dome anchors the monumental ceremonial facade facing the eastern forecourt.' },
      { title: 'Gombe Thotti & Durbar Hall', text: 'Monumental open ceremonial balconies and colonnaded halls framed the historic royal Dasara processions.' },
      { title: 'Granite & Pink Marble Masonry', text: 'Constructed using local Mysuru grey granite accented with carved pink marble domes and ceremonial arches.' }
    ]
  },
  {
    id: 'bidar-hazrat-chaukhandi',
    slug: 'hazrat-khalil-ullah-chaukhandi',
    name: 'Chaukhandi of Hazrat Khalil Ullah',
    kannadaName: 'ಹಜರತ್ ಖಲೀಲ್ ಉಲ್ಲಾ ಚೌಖಂಡಿ',
    destinationSlug: 'bidar',
    destinationName: 'Bidar',
    category: 'Domes & Mausoleums',
    tradition: 'Bahmani Sultanate',
    period: '15th Century CE (c. 1440 CE)',
    description: 'Standing atop the Ashtoor plateau outside Bidar Fort, the monumental Chaukhandi tomb of Sufi scholar Hazrat Khalil Ullah Butshikan showcases massive pointed Bahmani arches, octagonal-hexagonal masonry geometry, and carved basalt calligraphy.',
    thumbnail: './dest_bidar.jpg',
    modelStatus: 'available',
    modelAssetPath: './hazarath.glb',
    points: [
      { title: 'Octagonal–Hexagonal Tomb Chamber', text: 'A rare multi-faceted stone sanctuary enclosed within a grand double-tiered arched perimeter screen overlooking the valley.' },
      { title: 'Tughluq & Persian Arch Profiles', text: 'Features deep pointed ogee arches inlaid with carved black basalt borders and glazed tilework motifs.' },
      { title: 'Calligraphic Tughra Bands', text: 'Carved stone panels over the main gateway carry classic Kufic and Thuluth inscriptions executed by Bahmani master calligraphers.' },
      { title: 'Elevated Garden Plinth', text: 'Raised high on a dressed laterite and trap-stone platform commanding views across the royal Ashtoor necropolis.' }
    ]
  },
  {
    id: 'srirangapatna-ranganathaswamy',
    slug: 'ranganathaswamy-temple',
    name: 'Sri Ranganathaswamy Temple Gopuram',
    kannadaName: 'ಶ್ರೀ ರಂಗನಾಥಸ್ವಾಮಿ ದೇವಾಲಯ',
    destinationSlug: 'srirangapatna',
    destinationName: 'Srirangapatna',
    category: 'River Temples',
    tradition: 'Vijayanagara & Mysore Era',
    period: '9th–16th Century CE',
    description: 'Anchoring the western apex of the Kaveri river-island fortress at Srirangapatna, this revered Adi Ranga sanctuary rises behind a sculpted multi-tiered Rajagopuram gateway and sprawling granite prakara courtyards.',
    thumbnail: './dest_srirangapatna.jpg',
    modelStatus: 'available',
    modelAssetPath: './srirangapatna.glb',
    points: [
      { title: 'Multi-Tiered Rajagopuram Gateway', text: 'A soaring Vijayanagara-period entrance tower adorned with layered guardian pavilions, stucco niches, and vaulted barrel crest.' },
      { title: 'Pancharanga Kshetra Sanctuary', text: 'Celebrated as Adi Ranga—the first of the sacred island temples of Lord Ranganatha along the Kaveri River.' },
      { title: '24-Pillared Chaturvimshati Mandapa', text: 'Granite courtyard halls bear intricately sculpted Hoysala and Vijayanagara columns representing the 24 forms of Vishnu.' },
      { title: 'Island Citadel Context', text: 'Built originally by Western Ganga rulers and expanded continuously by Hoysala, Vijayanagara, and Mysore Wadiyar patrons.' }
    ]
  },
  {
    id: 'murudeshwar-temple',
    slug: 'murudeshwar-temple',
    name: 'Murudeshwar Temple & Raja Gopuram',
    kannadaName: 'ಮುರುಡೇಶ್ವರ ದೇವಾಲಯ ಮತ್ತು ರಾಜಗೋಪುರ',
    destinationSlug: 'murudeshwar',
    destinationName: 'Murudeshwar',
    category: 'Temples & Shrines',
    tradition: 'Coastal Dravidian Heritage',
    period: 'Ancient Sanctuary • 2008 CE Raja Gopuram',
    description: 'Rising above the Arabian Sea on the Kanduka Giri headland in Uttara Kannada, the Murudeshwar Temple ensemble unites an ancient coastal Shiva sanctum with a 237-foot, 20-story Chalukya–Kadamba–Dravidian inspired Raja Gopuram flanked by twin stone elephants.',
    thumbnail: './dest_murudeshwar.jpg',
    modelStatus: 'available',
    modelAssetPath: './murudu.glb',
    points: [
      { title: 'Kanduka Giri Peninsula Setting', text: 'Surrounded on three sides by the Arabian Sea, anchoring Karnataka’s Uttara Kannada coastal pilgrimage corridor.' },
      { title: '20-Story Dravidian Raja Gopuram', text: 'Towering 237 feet (72 m) with ornate multi-tiered stucco niches, kalashas, and twin life-size elephant guardians at the gateway.' },
      { title: 'Monumental Oceanfront Shiva', text: 'A 123-foot seated sculpture of Lord Shiva crowns the coastal hillock directly behind the sanctum axis.' },
      { title: 'Ancient Mrideshwara Sanctum', text: 'Rooted in the Gokarna Atmalinga legend where the sacred Mridesha Linga rests inside the coastal shrine.' }
    ]
  },

  // COMING SOON MONUMENTS (REAL KARNATAKA SITES, LABELED CLEARLY)
  {
    id: 'badami-cave-1',
    slug: 'badami-cave-1',
    name: 'Badami Cave Temple 1 (Nataraja)',
    kannadaName: 'ಬಾದಾಮಿ ಗುಹೆ ೧',
    destinationSlug: 'badami',
    destinationName: 'Badami',
    category: 'Rock-Cut Caves',
    tradition: 'Badami Chalukyas',
    period: '6th Century CE (c. 578 CE)',
    description: 'The lowest of the four rock-cut sanctuaries chiseled into the red sandstone cliff, famous for the 18-armed dancing Shiva Nataraja demonstrating 81 classical Bharatanatyam mudras.',
    thumbnail: './dest_badami.jpg',
    modelStatus: 'coming-soon',
    modelAssetPath: null,
    points: [
      { title: '18-Armed Nataraja Relief', text: 'Carved with extraordinary geometric rhythm so that any pair of hands forms a complete classical dance mudra.' }
    ]
  },
  {
    id: 'badami-cave-3',
    slug: 'badami-cave-3',
    name: 'Badami Cave Temple 3 (Vishnu)',
    kannadaName: 'ಬಾದಾಮಿ ಗುಹೆ ೩',
    destinationSlug: 'badami',
    destinationName: 'Badami',
    category: 'Rock-Cut Caves',
    tradition: 'Badami Chalukyas',
    period: '578 CE (Dated Inscription of Mangalesha)',
    description: 'The largest and most intricately sculpted cave temple at Badami, bearing an authentic dated Old Kannada inscription of Chalukya King Mangalesha.',
    thumbnail: './dest_badami.jpg',
    modelStatus: 'coming-soon',
    modelAssetPath: null,
    points: [
      { title: 'Anantasayana Relief', text: 'Monumental relief of Vishnu reclining on Adisesha with celestial attendants.' }
    ]
  },
  {
    id: 'aihole-durga',
    slug: 'durga-temple',
    name: 'Apsidal Durga Temple',
    kannadaName: 'ದುರ್ಗಾ ದೇವಾಲಯ',
    destinationSlug: 'aihole',
    destinationName: 'Aihole',
    category: 'Early Structural Shrines',
    tradition: 'Early Chalukyas',
    period: '7th–8th Century CE',
    description: 'A celebrated temple exhibiting a rare semi-circular apsidal (Gajaprishtha / elephant-back) plan, surrounded by an open pillared circumambulatory verandah.',
    thumbnail: './dest_aihole.jpg',
    modelStatus: 'coming-soon',
    modelAssetPath: null,
    points: [
      { title: 'Apsidal Peristyle Verandah', text: 'Peristyle colonnade wrapping around the curved sanctum with intricate narrative bracket carvings.' }
    ]
  },
  {
    id: 'halebidu-hoysaleshwara',
    slug: 'hoysaleshwara-temple',
    name: 'Hoysaleshwara Twin Temple',
    kannadaName: 'ಹೊಯ್ಸಳೇಶ್ವರ ದೇವಾಲಯ',
    destinationSlug: 'halebidu',
    destinationName: 'Halebidu',
    category: 'Temples & Shrines',
    tradition: 'Hoysala Dynasty',
    period: '12th Century CE',
    description: 'A twin-shrine Dvikuta temple dedicated to Shiva, featuring thousands of continuous horizontal friezes depicting epics, mythic beasts, and celestial musicians.',
    thumbnail: './dest_halebidu.jpg',
    modelStatus: 'coming-soon',
    modelAssetPath: null,
    points: [
      { title: 'Continuous Epic Friezes', text: 'Tiers of elephants (stability), lions (courage), horses (speed), and floral vines (beauty).' }
    ]
  }
];

// Helper functions for data lookups
export function getDestination(slug) {
  return DESTINATIONS.find(d => d.slug === slug || d.id === slug) || null;
}

export function getMonument(destSlug, monumentSlug) {
  return MONUMENTS.find(m => m.destinationSlug === destSlug && m.slug === monumentSlug) || null;
}

export function getMonumentsForDestination(destSlug) {
  return MONUMENTS.filter(m => m.destinationSlug === destSlug);
}

export function getAllAvailableMonuments() {
  return MONUMENTS.filter(m => m.modelStatus === 'available');
}

// ============================================================================
// SENIOR-FRIENDLY CARE MATRIX & AREA EMERGENCY HELPLINES
// ============================================================================
export const SENIOR_FOOD_PREFERENCES = [
  { id: 'no-preference', label: 'No specific preference' },
  { id: 'pure-veg-soft', label: 'Pure Veg · Soft & Low-Spice' },
  { id: 'jain', label: 'Jain Food (No Onion/Garlic)' },
  { id: 'diabetic-friendly', label: 'Diabetic-Friendly · Low Sugar' },
  { id: 'south-indian-homestyle', label: 'South Indian Home-Style' },
  { id: 'non-veg-protein', label: 'Includes Non-Veg / High-Protein' }
];

export const UNIVERSAL_EMERGENCY_HELPLINES = [
  { label: 'National Emergency (Police / Fire / Medical)', number: '112', tel: '112' },
  { label: '24×7 Emergency Ambulance', number: '108', tel: '108' },
  { label: 'Police Control Room', number: '100', tel: '100' },
  { label: 'Senior Citizen Elderline (8 AM–8 PM)', number: '14567', tel: '14567' },
  { label: 'Karnataka Health Helpline (24×7)', number: '104', tel: '104' },
  { label: 'Fire & Rescue', number: '101', tel: '101' },
  { label: 'Karnataka Tourism Assistance', number: '+91-80-2235-2828', tel: '+918022352828' }
];

const FACILITY_STATUS_LABELS = {
  available: 'Available',
  partial: 'Partial',
  not_available: 'Not Available'
};

export const DESTINATION_SENIOR_SUPPORT = {
  hampi: {
    areaName: 'Hampi & Hosapete (Vijayanagara District)',
    facilities: {
      guideHelper: { status: 'available', note: 'Authorized ASI/KSTDC guides & electric-buggy helpers at Vijaya Vittala & Virupaksha gates.' },
      wheelchair: { status: 'partial', note: 'Wheelchairs & electric buggies at Vittala (1 km approach) and wheelchairs at Virupaksha; stone thresholds at shrines.' },
      restingSpots: { status: 'available', note: 'Shaded stone mandapas, Vittala bazaar shelters, and benches around Lotus Mahal & Royal Enclosure.' },
      comfortSpots: { status: 'available', note: 'ASI washrooms and drinking-water kiosks at Vittala parking, Virupaksha Bazaar, and Lotus Mahal gate.' },
      medicalHelp: { status: 'available', note: 'Kamalapura PHC (~4 km); Govt. General Hospital & 24-hour pharmacies in Hosapete (~12 km).' }
    },
    food: {
      'no-preference': { status: 'available', note: 'Vegetarian, South Indian thalis, and multi-cuisine cafes in Kamalapura, Hampi Bazaar & Hosapete.' },
      'pure-veg-soft': { status: 'available', note: 'Steamed idli, pongal, and mild curd rice readily available in Kamalapura & Hosapete hotels.' },
      'jain': { status: 'partial', note: 'Limited in Kamalapura village; best arranged at Hosapete town Jain eateries or pre-requested with resort kitchens.' },
      'diabetic-friendly': { status: 'available', note: 'Ragi mudde, jowar bhakri, millet/plain dosas, and tender coconut widely served along Hosapete–Kamalapura road.' },
      'south-indian-homestyle': { status: 'available', note: 'Traditional North & South Karnataka vegetarian meals served fresh across Kamalapura & Hosapete.' },
      'non-veg-protein': { status: 'available', note: 'Egg, chicken, and grilled dishes available in Hosapete city (~12 km) and select Kamalapura resorts (no non-veg near Virupaksha temple lane).' }
    },
    helplines: [
      { label: 'Vijayanagara District Police Control Room', number: '08394-200202', tel: '08394200202' },
      { label: 'Govt. General Hospital, Hosapete', number: '08394-230429', tel: '08394230429' },
      { label: 'District Hospital, Ballari (Backup)', number: '08392-275255', tel: '08392275255' }
    ]
  },
  belur: {
    areaName: 'Belur (Hassan District)',
    facilities: {
      guideHelper: { status: 'available', note: 'Licensed heritage guides stationed at the Chennakeshava main eastern gopuram entrance.' },
      wheelchair: { status: 'available', note: 'Flat paved courtyard walkways and gentle entry ramp; wheelchairs available near the ASI gate.' },
      restingSpots: { status: 'available', note: 'Cool interior stone mandapa platforms, courtyard shade trees, and benches around the prakara.' },
      comfortSpots: { status: 'available', note: 'Public restrooms and RO drinking water near the Temple Road entrance & parking plaza.' },
      medicalHelp: { status: 'available', note: 'Belur Taluk General Hospital & multiple pharmacies within 1 km on Main Road.' }
    },
    food: {
      'no-preference': { status: 'available', note: 'Clean family dining halls & KSTDC Hotel Mayura along Temple Road.' },
      'pure-veg-soft': { status: 'available', note: 'Soft idli, bisibelebath (ask for mild), and curd rice easily found opposite the temple complex.' },
      'jain': { status: 'partial', note: 'Pure veg without onion/garlic can be pre-requested at larger Belur hotels or Hassan (~38 km).' },
      'diabetic-friendly': { status: 'available', note: 'Ragi roti, plain set dosa, and fresh buttermilk available at Hassan–Belur family restaurants.' },
      'south-indian-homestyle': { status: 'available', note: 'Authentic Malnad & Old Mysuru vegetarian meals readily served within walking distance of the temple.' },
      'non-veg-protein': { status: 'partial', note: 'Temple square eateries are strictly vegetarian; non-veg hotels sit along the highway ~1.5 km out or in Hassan.' }
    },
    helplines: [
      { label: 'Hassan District Police Control Room', number: '08172-268845', tel: '08172268845' },
      { label: 'Belur Health / Local Control Line', number: '08177-222444', tel: '08177222444' },
      { label: 'Hassan District Hospital (HIMS)', number: '08172-231699', tel: '08172231699' }
    ]
  },
  halebidu: {
    areaName: 'Halebidu (Hassan District)',
    facilities: {
      guideHelper: { status: 'available', note: 'ASI-recognized guides available at the Hoysaleshwara ticket & museum entrance.' },
      wheelchair: { status: 'available', note: 'Level manicured lawns and gentle stone ramps reach the outer platform; wheelchairs at the ASI desk.' },
      restingSpots: { status: 'available', note: 'Shaded lawn benches overlooking Dwarasamudra tank and covered outer porticoes.' },
      comfortSpots: { status: 'available', note: 'Drinking water station and ASI restroom block located at the main garden entrance.' },
      medicalHelp: { status: 'available', note: 'Halebidu Community Health Centre & pharmacies within 1 km; major hospitals in Belur (17 km) & Hassan (31 km).' }
    },
    food: {
      'no-preference': { status: 'available', note: 'KSTDC Mayura Shantala restaurant and simple vegetarian eateries near the gate.' },
      'pure-veg-soft': { status: 'available', note: 'Simple soft South Indian tiffins and rice meals at Mayura & temple road darshinis.' },
      'jain': { status: 'partial', note: 'Limited village choice; request no-onion/garlic prep ahead at Hotel Mayura or dine in Belur/Hassan.' },
      'diabetic-friendly': { status: 'partial', note: 'Basic idli/roti and buttermilk available; carry packed snacks between Belur and Halebidu.' },
      'south-indian-homestyle': { status: 'available', note: 'Simple home-style rice, rasam, and vegetable palya available near the temple entrance.' },
      'non-veg-protein': { status: 'partial', note: 'Immediate temple area is mostly vegetarian; broader protein/non-veg options available in Belur or Hassan.' }
    },
    helplines: [
      { label: 'Hassan District Police Control Room', number: '08172-268845', tel: '08172268845' },
      { label: 'Hassan District Hospital (HIMS)', number: '08172-231699', tel: '08172231699' },
      { label: 'Belur Local Admin / Hospital Desk', number: '08177-222444', tel: '08177222444' }
    ]
  },
  badami: {
    areaName: 'Badami (Bagalkot District)',
    facilities: {
      guideHelper: { status: 'available', note: 'Authorized Badami heritage guides available at the cave entrance courtyard.' },
      wheelchair: { status: 'not_available', note: 'Caves 1–4 involve 100–250+ steep sandstone stairs with no wheelchair ramps (lakeside Bhutanatha road & Museum are flat).' },
      restingSpots: { status: 'partial', note: 'Shaded rock verandahs inside each cave level, though stair climbs between tiers have steep gradients.' },
      comfortSpots: { status: 'partial', note: 'Washrooms & water stalls are at the lower parking plaza only—none inside the upper cliff caves.' },
      medicalHelp: { status: 'available', note: 'Badami Taluk Hospital and town pharmacies ~1.5 km from the caves; Bagalkot District Hospital ~40 km.' }
    },
    food: {
      'no-preference': { status: 'available', note: 'North Karnataka vegetarian meals and hotel dining along Badami Station Road & resort corridor.' },
      'pure-veg-soft': { status: 'available', note: 'Plain rice, dal, curd, and soft chapati available at heritage resorts and KSTDC Mayura.' },
      'jain': { status: 'partial', note: 'Best arranged in advance with Badami resorts or Bagalkot town; rural dhabas use onion/garlic liberally.' },
      'diabetic-friendly': { status: 'available', note: 'Traditional North Karnataka jowar bhakri, sprout salads, and buttermilk are staples in Badami.' },
      'south-indian-homestyle': { status: 'available', note: 'Fresh breakfast idli/upma and simple meals available near Badami bus stand & Mayura hotel.' },
      'non-veg-protein': { status: 'partial', note: 'Available at select highway/town restaurants and resorts, though many town khanavalis are pure veg.' }
    },
    helplines: [
      { label: 'Bagalkot District Police Control Room', number: '08354-235079', tel: '08354235079' },
      { label: 'Bagalkot District Hospital', number: '08354-235091', tel: '08354235091' }
    ]
  },
  pattadakal: {
    areaName: 'Pattadakal (Bagalkot District)',
    facilities: {
      guideHelper: { status: 'available', note: 'ASI-licensed local guides and site map desk inside the main complex entrance.' },
      wheelchair: { status: 'available', note: 'Wide, completely flat paved pathways weave past all 10 temples with gentle entry ramps & gate wheelchairs.' },
      restingSpots: { status: 'available', note: 'Shaded benches beneath old neem/tamarind trees and cool stone mandapas near Virupaksha Temple.' },
      comfortSpots: { status: 'available', note: 'Well-kept ASI restrooms and drinking-water taps right inside the entrance lawn plaza.' },
      medicalHelp: { status: 'partial', note: 'Village primary clinic locally; Taluk Hospital & full medical stores are in Badami (~22 km).' }
    },
    food: {
      'no-preference': { status: 'partial', note: 'Light snacks, tea & tender coconut outside the gate; full sit-down lunch best planned in Badami (22 km).' },
      'pure-veg-soft': { status: 'partial', note: 'Simple refreshments at gate kiosks; schedule full low-spice lunch back in Badami or Aihole.' },
      'jain': { status: 'not_available', note: 'No dedicated Jain kitchens at Pattadakal village; carry packed food or dine at Badami hotel.' },
      'diabetic-friendly': { status: 'partial', note: 'Fresh fruit and buttermilk kiosks outside gate; pack balanced snacks for the ~2 hr excursion.' },
      'south-indian-homestyle': { status: 'partial', note: 'Small village snacks only near temple gate; full meals ~22 km away in Badami.' },
      'non-veg-protein': { status: 'not_available', note: 'Only light vegetarian snacks near the monument; non-veg meals available in Badami/Ilkal towns.' }
    },
    helplines: [
      { label: 'Bagalkot District Police Control Room', number: '08354-235079', tel: '08354235079' },
      { label: 'Bagalkot District Hospital', number: '08354-235091', tel: '08354235091' }
    ]
  },
  aihole: {
    areaName: 'Aihole (Bagalkot District)',
    facilities: {
      guideHelper: { status: 'partial', note: 'Official guides at Durga Temple entrance; minimal staff at scattered village shrines.' },
      wheelchair: { status: 'partial', note: 'Durga Temple & Lad Khan lawn compound is flat and wheelchair-friendly; skip hilltop Meguti steps.' },
      restingSpots: { status: 'available', note: 'Tree-shaded lawns, museum verandah seating, and Durga Temple ambulatory gallery.' },
      comfortSpots: { status: 'available', note: 'Restrooms and water points inside the main Durga Temple & ASI Museum enclosure.' },
      medicalHelp: { status: 'partial', note: 'Aihole village PHC nearby; larger hospitals & pharmacies in Ilkal (~18 km) or Badami (~35 km).' }
    },
    food: {
      'no-preference': { status: 'partial', note: 'KSTDC Mayura Yatri Nivas & simple village khanavalis near the main Durga complex.' },
      'pure-veg-soft': { status: 'partial', note: 'Basic dal-rice and soft rotis at Mayura Yatri Nivas; inform kitchen early for very mild spice.' },
      'jain': { status: 'not_available', note: 'No dedicated Jain eateries in Aihole village; arrange packed lunch from your Badami stay.' },
      'diabetic-friendly': { status: 'partial', note: 'Jowar bhakri and local vegetable sides available at village khanavalis.' },
      'south-indian-homestyle': { status: 'partial', note: 'Simple home-cooked North/South Karnataka veg thalis near the bus stand.' },
      'non-veg-protein': { status: 'not_available', note: 'Village eateries around the heritage precinct are vegetarian; nearest options in Ilkal/Badami.' }
    },
    helplines: [
      { label: 'Bagalkot District Police Control Room', number: '08354-235079', tel: '08354235079' },
      { label: 'Bagalkot District Hospital', number: '08354-235091', tel: '08354235091' }
    ]
  },
  somanathapura: {
    areaName: 'Somanathapura (Mysuru District)',
    facilities: {
      guideHelper: { status: 'available', note: 'Authorized ASI guides available at the Chennakeshava ticket gate.' },
      wheelchair: { status: 'available', note: 'Compact, completely flat walled lawn courtyard with entry ramps.' },
      restingSpots: { status: 'available', note: 'Quiet shaded stone benches along the courtyard perimeter and cool inner mandapa.' },
      comfortSpots: { status: 'available', note: 'Clean washrooms and drinking water outside the main gate near parking.' },
      medicalHelp: { status: 'partial', note: 'Medical stores in Bannur (~6 km); full hospitals 35 km away in Mysuru.' }
    },
    food: {
      'no-preference': { status: 'partial', note: 'Tender coconut & snacks outside gate; full sit-down meals in Bannur (~6 km) or Mysuru (~35 km).' },
      'pure-veg-soft': { status: 'partial', note: 'Light village snacks on-site; plan soft South Indian lunch in Bannur or Mysuru.' },
      'jain': { status: 'not_available', note: 'Not available in Somanathapura village; dine in Mysuru city before or after this 1-hour stop.' },
      'diabetic-friendly': { status: 'partial', note: 'Fresh coconut water on-site; full low-sugar/millet meal options in Mysuru.' },
      'south-indian-homestyle': { status: 'partial', note: 'Small tiffin shops in Bannur (~6 km) and authentic eateries in Mysuru.' },
      'non-veg-protein': { status: 'partial', note: 'No major non-veg dining in the immediate village; full variety in Mysuru city.' }
    },
    helplines: [
      { label: 'Mysuru District Police Control Room', number: '0821-2418339', tel: '08212418339' },
      { label: 'Mysuru District Hospital', number: '0821-2517555', tel: '08212517555' },
      { label: 'K.R. Hospital, Mysuru', number: '0821-2526202', tel: '08212526202' }
    ]
  },
  mysuru: {
    areaName: 'Mysuru City (Mysuru District)',
    facilities: {
      guideHelper: { status: 'available', note: 'Official guides, audio sets & wheelchair attendants at Amba Vilas Palace & museums.' },
      wheelchair: { status: 'available', note: 'Free wheelchairs at Palace Varaha/South gate, paved ramps & interior elevator access.' },
      restingSpots: { status: 'available', note: 'Seating benches throughout palace gardens, museum halls & Brindavan/heritage parks.' },
      comfortSpots: { status: 'available', note: 'Accessible washrooms, RO water kiosks & shaded waiting pavilions across major city sites.' },
      medicalHelp: { status: 'available', note: 'Multi-specialty hospitals (K.R., Apollo BGS, JSS) & 24h medical stores within 1–4 km.' }
    },
    food: {
      'no-preference': { status: 'available', note: 'Wide choice of heritage cafes, iconic Udupi halls, and multi-cuisine city dining.' },
      'pure-veg-soft': { status: 'available', note: 'Soft idli, rava dosa, set dosa, and mild curd/bisi-bele meals across Mysuru darshinis.' },
      'jain': { status: 'available', note: 'Dedicated Jain bhojanalayas & pure-veg restaurants near Devaraja Market & Kuvempunagar.' },
      'diabetic-friendly': { status: 'available', note: 'Millet thalis, ragi mudde, plain dosas, and sugar-free menu options widely available.' },
      'south-indian-homestyle': { status: 'available', note: 'Renowned Old Mysuru vegetarian dining halls serve fresh home-style lunch & tiffin.' },
      'non-veg-protein': { status: 'available', note: 'Full non-veg & high-protein South Indian/continental restaurants across Mysuru city.' }
    },
    helplines: [
      { label: 'Mysuru Police Control Room', number: '0821-2418339', tel: '08212418339' },
      { label: 'Mysuru City Police Backup', number: '0821-2418612', tel: '08212418612' },
      { label: 'K.R. Hospital, Mysuru', number: '0821-2526202', tel: '08212526202' },
      { label: 'Mysuru District Hospital', number: '0821-2517555', tel: '08212517555' }
    ]
  },
  vijayapura: {
    areaName: 'Vijayapura / Bijapur (Vijayapura District)',
    facilities: {
      guideHelper: { status: 'available', note: 'ASI-licensed heritage guides stationed at Gol Gumbaz and Ibrahim Rauza gates.' },
      wheelchair: { status: 'partial', note: 'Ground chamber, museum & gardens are flat/wheelchair-friendly; upper Whispering Gallery (~120+ spiral stairs) is NOT wheelchair accessible.' },
      restingSpots: { status: 'available', note: 'Wide shady park lawns, benches & cool ground-floor vaulted chamber.' },
      comfortSpots: { status: 'available', note: 'Restrooms and drinking water counters inside Gol Gumbaz garden & museum area.' },
      medicalHelp: { status: 'available', note: 'Vijayapura District Hospital, BLDE Hospital & 24h city pharmacies within 2–3 km.' }
    },
    food: {
      'no-preference': { status: 'available', note: 'Both North Karnataka vegetarian khanavalis and Deccan/Mughlai restaurants in city center.' },
      'pure-veg-soft': { status: 'available', note: 'Mild dal-khichdi, curd rice & soft phulka meals near Station Road & MG Road.' },
      'jain': { status: 'available', note: 'Jain-friendly pure-veg hotels and thali restaurants near central Vijayapura.' },
      'diabetic-friendly': { status: 'available', note: 'Jowar roti, bajra bhakri, and light vegetable curries are local staples.' },
      'south-indian-homestyle': { status: 'available', note: 'Udupi-style South Indian breakfast/lunch hotels operate along Station Road.' },
      'non-veg-protein': { status: 'available', note: 'Traditional Deccan meat/chicken dishes and egg preparations widely available in city center.' }
    },
    helplines: [
      { label: 'Vijayapura Police Control Room', number: '08352-250751', tel: '08352250751' },
      { label: 'District Hospital, Vijayapura', number: '08352-270009', tel: '08352270009' }
    ]
  },
  bidar: {
    areaName: 'Bidar (Bidar District)',
    facilities: {
      guideHelper: { status: 'partial', note: 'Official guides at Bidar Fort gate & Guru Nanak Jhira; pre-arrange car guide for outskirt tombs.' },
      wheelchair: { status: 'partial', note: 'Cars can enter the Bidar Fort plateau near Rangin Mahal; uneven cobbles/thresholds at gates & Madrasa steps.' },
      restingSpots: { status: 'available', note: 'Shaded palace arches inside Fort, garden trees & Guru Nanak Jhira covered halls.' },
      comfortSpots: { status: 'partial', note: 'Restrooms & water available at Fort museum, Gurudwara complex & town center; absent at Ashtur tombs.' },
      medicalHelp: { status: 'available', note: 'Government District Hospital (BRIMS) & pharmacies within 2–3 km.' }
    },
    food: {
      'no-preference': { status: 'available', note: 'Pure-veg hotels, Gurudwara Langar hall, and Deccan cuisine across Bidar city.' },
      'pure-veg-soft': { status: 'available', note: 'Mild dal, roti & rice at city veg hotels or free sattvic meals at Guru Nanak Jhira Langar.' },
      'jain': { status: 'partial', note: 'Few dedicated Jain kitchens; specify no-onion/garlic at central Bidar pure-veg restaurants.' },
      'diabetic-friendly': { status: 'available', note: 'Jowar bhakri, plain dal, and mild vegetable sides widely served in Bidar.' },
      'south-indian-homestyle': { status: 'available', note: 'South Indian breakfast tiffins & thalis near Ambedkar Circle & Station Road.' },
      'non-veg-protein': { status: 'available', note: 'Bidar is famous for Bidari & Deccan non-veg curries and grilled protein dishes.' }
    },
    helplines: [
      { label: 'Bidar District Police Control Room', number: '08482-226704', tel: '08482226704' },
      { label: 'Govt. District Hospital, Bidar', number: '08482-220744', tel: '08482220744' }
    ]
  },
  shravanabelagola: {
    areaName: 'Shravanabelagola (Hassan District)',
    facilities: {
      guideHelper: { status: 'available', note: 'Palanquin (doli) bearers/helpers & local heritage guides available at the Vindhyagiri hill base.' },
      wheelchair: { status: 'not_available', note: 'Vindhyagiri hill has ~650+ barefoot granite steps (no wheelchair route; hire a doli or visit flat base basadis).' },
      restingSpots: { status: 'available', note: 'Stone resting mandapas placed along the stairway intervals and shaded base courtyards.' },
      comfortSpots: { status: 'partial', note: 'Washrooms & water stations at the Jain Matt / base bus stand; minimal stops halfway up the hill.' },
      medicalHelp: { status: 'partial', note: 'Primary Health Centre & pharmacies near base town; hospitals in Channarayapatna (~13 km) or Hassan.' }
    },
    food: {
      'no-preference': { status: 'available', note: 'Wholesome pure vegetarian & Jain meals served at Jain Matt Bhojanalaya & base eateries.' },
      'pure-veg-soft': { status: 'available', note: 'Mild soft idli, kichdi & sattvic temple-town meals right at the hill base.' },
      'jain': { status: 'available', note: 'One of Karnataka’s finest hubs for authentic Jain food (strictly no onion/garlic/root veg options).' },
      'diabetic-friendly': { status: 'available', note: 'Steamed idli, ragi preparations, and mild vegetable curries at Yatri Nivas dining halls.' },
      'south-indian-homestyle': { status: 'available', note: 'Clean, affordable home-style vegetarian tiffins near the main tank and bus stand.' },
      'non-veg-protein': { status: 'not_available', note: 'Sacred Jain pilgrimage town: eateries in Shravanabelagola are strictly vegetarian only.' }
    },
    helplines: [
      { label: 'Hassan District Police Control Room', number: '08172-268845', tel: '08172268845' },
      { label: 'Hassan District Hospital (HIMS)', number: '08172-231699', tel: '08172231699' }
    ]
  },
  srirangapatna: {
    areaName: 'Srirangapatna (Mandya District)',
    facilities: {
      guideHelper: { status: 'available', note: 'Official guides at Daria Daulat Bagh palace garden and Ranganathaswamy Temple.' },
      wheelchair: { status: 'available', note: 'Flat landscaped lawns and ramp entry to Daria Daulat Bagh verandah; level temple courtyard.' },
      restingSpots: { status: 'available', note: 'Shaded garden benches along the Kaveri island park & covered temple corridors.' },
      comfortSpots: { status: 'available', note: 'ASI restrooms and drinking-water points inside Daria Daulat Bagh gardens & near temple gate.' },
      medicalHelp: { status: 'available', note: 'Srirangapatna Taluk Hospital (~1.5 km); full tertiary hospitals 18 km away in Mysuru.' }
    },
    food: {
      'no-preference': { status: 'available', note: 'Highway Udupi hotels, riverside resorts & quick Mysuru city access (~20–25 min).' },
      'pure-veg-soft': { status: 'available', note: 'Mild idli, pongal & curd rice at Srirangapatna highway darshinis and Mysuru.' },
      'jain': { status: 'partial', note: 'Limited right on the island; best planned 20 minutes away in Mysuru city.' },
      'diabetic-friendly': { status: 'available', note: 'Ragi mudde, plain dosa & fresh tender coconut along the Mysuru–Mandya corridor.' },
      'south-indian-homestyle': { status: 'available', note: 'Traditional vegetarian meals near Ranganathaswamy Temple road & highway stops.' },
      'non-veg-protein': { status: 'available', note: 'Riverside restaurants and Mysuru road eateries offer egg/chicken/fish options.' }
    },
    helplines: [
      { label: 'Mandya District Police Control Room', number: '08232-224888', tel: '08232224888' },
      { label: 'Mandya District Admin / Helpline', number: '08232-224600', tel: '08232224600' },
      { label: 'K.R. Hospital, Mysuru (~18 km)', number: '0821-2526202', tel: '08212526202' }
    ]
  },
  sringeri: {
    areaName: 'Sringeri (Chikkamagaluru District)',
    facilities: {
      guideHelper: { status: 'available', note: 'Matha visitor information office & traditional guides near Vidyashankara courtyard.' },
      wheelchair: { status: 'available', note: 'Paved riverside approaches and gentle stone walkways; wheelchairs via the Matha visitor office.' },
      restingSpots: { status: 'available', note: 'Shaded Tunga riverside ghat pavilions, stone benches & cool temple mandapas.' },
      comfortSpots: { status: 'available', note: 'Clean washrooms, RO water stations & Sri Sharada Matha dining hall on-site.' },
      medicalHelp: { status: 'available', note: 'Sringeri Government Hospital & Sharada Dhanvantari Hospital within 1.5 km.' }
    },
    food: {
      'no-preference': { status: 'available', note: 'Wholesome Malnad vegetarian dining & temple Anna Prasada right along Bharathi Street.' },
      'pure-veg-soft': { status: 'available', note: 'Mild sattvic rice, rasam, payasam & soft idli ideal for sensitive digestion.' },
      'jain': { status: 'partial', note: 'Temple Anna Prasada is pure sattvic veg (confirm onion/garlic rules at Bharathi Street hotels).' },
      'diabetic-friendly': { status: 'available', note: 'Red/brown Matta rice options, simple rasam, leafy greens & buttermilk available locally.' },
      'south-indian-homestyle': { status: 'available', note: 'Authentic Malnad home-style vegetarian food along Bharathi Street & Matha campus.' },
      'non-veg-protein': { status: 'not_available', note: 'Sringeri temple town core is strictly pure vegetarian; non-veg is only outside town limits.' }
    },
    helplines: [
      { label: 'Chikkamagaluru Police Control Room', number: '08262-237100', tel: '08262237100' },
      { label: 'Government Hospital, Sringeri', number: '08265-251122', tel: '08265251122' },
      { label: 'Chikkamagaluru District Hospital', number: '08262-231163', tel: '08262231163' }
    ]
  },
  murudeshwar: {
    areaName: 'Murudeshwar (Uttara Kannada District)',
    facilities: {
      guideHelper: { status: 'available', note: 'Temple information counter & coastal tour guides near the main Raja Gopuram entrance.' },
      wheelchair: { status: 'available', note: 'Paved coastal promenade, ramp access across outer courtyard, and elevator inside the 20-story Raja Gopuram.' },
      restingSpots: { status: 'available', note: 'Shaded sea-breeze pavilions, temple benches, and covered galleries around Kanduka Giri hillock.' },
      comfortSpots: { status: 'available', note: 'Public washrooms, drinking-water stations, and Prasada hall along the temple complex approach.' },
      medicalHelp: { status: 'available', note: 'RNS Hospital Murudeshwar (~1 km) & Bhatkal Taluk Hospital (~16 km).' }
    },
    food: {
      'no-preference': { status: 'available', note: 'Coastal vegetarian Udupi halls, temple Anna Prasada, and seafood dining along Beach Road.' },
      'pure-veg-soft': { status: 'available', note: 'Steamed idli, neer dosa, mild rasam-rice, and sattvic temple Anna Prasada right beside the temple.' },
      'jain': { status: 'partial', note: 'Pure sattvic temple meals available; request no-onion/garlic prep at RNS/Naveen coastal hotels.' },
      'diabetic-friendly': { status: 'available', note: 'Plain neer dosa, red matta rice, fresh tender coconut, and steamed coastal vegetables.' },
      'south-indian-homestyle': { status: 'available', note: 'Traditional Uttara Kannada & Udupi vegetarian meals widely served near the Gopuram plaza.' },
      'non-veg-protein': { status: 'available', note: 'Fresh coastal fish curries and high-protein meals served along Murudeshwar Beach Road outside the temple precinct.' }
    },
    helplines: [
      { label: 'Uttara Kannada Police Control Room', number: '08382-226550', tel: '08382226550' },
      { label: 'Bhatkal Taluk Govt. Hospital (~16 km)', number: '08385-226242', tel: '08385226242' },
      { label: 'Karwar District Hospital', number: '08382-226344', tel: '08382226344' }
    ]
  }
};

DESTINATIONS.forEach((dest) => {
  const support = DESTINATION_SENIOR_SUPPORT[dest.slug];
  if (support) {
    dest.accessibility = {
      ...(dest.accessibility || {}),
      seniorFacilities: support.facilities,
      foodSupport: support.food
    };
    dest.emergencyHelplines = {
      areaName: support.areaName,
      districtNumbers: support.helplines,
      universalNumbers: UNIVERSAL_EMERGENCY_HELPLINES
    };
  }
});

function formatFacilityItem(key, title, entry) {
  const status = entry?.status || 'partial';
  return {
    key,
    title,
    status,
    statusLabel: FACILITY_STATUS_LABELS[status] || 'Partial',
    note: entry?.note || ''
  };
}

export function evaluateSeniorPlaceFacilities(siteSlug, foodPreferenceId = 'no-preference', placeName = '') {
  const support = DESTINATION_SENIOR_SUPPORT[siteSlug];
  const foodMeta = SENIOR_FOOD_PREFERENCES.find((f) => f.id === foodPreferenceId) || SENIOR_FOOD_PREFERENCES[0];
  const placeLc = String(placeName || '').toLowerCase();

  if (!support) {
    return {
      isCatalogSite: false,
      foodPreferenceLabel: foodMeta.label,
      items: [
        formatFacilityItem('guideHelper', 'Guide / Helper Person', { status: 'partial', note: 'Ask your local hotel desk or district tourist counter to arrange an attendant/guide ahead.' }),
        formatFacilityItem('wheelchair', 'Wheelchair Access', { status: 'partial', note: 'Check step-free drop-off at entry gate before alighting from cab.' }),
        formatFacilityItem('restingSpots', 'Resting Spots', { status: 'partial', note: 'Use shaded roadside seating or cab rest stops between transit legs.' }),
        formatFacilityItem('comfortSpots', 'Comfort Spots (Water & Restrooms)', { status: 'partial', note: 'Prefer KSTDC Mayura / family highway restaurants for clean restrooms & drinking water.' }),
        formatFacilityItem('medicalHelp', 'Medical Help', { status: 'available', note: 'Dial 108 for 24×7 Ambulance or 104 Health Helpline anywhere in Karnataka.' }),
        formatFacilityItem('foodPreference', `Food: ${foodMeta.label}`, { status: 'partial', note: `Confirm ${foodMeta.label} availability with your cab stop or hotel kitchen beforehand.` })
      ]
    };
  }

  // Deep-clone facility templates so stop-level monument nuances can override cleanly
  const f = {
    guideHelper: { ...support.facilities.guideHelper },
    wheelchair: { ...support.facilities.wheelchair },
    restingSpots: { ...support.facilities.restingSpots },
    comfortSpots: { ...support.facilities.comfortSpots },
    medicalHelp: { ...support.facilities.medicalHelp }
  };

  // Stop-specific monument overrides for extra precision
  if (siteSlug === 'badami' && (placeLc.includes('bhutanatha') || placeLc.includes('museum') || placeLc.includes('agastya lake'))) {
    f.wheelchair = { status: 'partial', note: 'Roadside Bhutanatha lakefront & ASI Museum ground floor are relatively flat compared to the steep cliff caves.' };
    f.restingSpots = { status: 'available', note: 'Flat lakeside stone steps and shaded museum verandah seating.' };
  } else if (siteSlug === 'vijayapura' && placeLc.includes('whispering gallery')) {
    f.wheelchair = { status: 'not_available', note: 'Upper Whispering Gallery requires ~120+ narrow spiral stone stairs; remain on the flat ground floor if needed.' };
  } else if (siteSlug === 'vijayapura' && (placeLc.includes('ibrahim rauza') || placeLc.includes('ground'))) {
    f.wheelchair = { status: 'available', note: 'Level landscaped garden pathways and ground chamber entry.' };
  } else if (siteSlug === 'shravanabelagola' && (placeLc.includes('chandragiri') || placeLc.includes('base') || placeLc.includes('jain matt'))) {
    f.wheelchair = { status: 'partial', note: 'Base town Jain Matt and ground paths are flat (Vindhyagiri & Chandragiri hills still require steps/doli).' };
  } else if (siteSlug === 'hampi' && placeLc.includes('vittala')) {
    f.wheelchair = { status: 'available', note: 'Electric battery buggies & wheelchairs run directly from the parking counter to the Vittala gateway.' };
  } else if (siteSlug === 'aihole' && placeLc.includes('meguti')) {
    f.wheelchair = { status: 'not_available', note: 'Meguti Jain Temple sits on a rocky hillock with steep stone steps; stay at the flat Durga complex instead.' };
  }

  const foodEntry = support.food[foodPreferenceId] || support.food['no-preference'];

  return {
    isCatalogSite: true,
    areaName: support.areaName,
    foodPreferenceLabel: foodMeta.label,
    items: [
      formatFacilityItem('guideHelper', 'Guide / Helper Person', f.guideHelper),
      formatFacilityItem('wheelchair', 'Wheelchair Access', f.wheelchair),
      formatFacilityItem('restingSpots', 'Resting Spots', f.restingSpots),
      formatFacilityItem('comfortSpots', 'Comfort Spots (Water & Restrooms)', f.comfortSpots),
      formatFacilityItem('medicalHelp', 'Medical Help', f.medicalHelp),
      formatFacilityItem('foodPreference', `Food: ${foodMeta.label}`, foodEntry)
    ]
  };
}

export function getEmergencyHelplinesForArea(siteSlug) {
  const dest = getDestination(siteSlug);
  const support = DESTINATION_SENIOR_SUPPORT[siteSlug];
  if (!support && !dest) return null;
  return {
    slug: dest?.slug || siteSlug,
    name: dest?.name || siteSlug,
    district: dest?.district || '',
    areaName: support?.areaName || `${dest?.name || siteSlug} (${dest?.district || 'Karnataka'})`,
    districtNumbers: support?.helplines || [],
    universalNumbers: UNIVERSAL_EMERGENCY_HELPLINES
  };
}

export const SENIOR_CARE_NEEDS = [
  { id: 'guideHelper', label: 'Guide / Helper Person' },
  { id: 'wheelchair', label: 'Wheelchair Access' },
  { id: 'restingSpots', label: 'Resting Spots' },
  { id: 'comfortSpots', label: 'Comfort Spots (Water & Restrooms)' },
  { id: 'medicalHelp', label: 'Medical Help Nearby' }
];

// ============================================================================
// ALL 31 OFFICIAL KARNATAKA DISTRICTS FOR EXPLORE KARNATAKA (#/explore)
// ============================================================================
export const KARNATAKA_DISTRICTS = [
  // NORTHERN KARNATAKA (11 DISTRICTS)
  {
    id: 'bagalkot',
    name: 'Bagalkot',
    kannadaName: 'ಬಾಗಲಕೋಟೆ ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Badami & Early Chalukyas',
    period: '5th–12th Century CE',
    tagline: 'Malaprabha valley cradle of Indian temple architecture, rock-cut sandstone caves, and UNESCO-listed Pattadakal.',
    highlights: ['Badami Cave Temples', 'Pattadakal Coronation Sanctuary (UNESCO)', 'Aihole Durga & Lad Khan Shrines', 'Kudalasangama'],
    destinationSlugs: ['badami', 'pattadakal', 'aihole'],
    youtubeVideo: { id: 'pYyiRLUvmZs', title: 'Aihole | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'vijayapura',
    name: 'Vijayapura',
    kannadaName: 'ವಿಜಯಪುರ ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Adil Shahi Deccan Sultanate',
    period: '15th–17th Century CE',
    tagline: 'Monumental Adil Shahi capital celebrated for Gol Gumbaz, unsupported basalt masonry domes, and acoustic architecture.',
    highlights: ['Gol Gumbaz Whispering Gallery', 'Ibrahim Rauza', 'Bara Kaman', 'Jumma Masjid'],
    destinationSlugs: ['vijayapura'],
    youtubeVideo: { id: 'iBImxKOO2sI', title: 'Script Your Adventure | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'bidar',
    name: 'Bidar',
    kannadaName: 'ಬೀದರ್ ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Bahmani & Barid Shahi',
    period: '15th–17th Century CE',
    tagline: 'Laterite plateau citadel combining Persian tilework, medieval Islamic madrasas, and ancient underground karez channels.',
    highlights: ['Bidar Fort & Rangin Mahal', 'Mahmud Gawan Madrasa', 'Chaukhandi of Hazrat Khalil Ullah', 'Ashtoor Royal Tombs'],
    destinationSlugs: ['bidar'],
    youtubeVideo: { id: '1e-aAX-6eGk', title: 'Bidar | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'belagavi',
    name: 'Belagavi',
    kannadaName: 'ಬೆಳಗಾವಿ ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Ratta, Chalukya & Kittur Heritage',
    period: '11th–19th Century CE',
    tagline: 'Gateway to Malnad and the Deccan, famed for later-Chalukya Jain basadis, historic mud-brick forts, and Kittur resistance.',
    highlights: ['Kamal Basadi & Belagavi Fort', 'Kittur Rani Chennamma Fort', 'Halasi Bhoo-Varaha Narasimha', 'Saundatti Yellamma Hill'],
    destinationSlugs: [],
    youtubeVideo: { id: 'ZAjd9Lh1-lA', title: 'Script Your Adventure | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'dharwad',
    name: 'Dharwad',
    kannadaName: 'ಧಾರವಾಡ ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Kalyana Chalukya & Hindustani Music',
    period: '11th–19th Century CE',
    tagline: 'Cultural twin-city region uniting Kalyana Chalukya black-schist shrines with Karnataka’s Hindustani classical legacy.',
    highlights: ['Chandramouleshwara Temple (Unkal)', 'Nuggikeri Hanuman Shrine', 'Amminbhavi Basadi', 'Dharwad Heritage Fort Gate'],
    destinationSlugs: [],
    youtubeVideo: { id: 'iBImxKOO2sI', title: 'Script Your Adventure | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'gadag',
    name: 'Gadag',
    kannadaName: 'ಗದಗ ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Kalyana Chalukya Architecture',
    period: '10th–12th Century CE',
    tagline: 'Dense heartland of ornate soapstone Kalyana Chalukya temples, stepped kalyani tanks, and sculpted torana archways.',
    highlights: ['Trikuteshwara Temple Complex', 'Lakkundi Brahma Jinalaya & Stepped Wells', 'Dambal Doddabasappa', 'Sudi Twin Tower'],
    destinationSlugs: [],
    youtubeVideo: { id: 'SH6yRQJToTY', title: 'Gadag — Land of Art & History | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'haveri',
    name: 'Haveri',
    kannadaName: 'ಹಾವೇರಿ ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Kalyana Chalukya & Dasa Sahitya',
    period: '11th–16th Century CE',
    tagline: 'Riverbank sanctuaries showcasing late-Chalukya open pillared mandapas and birthplace shrines of Haridasa saint-poets.',
    highlights: ['Siddheswara Temple (Haveri)', 'Galageshwara Temple (Galaganatha)', 'Bankapura Nagareshwara', 'Kaginele Kanakadasa Shrine'],
    destinationSlugs: [],
    youtubeVideo: { id: 'Wt7t8_W6510', title: 'Mukteswara Temple, Chaudayyadanapura, Haveri', channel: 'Karnataka Tourism' }
  },
  {
    id: 'kalaburagi',
    name: 'Kalaburagi',
    kannadaName: 'ಕಲಬುರಗಿ ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Mauryan, Rashtrakuta & Bahmani',
    period: '3rd Century BCE – 15th Century CE',
    tagline: 'First capital of the Bahmani Sultanate and ancient Sannati Buddhist center along the Bhima River.',
    highlights: ['Gulbarga Fort & Jama Masjid', 'Haft Gumbaz Mausoleums', 'Khwaja Bande Nawaz Dargah', 'Sannati / Kanaganahalli Stupa'],
    destinationSlugs: [],
    youtubeVideo: { id: '2VItghdKtNg', title: 'Kalyana Karnataka Utsava, Kalaburagi', channel: 'Karnataka Tourism' }
  },
  {
    id: 'koppal',
    name: 'Koppal',
    kannadaName: 'ಕೊಪ್ಪಳ ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Ashokan, Chalukya & Vijayanagara',
    period: '3rd Century BCE – 16th Century CE',
    tagline: 'Northern bank of the Tungabhadra linking Anegundi’s earliest Vijayanagara remains with the Emperor of Temples at Itagi.',
    highlights: ['Itagi Mahadeva Temple', 'Anegundi Heritage Village', 'Kukanur Navalinga Temples', 'Gavimath Ashokan Inscriptions'],
    destinationSlugs: [],
    youtubeVideo: { id: 'XolQR-ByV0Q', title: 'Mahadeva Temple, Itagi | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'raichur',
    name: 'Raichur',
    kannadaName: 'ರಾಯಚೂರು ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Mauryan, Kakatiya & Vijayanagara–Bahmani',
    period: '3rd Century BCE – 16th Century CE',
    tagline: 'Historic Doab between Krishna and Tungabhadra holding Maski’s Ashokan edict naming Devanampiya Ashoka.',
    highlights: ['Raichur Hill Fort', 'Maski Ashokan Rock Edict', 'Mudgal Fort', 'Jaladurga & Narayanpur'],
    destinationSlugs: [],
    youtubeVideo: { id: 'iBImxKOO2sI', title: 'Script Your Adventure | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'yadgir',
    name: 'Yadgir',
    kannadaName: 'ಯಾದಗಿರಿ ಜಿಲ್ಲೆ',
    region: 'northern',
    regionName: 'Northern Karnataka',
    traditionName: 'Yadava & Bahmani Forts',
    period: '12th–16th Century CE',
    tagline: 'Monolithic granite hill-fort district between the Krishna and Bhima rivers with Shorapur Beydar heritage.',
    highlights: ['Yadgir Hill Fort', 'Shorapur (Surpur) Venugopala Swamy', 'Chintanalli Gavi Siddheshwara', 'Wagingera Fort'],
    destinationSlugs: [],
    youtubeVideo: { id: 'iBImxKOO2sI', title: 'Script Your Adventure | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },

  // CENTRAL KARNATAKA (6 DISTRICTS)
  {
    id: 'vijayanagara',
    name: 'Vijayanagara',
    kannadaName: 'ವಿಜಯನಗರ ಜಿಲ್ಲೆ',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Vijayanagara Empire',
    period: '14th–16th Century CE',
    tagline: 'Tungabhadra river basin housing the UNESCO-listed Vijayanagara imperial capital at Hampi.',
    highlights: ['Vijaya Vittala Stone Chariot (UNESCO)', 'Virupaksha Temple Complex', 'Lotus Mahal & Royal Centre', 'Lakshmi Narasimha Monolith'],
    destinationSlugs: ['hampi'],
    youtubeVideo: { id: 'VZNkoWqK7sE', title: 'Hampi, Vijayanagara | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'chikkamagaluru',
    name: 'Chikkamagaluru',
    kannadaName: 'ಚಿಕ್ಕಮಗಳೂರು ಜಿಲ್ಲೆ',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Hoysala & Vijayanagara Heritage',
    period: '12th–14th Century CE',
    tagline: 'Western Ghats foothills overlooking the Tunga River, home to Sringeri’s astronomical Vidyashankara temple and Belavadi.',
    highlights: ['Vidyashankara Stone Temple (Sringeri)', 'Veeranarayana Temple (Belavadi)', 'Amruteshwara Temple (Amruthapura)', 'Ballalarayana Durga'],
    destinationSlugs: ['sringeri'],
    youtubeVideo: { id: 'udaXCdFAHWc', title: 'Chikkamagaluru Highlands | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'ballari',
    name: 'Ballari',
    kannadaName: 'ಬಳ್ಳಾರಿ ಜಿಲ್ಲೆ',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Neolithic, Chalukya & Vijayanagara',
    period: '1500 BCE – 18th Century CE',
    tagline: 'Monolithic granite tor district famous for Ballari’s twin-peaked fort, Sandur temples, and Sangankal megaliths.',
    highlights: ['Ballari Hill Fort (Bala & Kumbara Gudda)', 'Kumaraswamy Temple (Sandur)', 'Kurugodu Temple Complex', 'Sangankal Archaeological Site'],
    destinationSlugs: [],
    youtubeVideo: { id: 'ALT7jCjo4_Q', title: 'Sandur, Ballari | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'chitradurga',
    name: 'Chitradurga',
    kannadaName: 'ಚಿತ್ರದುರ್ಗ ಜಿಲ್ಲೆ',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Nayakas of Chitradurga & Satavahana',
    period: '2nd Century BCE – 18th Century CE',
    tagline: 'Boulder-clad seven-ring stone citadel celebrated for ingenious rainwater reservoirs, secret passages, and Obavva’s valor.',
    highlights: ['Chitradurga Seven-Tiered Fort', 'Hidimbeshwara & Sampige Siddheshwara', 'Chandravalli Cave & Excavations', 'Vani Vilas Sagar'],
    destinationSlugs: [],
    youtubeVideo: { id: 'W_Na5QrHQm4', title: 'Chitradurga Fort | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'davanagere',
    name: 'Davanagere',
    kannadaName: 'ದಾವಣಗೆರೆ ಜಿಲ್ಲೆ',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Hoysala & Kalyana Chalukya',
    period: '11th–13th Century CE',
    tagline: 'Tungabhadra plains hosting the monumental 1224 CE Harihareshwara temple and finely stepped pushkarnis.',
    highlights: ['Harihareshwara Temple (Harihara)', 'Santhebennur Stepped Pushkarni', 'Kalleswara Temple (Bagali)', 'Kondajji & Sulekere'],
    destinationSlugs: [],
    youtubeVideo: { id: 'qRhhftkzaeY', title: 'Santhebennur Pushkarani, Davanagere | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'shivamogga',
    name: 'Shivamogga',
    kannadaName: 'ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆ',
    region: 'central',
    regionName: 'Central Karnataka',
    traditionName: 'Kadamba, Hoysala & Keladi Nayakas',
    period: '4th–18th Century CE',
    tagline: 'Malnad forest corridor spanning ancient Balligavi epigraphs, Keladi-Ikkeri stone craft, and Malnad hilltop forts.',
    highlights: ['Aghoreshwara Temple (Ikkeri)', 'Rameshwara Temple (Keladi)', 'Kedareshwara Temple (Balligavi)', 'Kavaledurga & Nagara Forts'],
    destinationSlugs: [],
    youtubeVideo: { id: 'CMxVCPWFOqU', title: 'Jog Falls, Gerusoppa, Shivamogga | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },

  // SOUTHERN KARNATAKA (11 DISTRICTS)
  {
    id: 'hassan',
    name: 'Hassan',
    kannadaName: 'ಹಾಸನ ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Hoysala & Western Ganga Dynasties',
    period: '10th–13th Century CE',
    tagline: 'Hoysala soapstone filigree temples of Belur & Halebidu paired with the colossal Shravanabelagola Jain monolith.',
    highlights: ['Chennakeshava Temple (Belur, UNESCO)', 'Hoysaleshwara Temple (Halebidu, UNESCO)', 'Gommateshwara Monolith (Shravanabelagola)', 'Manjarabad Star Fort'],
    destinationSlugs: ['belur', 'halebidu', 'shravanabelagola'],
    youtubeVideo: { id: 'k7dcfo9fywY', title: 'Welcome to Belur | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'mysuru',
    name: 'Mysuru',
    kannadaName: 'ಮೈಸೂರು ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Mysore Wadiyars & Hoysala Dynasty',
    period: '13th–20th Century CE',
    tagline: 'Royal Wadiyar palaces, Chamundi Hill heritage, and Kaveri-side Hoysala trikuta temple craftsmanship.',
    highlights: ['Amba Vilas Palace (Mysore Palace)', 'Keshava Temple (Somanathapura, UNESCO)', 'Srikanteshwara Temple (Nanjangud)', 'Chamundeshwari Hill'],
    destinationSlugs: ['mysuru', 'somanathapura'],
    youtubeVideo: { id: 'XoAPvNiMCAg', title: 'Chamundeshwari Temple, Chamundi Hill, Mysuru', channel: 'Karnataka Tourism' }
  },
  {
    id: 'mandya',
    name: 'Mandya',
    kannadaName: 'ಮಂಡ್ಯ ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Ganga, Hoysala, Vijayanagara & Mysore Era',
    period: '9th–18th Century CE',
    tagline: 'Fertile Kaveri valley holding Srirangapatna’s island fortress, Melukote’s hilltop shrines, and Kikkeri Hoysala stonecraft.',
    highlights: ['Sri Ranganathaswamy Temple (Srirangapatna)', 'Daria Daulat Bagh', 'Cheluvanarayana Swamy (Melukote)', 'Brahmeshwara Temple (Kikkeri)'],
    destinationSlugs: ['srirangapatna'],
    youtubeVideo: { id: 'Pb5EUAkd_h8', title: 'Shri Cheluvanarayana Swamy Temple, Melukote', channel: 'Karnataka Tourism' }
  },
  {
    id: 'bengaluru-urban',
    name: 'Bengaluru Urban',
    kannadaName: 'ಬೆಂಗಳೂರು ನಗರ ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Chola, Kempegowda & Mysore Wadiyars',
    period: '10th–20th Century CE',
    tagline: 'State capital preserving Chola copper-plate inscriptions, Kempegowda’s stone watchtowers, and teakwood palace courts.',
    highlights: ['Bangalore Fort & Tipu’s Summer Palace', 'Nandi Bull Temple & Dodda Ganesha', 'Halasuru Someshwara Temple', 'Begur Panchalingeshwara (Oldest Bengaluru Epigraph)'],
    destinationSlugs: [],
    youtubeVideo: { id: 's1eMwG2ATQ8', title: 'Bengaluru in Bloom | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'bengaluru-rural',
    name: 'Bengaluru Rural',
    kannadaName: 'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Ganga, Kempegowda & Mysuru Heritage',
    period: '15th–18th Century CE',
    tagline: 'Historic northern approach to Bengaluru known for Devanahalli’s stone bastion and Nelamangala sacred hills.',
    highlights: ['Devanahalli Fort & Venugopalaswamy', 'Shivagange Sacred Peak & Shrines', 'Ghati Subramanya', 'Avathi Heritage Village'],
    destinationSlugs: [],
    youtubeVideo: { id: 'ZAjd9Lh1-lA', title: 'Script Your Adventure | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'chamarajanagar',
    name: 'Chamarajanagar',
    kannadaName: 'ಚಾಮರಾಜನಗರ ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Western Ganga, Chola & Wadiyar Heritage',
    period: '9th–19th Century CE',
    tagline: 'Southernmost forest-hill district linking Biligirirangana hill temples, Gundlupet’s Vijayanarayana shrine, and Kaveri ghats.',
    highlights: ['Biligiriranganatha Swamy Temple', 'Vijayanarayana Temple (Gundlupet)', 'Male Mahadeshwara Hills', 'Triyambakapura & Himavad Gopalaswamy'],
    destinationSlugs: [],
    youtubeVideo: { id: 's_xI1NXsPJA', title: 'Gundlupete, Chamarajanagar | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'chikkaballapura',
    name: 'Chikkaballapura',
    kannadaName: 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Bana, Nolamba, Chola & Vijayanagara',
    period: '9th–16th Century CE',
    tagline: 'Twin shrines of Nandi village, multi-walled hilltop forts, and ancient stepped temple tanks north of Bengaluru.',
    highlights: ['Bhoga Nandeeshwara Temple Complex', 'Nandi Hills Fort & Yoga Nandeeshwara', 'Gudibande Mini-Fort', 'Vidurashwatha'],
    destinationSlugs: [],
    youtubeVideo: { id: 'Y4m5CFojPu4', title: 'Bhoga Nandeeshwara Temple, Nandi Village, Chikkaballapura', channel: 'Karnataka Tourism' }
  },
  {
    id: 'kodagu',
    name: 'Kodagu',
    kannadaName: 'ಕೊಡಗು ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Haleri Dynasty & Kodava Heritage',
    period: '17th–19th Century CE',
    tagline: 'Mist-wrapped Western Ghats highlands housing Madikeri’s stone fort, Indo-Saracenic Omkareshwara shrine, and Kaveri’s source.',
    highlights: ['Madikeri Fort & Palace', 'Omkareshwara Temple (1820 CE)', 'Talacauvery & Bhagamandala', 'Nalknad Palace & Gaddige Tombs'],
    destinationSlugs: [],
    youtubeVideo: { id: 'nC4P1uYM9Q4', title: 'Tula Sankramana, Talakaveri, Kodagu | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'kolar',
    name: 'Kolar',
    kannadaName: 'ಕೋಲಾರ ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Western Ganga, Chola & Vijayanagara',
    period: '4th–16th Century CE',
    tagline: 'Early Western Ganga capital Kuvalala, rich in Chola granite temples, cave shrines at Antargange, and Bangaru Tirupati.',
    highlights: ['Someshwara Temple (Kolar)', 'Kolaramma Temple & Epigraphs', 'Antargange Volcanic Rock Caves', 'Kurudumale Ganesha Temple'],
    destinationSlugs: [],
    youtubeVideo: { id: 'ZAjd9Lh1-lA', title: 'Script Your Adventure | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'ramanagara',
    name: 'Ramanagara',
    kannadaName: 'ರಾಮನಗರ ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Kempegowda & Mysuru Folk Heritage',
    period: '16th–20th Century CE',
    tagline: 'Granite boulder hills framing Kempegowda’s Magadi fort, Janapada Loka folk museum, and traditional Channapatna lacquerware.',
    highlights: ['Magadi Fort & Ranganathaswamy', 'Savandurga Monolith & Veerabhadra', 'Janapada Loka Folk Heritage Complex', 'Kanakapura & Mekedatu'],
    destinationSlugs: [],
    youtubeVideo: { id: 'iBImxKOO2sI', title: 'Script Your Adventure | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'tumakuru',
    name: 'Tumakuru',
    kannadaName: 'ತುಮಕೂರು ಜಿಲ್ಲೆ',
    region: 'southern',
    regionName: 'Southern Karnataka',
    traditionName: 'Hoysala, Vijayanagara & Sira Sultanate',
    period: '12th–18th Century CE',
    tagline: 'Monolithic granite fort-hills including Asia’s second-largest monolith at Madhugiri, paired with Sira’s Deccan monuments.',
    highlights: ['Madhugiri Monolith Fort', 'Devarayanadurga Hill Temples', 'Sira Kasturi Rangappa Fort & Malik Rihan Tomb', 'Pavagada Fort'],
    destinationSlugs: [],
    youtubeVideo: { id: '9esa29lQElY', title: 'Madhugiri Hill, Tumakuru | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },

  // COASTAL KARNATAKA (3 DISTRICTS)
  {
    id: 'dakshina-kannada',
    name: 'Dakshina Kannada',
    kannadaName: 'ದಕ್ಷಿಣ ಕನ್ನಡ ಜಿಲ್ಲೆ',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    traditionName: 'Alupa, Tulu & Jain Basadi Architecture',
    period: '9th–17th Century CE',
    tagline: 'Sloping laterite-and-timber coastal temples, Moodabidri’s thousand-pillar Jain hall, and colossal Bahubali monoliths.',
    highlights: ['Saavira Kambada (1000-Pillar) Basadi, Moodabidri', 'Kadri Manjunatha & Bronze Lokeshwara', 'Venur Bahubali Monolith', 'Mangaladevi & Dharmasthala'],
    destinationSlugs: [],
    youtubeVideo: { id: '3Db_ejm0zYA', title: 'Coastal Karnataka Shores | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'udupi',
    name: 'Udupi',
    kannadaName: 'ಉಡುಪಿ ಜಿಲ್ಲೆ',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    traditionName: 'Alupa, Dvaita & Coastal Jain Heritage',
    period: '8th–16th Century CE',
    tagline: 'Historic Tuluva port-town Barkur, the sacred Udupi Krishna Matha complex, and Karkala’s granite Bahubali monolith.',
    highlights: ['Udupi Sri Krishna Matha & Ananteshwara', 'Barkur Temple & Port Ruins', 'Karkala Gommateshwara & Chaturmukha Basadi', 'Kollur Mookambika'],
    destinationSlugs: [],
    youtubeVideo: { id: 'R6ix7CCWx8E', title: 'Maravanthe Beach, Udupi | Karnataka Tourism', channel: 'Karnataka Tourism' }
  },
  {
    id: 'uttara-kannada',
    name: 'Uttara Kannada',
    kannadaName: 'ಉತ್ತರ ಕನ್ನಡ ಜಿಲ್ಲೆ',
    region: 'coastal',
    regionName: 'Coastal Karnataka',
    traditionName: 'Kadamba, Rashtrakuta & Coastal Sultanates',
    period: '4th–17th Century CE',
    tagline: 'First capital of Karnataka’s earliest Kannada dynasty (Kadambas of Banavasi), coastal sea-forts, and rock-hewn Yana.',
    highlights: ['Madhukeshwara Temple (Banavasi)', 'Mirjan Laterite Fort', 'Gokarna Mahabaleshwar', 'Sadashivgad & Murudeshwara'],
    destinationSlugs: ['murudeshwar'],
    youtubeVideo: { id: 'vrIYQjZCX08', title: 'Dandeli, Uttara Kannada | Karnataka Tourism', channel: 'Karnataka Tourism' }
  }
];

