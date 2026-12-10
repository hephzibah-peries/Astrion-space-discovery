import { AstronomyEvent } from '../types/events.types';

export const ASTRONOMY_EVENTS: AstronomyEvent[] = [
  // ===================== PAST EVENTS (2026) =====================
  {
    id: '2026-03-03-total-lunar-eclipse',
    name: 'Total Lunar Eclipse (2026)',
    dateIso: '2026-03-03',
    dateTimeUtcIso: '2026-03-03T11:33:00Z',
    year: 2026,
    monthKey: '2026-03',
    monthLabel: 'March 2026',
    displayDate: 'March 3, 2026',
    category: 'Lunar Eclipse',
    iconName: 'moon',
    accentColor: '#EF4444',
    shortDescription:
      'A total lunar eclipse where Earth’s full shadow turned the Moon coppery red across parts of the Americas, Pacific, Asia, and Australia.',
    detailedExplanation:
      'During a total lunar eclipse, the Sun, Earth, and Full Moon align closely so the Moon passes completely inside Earth’s central umbral shadow.',
    whatHappens:
      'Sunlight refracting through Earth’s atmosphere filters out shorter blue wavelengths and bends warm red light onto the lunar surface.',
    howToObserve:
      'Safe to view directly with the naked eye or binoculars wherever the Moon is above the horizon during totality.',
    visibilityInfo:
      'Regional visibility reported across parts of the Americas, the Pacific Ocean, Asia, and Australia.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'A total lunar eclipse is often nicknamed a "Blood Moon" due to Rayleigh scattering in Earth’s atmosphere.',
      'Unlike solar eclipses, lunar eclipses require zero special eye protection.',
    ],
    sourceUrl: 'https://science.nasa.gov/eclipses/',
  },
  {
    id: '2026-06-09-venus-jupiter-conjunction',
    name: 'Venus–Jupiter Conjunction (2026)',
    dateIso: '2026-06-09',
    dateTimeUtcIso: '2026-06-09T14:00:00Z',
    year: 2026,
    monthKey: '2026-06',
    monthLabel: 'June 2026',
    displayDate: 'June 9, 2026',
    category: 'Planetary Conjunction',
    iconName: 'planet',
    accentColor: '#F59E0B',
    shortDescription:
      'The two brightest planets in Earth’s night sky appeared roughly 1.6 degrees apart in the western evening twilight.',
    detailedExplanation:
      'Planetary conjunctions happen when two planets share nearly the same apparent line of sight as viewed from Earth, even though they remain hundreds of millions of kilometers apart in space.',
    whatHappens:
      'Brilliant Venus and gas giant Jupiter converged closely above the western horizon after sunset.',
    howToObserve:
      'Look toward a clear, unobstructed western horizon shortly after sunset without any telescope needed.',
    visibilityInfo:
      'Widely observable in western twilight skies globally where weather and horizon conditions were clear.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Venus and Jupiter are the brightest and second-brightest planets visible from Earth.',
      'Conjunctions are purely line-of-sight alignments—Jupiter is far farther from Earth than Venus.',
    ],
    sourceUrl: 'https://www.timeanddate.com/astronomy/planets/',
  },
  {
    id: '2026-08-12-total-solar-eclipse',
    name: 'Total Solar Eclipse (2026)',
    dateIso: '2026-08-12',
    dateTimeUtcIso: '2026-08-12T17:47:00Z',
    year: 2026,
    monthKey: '2026-08',
    monthLabel: 'August 2026',
    displayDate: 'August 12, 2026',
    category: 'Solar Eclipse',
    iconName: 'sunny',
    accentColor: '#FBBF24',
    shortDescription:
      'The first total solar eclipse visible from mainland Europe since 1999, crossing Greenland, Iceland, and northern Spain.',
    detailedExplanation:
      'A total solar eclipse occurs at New Moon when the Moon passes directly between Earth and the Sun and casts its central umbra onto Earth’s surface.',
    whatHappens:
      'Daylight briefly turns to twilight inside the narrow path of totality as the Moon completely covers the Sun’s bright disk, revealing the solar corona.',
    howToObserve:
      'Certified ISO 12312-2 solar viewing glasses are mandatory during all partial phases; never look at an uncovered partial Sun directly.',
    visibilityInfo:
      'Path of totality crossed northern Russia, the Arctic Ocean, eastern Greenland, western Iceland, and northern Spain; partial phases spanned Europe, North America, and northwestern Africa.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'This marked mainland Europe’s first total solar eclipse since August 1999.',
      'Temperatures inside the path of totality can drop noticeably as sunlight dims.',
    ],
    sourceUrl: 'https://science.nasa.gov/eclipses/',
  },
  {
    id: '2026-12-09-new-moon',
    name: 'December New Moon (2026)',
    dateIso: '2026-12-09',
    dateTimeUtcIso: '2026-12-09T00:51:00Z',
    year: 2026,
    monthKey: '2026-12',
    monthLabel: 'December 2026',
    displayDate: 'December 9, 2026',
    category: 'New Moon',
    iconName: 'ellipse-outline',
    accentColor: '#64748B',
    shortDescription:
      'The Moon’s sunlit side faced away from Earth, producing dark moonless skies ideal for stargazing.',
    detailedExplanation:
      'At New Moon, the Moon lies nearly in the same direction in the sky as the Sun, so its Earth-facing hemisphere receives no direct sunlight.',
    whatHappens:
      'Without bright lunar glare, faint Milky Way star clusters, nebulae, and meteors become much easier to spot across the night sky.',
    howToObserve:
      'While the New Moon itself is hidden near the Sun, evenings around December 9 offer prime dark-sky conditions for telescopes and binoculars.',
    visibilityInfo:
      'Global lunar phase timing (00:51 UTC on December 9, 2026); dark-sky benefits apply worldwide.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'New Moon phases create the darkest nights of the lunar month for deep-sky astrophotography.',
      'This New Moon leaves the skies dark right ahead of the mid-December Geminids peak.',
    ],
    sourceUrl: 'https://www.timeanddate.com/moon/phases/',
  },

  // ===================== UPCOMING EVENTS (DEC 2026 – AUG 2027) =====================
  {
    id: '2026-12-14-geminids-meteor-shower',
    name: 'Geminids Meteor Shower Peak (2026)',
    dateIso: '2026-12-14',
    dateTimeUtcIso: '2026-12-14T02:00:00Z',
    year: 2026,
    monthKey: '2026-12',
    monthLabel: 'December 2026',
    displayDate: 'December 13–14, 2026',
    category: 'Meteor Shower',
    iconName: 'sparkles',
    accentColor: '#38BDF8',
    shortDescription:
      'Consistently the strongest annual meteor shower, producing bright meteors radiating from Gemini under dark skies.',
    detailedExplanation:
      'Unlike most meteor showers caused by icy comets, the Geminids originate from rocky debris shed by asteroid 3200 Phaethon as Earth crosses its orbital trail every December.',
    whatHappens:
      'Sand-grain-sized space debris enters Earth’s upper atmosphere at ~35 km/s, vaporizing into bright streaks of light.',
    howToObserve:
      'Find a dark site away from city lights after midnight, lie back looking broadly upward, and allow 20–30 minutes for your eyes to adapt.',
    visibilityInfo:
      'Observable from both Northern and Southern Hemispheres (best in Northern Hemisphere dark skies); local Sri Lanka viewing times are not individually verified.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Geminid meteors can appear yellowish, white, or green depending on trace metals burning up.',
      'Under dark, moonless skies, peak rates can exceed 100 meteors per hour.',
    ],
    sourceUrl: 'https://science.nasa.gov/solar-system/meteors-meteorites/geminids/',
  },
  {
    id: '2026-12-22-ursids-meteor-shower',
    name: 'Ursids Meteor Shower Peak (2026)',
    dateIso: '2026-12-22',
    dateTimeUtcIso: '2026-12-22T04:00:00Z',
    year: 2026,
    monthKey: '2026-12',
    monthLabel: 'December 2026',
    displayDate: 'December 21–22, 2026',
    category: 'Meteor Shower',
    iconName: 'sparkles',
    accentColor: '#818CF8',
    shortDescription:
      'Annual December solstice meteor shower originating from Comet 8P/Tuttle near Ursa Minor.',
    detailedExplanation:
      'The Ursids are a modest annual shower radiating from near the Little Dipper (Ursa Minor) around the December solstice.',
    whatHappens:
      'Earth passes through dust particles left along the orbit of periodic Comet 8P/Tuttle, typically generating 5–10 meteors per hour.',
    howToObserve:
      'Best observed from dark northern locations during the pre-dawn hours, looking toward the northern sky.',
    visibilityInfo:
      'Primarily visible from Northern Hemisphere latitudes where the radiant stays high.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Comet 8P/Tuttle orbits the Sun once every ~13.6 years.',
      'Rarely, the Ursids have produced brief outbursts of 50+ meteors per hour.',
    ],
    sourceUrl: 'https://www.timeanddate.com/astronomy/meteor-shower/ursids.html',
  },
  {
    id: '2026-12-24-full-cold-supermoon',
    name: 'December Full Moon – Cold Supermoon (2026)',
    dateIso: '2026-12-24',
    dateTimeUtcIso: '2026-12-24T01:28:00Z',
    year: 2026,
    monthKey: '2026-12',
    monthLabel: 'December 2026',
    displayDate: 'December 24, 2026 (01:28 UTC)',
    category: 'Full Moon',
    iconName: 'moon',
    accentColor: '#FDE047',
    shortDescription:
      'Full Cold Moon occurring near lunar perigee, making it appear slightly larger and brighter than average.',
    detailedExplanation:
      'A Full Moon occurs when the Moon sits opposite the Sun in Earth’s sky, illuminating 100% of its near side. Because the Moon’s orbit is elliptical, full moons near perigee appear slightly larger.',
    whatHappens:
      'The Moon shines brightly all night from sunset to sunrise, casting crisp shadows and driving slightly stronger spring tides.',
    howToObserve:
      'Look east around sunset as the rising Full Moon appears dramatic near horizon landmarks; binoculars reveal bright ray craters like Tycho.',
    visibilityInfo:
      'Global lunar phase event (peak 01:28 UTC on December 24, 2026), visible wherever skies are clear.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'The December Full Moon is traditionally known as the "Cold Moon" in Northern Hemisphere folklore.',
      'At perigee, a Full Moon can appear up to ~14% wider in diameter than at apogee.',
    ],
    sourceUrl: 'https://www.timeanddate.com/moon/phases/',
  },
  {
    id: '2027-01-04-quadrantids-meteor-shower',
    name: 'Quadrantids Meteor Shower Peak (2027)',
    dateIso: '2027-01-04',
    dateTimeUtcIso: '2027-01-04T03:00:00Z',
    year: 2027,
    monthKey: '2027-01',
    monthLabel: 'January 2027',
    displayDate: 'January 3–4, 2027',
    category: 'Meteor Shower',
    iconName: 'sparkles',
    accentColor: '#38BDF8',
    shortDescription:
      'Sharp, intense early-January meteor shower celebrated for bright fireball meteors.',
    detailedExplanation:
      'Linked to asteroid 2003 EH1, the Quadrantids feature one of the briefest peak windows of any major shower—lasting only around six hours.',
    whatHappens:
      'Fast-moving debris fragments strike Earth’s upper atmosphere, often creating luminous fireball trails that linger briefly.',
    howToObserve:
      'Best viewed in pre-dawn dark skies away from artificial lighting; dress warmly and scan a wide swath of sky.',
    visibilityInfo:
      'Best observed across Northern Hemisphere dark-sky locations during pre-dawn hours.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Named after Quadrans Muralis, a historical constellation no longer on the modern IAU list.',
      'Unlike wide-peaking showers like the Perseids, the Quadrantids peak sharply over just a few hours.',
    ],
    sourceUrl: 'https://science.nasa.gov/solar-system/meteors-meteorites/quadrantids/',
  },
  {
    id: '2027-01-07-january-new-moon',
    name: 'January New Moon (2027)',
    dateIso: '2027-01-07',
    dateTimeUtcIso: '2027-01-07T20:24:00Z',
    year: 2027,
    monthKey: '2027-01',
    monthLabel: 'January 2027',
    displayDate: 'January 7, 2027 (20:24 UTC)',
    category: 'New Moon',
    iconName: 'ellipse-outline',
    accentColor: '#64748B',
    shortDescription:
      'First New Moon of 2027, bringing moonless skies ideal for viewing winter constellations and galaxies.',
    detailedExplanation:
      'The Moon reaches New Moon phase at 20:24 UTC on January 7, 2027, marking the start of a fresh 29.5-day synodic lunar cycle.',
    whatHappens:
      'Because the Moon rises and sets roughly with the Sun, the night sky remains free from moonlight interference.',
    howToObserve:
      'Use the dark nights around January 7 to spot the Orion Nebula (M42), Pleiades (M45), or Andromeda Galaxy.',
    visibilityInfo:
      'Global lunar phase timing (20:24 UTC on January 7, 2027) calculated from US Naval Observatory / Time and Date data.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'A complete synodic lunar month averages 29 days, 12 hours, and 44 minutes.',
      'Many deep-sky astronomy star parties are scheduled specifically around New Moon weekends.',
    ],
    sourceUrl: 'https://www.timeanddate.com/moon/phases/',
  },
  {
    id: '2027-01-22-january-full-moon',
    name: 'January Full Moon – Wolf Moon (2027)',
    dateIso: '2027-01-22',
    dateTimeUtcIso: '2027-01-22T12:17:00Z',
    year: 2027,
    monthKey: '2027-01',
    monthLabel: 'January 2027',
    displayDate: 'January 22, 2027 (12:17 UTC)',
    category: 'Full Moon',
    iconName: 'moon',
    accentColor: '#FBBF24',
    shortDescription:
      'The first Full Moon of 2027 reaches full illumination at 12:17 UTC on January 22.',
    detailedExplanation:
      'Reaching full phase at 12:17 UTC, the January Full Moon illuminates the entire lunar face oriented toward Earth.',
    whatHappens:
      'Observers globally see a bright, circular Moon rising in the east around local sunset.',
    howToObserve:
      'Observe with naked eyes or low-power binoculars to trace lunar maria (dark basalt plains) and bright highland craters.',
    visibilityInfo:
      'Global lunar phase timing (12:17 UTC on January 22, 2027); visible worldwide after local moonrise.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Traditionally called the "Wolf Moon" in North American and European almanacs.',
      'Even a standard pair of 10x50 binoculars reveals dozens of craters along the Moon’s limb.',
    ],
    sourceUrl: 'https://www.timeanddate.com/moon/phases/',
  },
  {
    id: '2027-02-06-annular-solar-eclipse',
    name: 'Annular Solar Eclipse (2027)',
    dateIso: '2027-02-06',
    dateTimeUtcIso: '2027-02-06T16:00:00Z',
    year: 2027,
    monthKey: '2027-02',
    monthLabel: 'February 2027',
    displayDate: 'February 6, 2027',
    category: 'Solar Eclipse',
    iconName: 'sunny',
    accentColor: '#F59E0B',
    shortDescription:
      '"Ring of Fire" annular solar eclipse crossing South America and West Africa.',
    detailedExplanation:
      'An annular solar eclipse occurs when the Moon passes directly in front of the Sun while near apogee (its farthest orbital point), leaving a bright ring of sunlight around the Moon’s silhouette.',
    whatHappens:
      'Observers inside the narrow annular path see a glowing solar ring ("annulus") for several minutes rather than total darkness.',
    howToObserve:
      'Certified ISO 12312-2 eclipse glasses must be worn throughout the entire annular and partial phases.',
    visibilityInfo:
      'Annular path crosses Chile, Argentina, Uruguay, Brazil, and West African nations (including Ivory Coast, Ghana, Nigeria); partial phases visible across parts of South America, Africa, Antarctica, and adjacent oceans.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Because the Moon does not completely cover the Sun during an annular eclipse, the solar corona does not appear.',
      'This event coincides with the February 6, 2027 New Moon (15:56 UTC).',
    ],
    sourceUrl: 'https://science.nasa.gov/eclipses/',
  },
  {
    id: '2027-02-20-penumbral-lunar-eclipse',
    name: 'Penumbral Lunar Eclipse (2027)',
    dateIso: '2027-02-20',
    dateTimeUtcIso: '2027-02-20T23:13:00Z',
    year: 2027,
    monthKey: '2027-02',
    monthLabel: 'February 2027',
    displayDate: 'February 20–21, 2027',
    category: 'Lunar Eclipse',
    iconName: 'moon',
    accentColor: '#94A3B8',
    shortDescription:
      'Subtle penumbral lunar eclipse coinciding with the February 2027 Full Moon.',
    detailedExplanation:
      'During a penumbral lunar eclipse, the Moon passes only through Earth’s lighter outer shadow (the penumbra) rather than the dark inner umbra.',
    whatHappens:
      'One edge of the Full Moon dims subtly at maximum eclipse, making the shading noticeable primarily to attentive observers and cameras.',
    howToObserve:
      'No optical protection is needed; compare the brightness of the Moon’s northern and southern limbs near peak eclipse.',
    visibilityInfo:
      'Regional visibility across the Americas, Europe, Africa, Asia, and Australia; local Sri Lanka visibility is not individually verified.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Penumbral lunar eclipses can be subtle enough that casual viewers might not realize an eclipse is underway.',
      'This eclipse aligns with the February 20, 2027 Full Moon (23:23 UTC).',
    ],
    sourceUrl: 'https://science.nasa.gov/eclipses/',
  },
  {
    id: '2027-03-31-jupiter-mars-conjunction',
    name: 'Jupiter–Mars Conjunction (2027)',
    dateIso: '2027-03-31',
    dateTimeUtcIso: '2027-03-31T18:00:00Z',
    year: 2027,
    monthKey: '2027-03',
    monthLabel: 'March 2027',
    displayDate: 'March 31, 2027',
    category: 'Planetary Conjunction',
    iconName: 'planet',
    accentColor: '#FB923C',
    shortDescription:
      'Bright cream-white Jupiter and reddish Mars appear about 4°17′ apart in the evening sky.',
    detailedExplanation:
      'In late March 2027, Mars and Jupiter draw near one another along the ecliptic, offering a vivid color contrast between pale Jupiter and rust-tinted Mars.',
    whatHappens:
      'The two planets fit within the same wide-field binocular view after sunset.',
    howToObserve:
      'Look toward the evening sky after dusk with unaided eyes or wide-field binoculars.',
    visibilityInfo:
      'Generally observable worldwide after sunset where evening skies and horizons are clear.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Jupiter shines noticeably brighter than Mars due to its vast size and reflective ammonia clouds.',
      'Even at ~4° apart in the sky, Jupiter lies hundreds of millions of kilometers beyond Mars.',
    ],
    sourceUrl: 'https://www.timeanddate.com/astronomy/planets/',
  },
  {
    id: '2027-04-22-lyrids-meteor-shower',
    name: 'Lyrids Meteor Shower Peak (2027)',
    dateIso: '2027-04-22',
    dateTimeUtcIso: '2027-04-22T22:00:00Z',
    year: 2027,
    monthKey: '2027-04',
    monthLabel: 'April 2027',
    displayDate: 'April 22–23, 2027',
    category: 'Meteor Shower',
    iconName: 'sparkles',
    accentColor: '#38BDF8',
    shortDescription:
      'One of the oldest recorded meteor showers, radiating near the bright star Vega in Lyra.',
    detailedExplanation:
      'Observed for more than 2,700 years, the Lyrids occur when Earth passes through debris left behind by long-period Comet C/1861 G1 (Thatcher).',
    whatHappens:
      'Fast meteors enter Earth’s atmosphere at ~49 km/s, occasionally leaving glowing dust trains.',
    howToObserve:
      'Watch after midnight toward the eastern/overhead sky from a dark location away from streetlights.',
    visibilityInfo:
      'Best observed across Northern Hemisphere skies, with partial visibility from tropical latitudes.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Ancient Chinese astronomers documented Lyrid meteor outbursts as early as 687 BCE.',
      'Comet Thatcher takes ~415 years to orbit the Sun once.',
    ],
    sourceUrl: 'https://science.nasa.gov/solar-system/meteors-meteorites/lyrids/',
  },
  {
    id: '2027-05-08-venus-saturn-conjunction',
    name: 'Venus–Saturn Conjunction (2027)',
    dateIso: '2027-05-08',
    dateTimeUtcIso: '2027-05-08T09:00:00Z',
    year: 2027,
    monthKey: '2027-05',
    monthLabel: 'May 2027',
    displayDate: 'May 8, 2027',
    category: 'Planetary Conjunction',
    iconName: 'planet',
    accentColor: '#EAB308',
    shortDescription:
      'Dazzling Venus passes close to ringed planet Saturn in the morning sky within Pisces.',
    detailedExplanation:
      'During May 2027, inner planet Venus overtakes outer planet Saturn in our pre-dawn sky, pairing the sky’s brightest planet with golden-hued Saturn.',
    whatHappens:
      'Both planets rise close together above the eastern horizon before sunrise.',
    howToObserve:
      'Face east before dawn with a clear horizon; Venus acts as a bright beacon guiding you straight to fainter Saturn nearby.',
    visibilityInfo:
      'Observable worldwide in clear pre-dawn eastern skies.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'A small backyard telescope reveals Saturn’s rings alongside Venus’ bright crescent/gibbous phase.',
      'Venus orbits the Sun in 225 days while Saturn takes 29.45 years.',
    ],
    sourceUrl: 'https://www.timeanddate.com/astronomy/planets/',
  },
  {
    id: '2027-07-18-penumbral-lunar-eclipse',
    name: 'Penumbral Lunar Eclipse (July 2027)',
    dateIso: '2027-07-18',
    dateTimeUtcIso: '2027-07-18T16:03:00Z',
    year: 2027,
    monthKey: '2027-07',
    monthLabel: 'July 2027',
    displayDate: 'July 18, 2027',
    category: 'Lunar Eclipse',
    iconName: 'moon',
    accentColor: '#94A3B8',
    shortDescription:
      'July 2027 penumbral lunar eclipse visible across eastern Europe, Africa, Asia, and Australia.',
    detailedExplanation:
      'The Moon grazes through Earth’s penumbral shadow on July 18, 2027, slightly reducing brightness across one portion of the lunar disk.',
    whatHappens:
      'Partial penumbral shading appears gently without the sharp red shadow seen in total lunar eclipses.',
    howToObserve:
      'Safe to observe directly without filters; look closely near maximum eclipse when lunar illumination dims slightly.',
    visibilityInfo:
      'Regional visibility reported across eastern Europe, Africa, Asia, and Australia; local Sri Lanka timing is not individually verified.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'This lunar eclipse occurs roughly two weeks before the major August 2, 2027 Total Solar Eclipse.',
      'Eclipses commonly occur in pairs or triplets during an eclipse season.',
    ],
    sourceUrl: 'https://science.nasa.gov/eclipses/',
  },
  {
    id: '2027-08-02-total-solar-eclipse',
    name: 'Total Solar Eclipse (2027)',
    dateIso: '2027-08-02',
    dateTimeUtcIso: '2027-08-02T10:07:00Z',
    year: 2027,
    monthKey: '2027-08',
    monthLabel: 'August 2027',
    displayDate: 'August 2, 2027',
    category: 'Solar Eclipse',
    iconName: 'sunny',
    accentColor: '#FBBF24',
    shortDescription:
      'One of the longest land-based total solar eclipses of the 21st century, crossing southern Spain, North Africa, and Saudi Arabia.',
    detailedExplanation:
      'With the Moon near perigee and Earth near aphelion, the Moon’s apparent size comfortably exceeds the Sun’s, producing an unusually long totality exceeding six minutes in Egypt.',
    whatHappens:
      'Along the path of totality, the Moon blocks the solar photosphere completely, unveiling the shimmering outer corona and bright planets in midday twilight.',
    howToObserve:
      'ISO 12312-2 certified solar eclipse glasses are required for all partial phases; only during brief 100% totality inside the umbral path is naked-eye viewing safe.',
    visibilityInfo:
      'Path of totality passes over southern Spain, Morocco, Algeria, Tunisia, Libya, Egypt, Saudi Arabia, and Yemen; partial eclipse spans most of Africa, the Middle East, and Europe.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Totality near Luxor, Egypt lasts over 6 minutes and 20 seconds—among the longest of the century on land.',
      'No longer land-based total solar eclipse occurs until 2114.',
    ],
    sourceUrl: 'https://science.nasa.gov/eclipses/',
  },
  {
    id: '2027-08-12-perseids-meteor-shower',
    name: 'Perseids Meteor Shower Peak (2027)',
    dateIso: '2027-08-12',
    dateTimeUtcIso: '2027-08-12T22:00:00Z',
    year: 2027,
    monthKey: '2027-08',
    monthLabel: 'August 2027',
    displayDate: 'August 12–13, 2027',
    category: 'Meteor Shower',
    iconName: 'sparkles',
    accentColor: '#06B6D4',
    shortDescription:
      'Beloved annual August meteor shower produced by debris from Comet 109P/Swift-Tuttle.',
    detailedExplanation:
      'Every August, Earth glides through the broad debris stream left by Comet 109P/Swift-Tuttle, yielding fast, bright meteors and occasional fireballs.',
    whatHappens:
      'Cometary ice and dust grains enter Earth’s atmosphere at ~59 km/s, creating luminous streaks radiating from the constellation Perseus.',
    howToObserve:
      'Recline outdoors after midnight facing away from direct light sources; no telescope is needed since meteors streak across wide sky regions.',
    visibilityInfo:
      'Best seen from Northern Hemisphere dark skies; observable at lower rates from equatorial latitudes.',
    isSriLankaVisibilityVerified: false,
    interestingFacts: [
      'Perseid meteors hit the atmosphere faster than Geminids (~59 km/s vs ~35 km/s).',
      'Comet 109P/Swift-Tuttle orbits the Sun every 133 years.',
    ],
    sourceUrl: 'https://science.nasa.gov/solar-system/meteors-meteorites/perseids/',
  },
];
