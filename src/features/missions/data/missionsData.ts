import { SpaceMission } from '../types/missions.types';

export const SPACE_MISSIONS: SpaceMission[] = [
  {
    id: 'jwst',
    name: 'James Webb Space Telescope',
    agency: 'NASA / ESA / CSA',
    category: 'Space Telescopes',
    status: 'Active',
    featured: true,
    launchDate: 'December 25, 2021',
    destination: 'Sun–Earth L2 Lagrange Point (~1.5 million km)',
    shortSummary:
      'Infrared space observatory studying the earliest galaxies, star-forming nebulae, and exoplanet atmospheres.',
    description:
      'Launched aboard an Ariane 5 rocket from French Guiana, the James Webb Space Telescope (JWST) is the largest and most sensitive infrared observatory ever placed in space. Its 6.5-meter segmented gold-coated beryllium mirror and five-layer sunshield allow it to detect faint heat signatures from the cosmic dawn.',
    imageUrl:
      'https://science.nasa.gov/wp-content/uploads/2023/06/jwst-spacecraft-illustration-nasa-jpg.webp',
    fallbackIcon: '🔭',
    accentColor: '#F59E0B',
    objectives: [
      'Observe the first stars and galaxies formed after the Big Bang.',
      'Study how galaxies assemble and evolve over billions of years.',
      'Peer through cosmic dust clouds to watch new stars and planetary systems form.',
      'Measure chemical compositions of exoplanet atmospheres via spectroscopy.',
    ],
    discoveries: [
      'Detected some of the most distant, earliest galaxies ever observed in the universe.',
      'Revealed carbon dioxide, methane, and water vapor signatures in exoplanet atmospheres.',
      'Captured ultra-sharp infrared views of the Carina Nebula, Pillars of Creation, and Jupiter auroras.',
    ],
    interestingFacts: [
      'Its tennis-court-sized sunshield keeps scientific instruments below -220 °C.',
      'JWST folded inside its rocket fairing like origami and completed over 300 single-point deployments in space.',
      'Its mirrors are coated with a microscopic layer of pure gold to reflect infrared light efficiently.',
    ],
    officialUrl: 'https://science.nasa.gov/mission/webb/',
  },
  {
    id: 'perseverance',
    name: 'Mars Perseverance Rover',
    agency: 'NASA (JPL)',
    category: 'Mars Exploration',
    status: 'Active',
    featured: false,
    launchDate: 'July 30, 2020',
    destination: 'Mars (Jezero Crater)',
    shortSummary:
      'Nuclear-powered Mars rover exploring ancient lakebeds, caching rock samples, and studying Martian habitability.',
    description:
      'Perseverance landed in Mars’ Jezero Crater on February 18, 2021, an ancient river delta where liquid water once flowed. Equipped with advanced spectrometers, ground-penetrating radar, and a sample-caching drill, it searches for signs of ancient microbial life and tests oxygen-production technology.',
    imageUrl:
      'https://science.nasa.gov/wp-content/uploads/2023/09/pia24926-perseverance-selfie-at-rochette-1041.jpg',
    fallbackIcon: '🤖',
    accentColor: '#EA580C',
    objectives: [
      'Explore Jezero Crater geology and characterize past Martian climate.',
      'Search for potential biosignatures preserved in ancient lakebed rocks.',
      'Collect and seal core samples of rock and regolith for potential future return to Earth.',
      'Demonstrate in-situ oxygen generation from Martian CO₂ (MOXIE).',
    ],
    discoveries: [
      'Confirmed Jezero Crater held an ancient lake and river delta system billions of years ago.',
      'Successfully produced breathable oxygen from Mars’ carbon dioxide atmosphere using MOXIE.',
      'Supported 72 historic flights of the Ingenuity Mars Helicopter—the first powered flight on another world.',
    ],
    interestingFacts: [
      'Perseverance has driven more than 45 kilometers across Jezero Crater and its rim.',
      'Its microphones recorded the first real audio of Martian wind and laser rock zaps.',
      'It carries a tiny piece of a Martian meteorite back to Mars for instrument calibration.',
    ],
    officialUrl: 'https://science.nasa.gov/mission/mars-2020-perseverance/',
  },
  {
    id: 'artemis-2',
    name: 'Artemis II',
    agency: 'NASA / CSA',
    category: 'Human Spaceflight',
    status: 'Completed',
    featured: false,
    launchDate: 'April 1, 2026',
    destination: 'Lunar Flyby & High Earth Orbit',
    shortSummary:
      'Historic 10-day crewed lunar flyby test flight aboard the Orion spacecraft Integrity.',
    description:
      'Artemis II was NASA’s first crewed flight of the Space Launch System (SLS) and Orion spacecraft. Carrying four astronauts—Reid Wiseman, Victor Glover, Christina Koch, and CSA’s Jeremy Hansen—the crew tested life-support, navigation, and communications systems around the Moon before splashing down safely in the Pacific Ocean on April 11, 2026.',
    imageUrl:
      'https://www.nasa.gov/wp-content/uploads/2023/04/artemis-ii-crew-portrait.jpg',
    fallbackIcon: '🌖',
    accentColor: '#38BDF8',
    objectives: [
      'Validate Orion’s life-support systems with a four-astronaut crew in deep space.',
      'Test manual piloting, proximity operations, and deep-space communications.',
      'Verify heat-shield performance during high-speed lunar return reentry.',
    ],
    discoveries: [
      'Completed humanity’s first crewed journey beyond low Earth orbit since Apollo 17 in 1972.',
      'Validated Orion spacecraft Integrity systems throughout a full 10-day lunar free-return trajectory.',
      'Confirmed deep-space crew habitability and high-speed atmospheric reentry procedures.',
    ],
    interestingFacts: [
      'Artemis II included the first woman, first person of color, and first Canadian astronaut on a lunar mission.',
      'The crew traveled thousands of kilometers past the far side of the Moon.',
      'Orion returned through Earth’s atmosphere at roughly 40,000 km/h.',
    ],
    officialUrl: 'https://www.nasa.gov/mission/artemis-ii/',
  },
  {
    id: 'artemis-3',
    name: 'Artemis III',
    agency: 'NASA / ESA',
    category: 'Human Spaceflight',
    status: 'Planned',
    featured: false,
    launchDate: 'Planned: Mid-2027 (NET June 2027)',
    destination: 'Low Earth Orbit (HLS Rendezvous & Docking Flight Test)',
    shortSummary:
      'Planned crewed Earth-orbit flight test demonstrating Orion docking with commercial lunar landers.',
    description:
      'Structured as a critical risk-reduction flight ahead of crewed lunar surface landings, Artemis III is planned to launch four astronauts into low Earth orbit to perform rendezvous, docking, and integrated life-support operations with commercial Human Landing System (HLS) test vehicles.',
    imageUrl:
      'https://www.nasa.gov/wp-content/uploads/2023/03/artemis-sls-launch-pad.jpg',
    fallbackIcon: '🚀',
    accentColor: '#818CF8',
    objectives: [
      'Test Orion rendezvous and docking with commercial Human Landing System spacecraft in Earth orbit.',
      'Evaluate integrated crew transfer, environmental controls, and deep-space spacesuit readiness.',
      'Reduce operational risk prior to subsequent lunar South Pole landing missions.',
    ],
    discoveries: [
      'Assigned crew announced for mission training, including astronauts Randy Bresnik, Luca Parmitano, Frank Rubio, and Andre Douglas.',
      'Core-stage hardware and commercial lander docking test procedures actively progressing toward 2027 launch readiness.',
    ],
    interestingFacts: [
      'Artemis III pairs NASA’s Orion capsule with commercial lander test articles from SpaceX and Blue Origin.',
      'Testing docking in Earth orbit follows the proven Apollo 9 model before attempting lunar landings.',
      'The mission advances international crew collaboration with ESA astronaut Luca Parmitano.',
    ],
    officialUrl: 'https://www.nasa.gov/mission/artemis-iii/',
  },
  {
    id: 'apollo-11',
    name: 'Apollo 11',
    agency: 'NASA',
    category: 'Human Spaceflight',
    status: 'Completed',
    featured: false,
    launchDate: 'July 16, 1969',
    destination: 'The Moon (Mare Tranquillitatis)',
    shortSummary:
      'First crewed mission in history to land humans on the Moon and return them safely to Earth.',
    description:
      'Launched atop a Saturn V rocket from Kennedy Space Center, Apollo 11 carried Neil Armstrong, Buzz Aldrin, and Michael Collins to lunar orbit. On July 20, 1969, the Lunar Module Eagle touched down on the Sea of Tranquility, allowing Armstrong and Aldrin to walk on the lunar surface before returning safely on July 24, 1969.',
    imageUrl:
      'https://www.nasa.gov/wp-content/uploads/2019/07/as11-40-5874.jpg',
    fallbackIcon: '🌕',
    accentColor: '#94A3B8',
    objectives: [
      'Perform a crewed lunar landing and safe return to Earth.',
      'Collect lunar rock and soil samples for laboratory analysis.',
      'Deploy scientific experiments including a solar wind collector, seismometer, and laser retroreflector.',
    ],
    discoveries: [
      'Returned 21.55 kg of lunar samples revealing the Moon’s basaltic volcanic history.',
      'Deployed a laser ranging retroreflector still used decades later to measure the Moon’s distance to millimeter precision.',
      'Demonstrated orbital rendezvous and precision guidance in deep space.',
    ],
    interestingFacts: [
      'An estimated 650 million people worldwide watched the live television broadcast of the first moonwalk.',
      'The Lunar Module Eagle landed with less than 30 seconds of descent fuel remaining.',
      'Michael Collins orbited the Moon alone in Command Module Columbia while Armstrong and Aldrin explored below.',
    ],
    officialUrl: 'https://www.nasa.gov/mission/apollo-11/',
  },
  {
    id: 'voyager-1',
    name: 'Voyager 1',
    agency: 'NASA (JPL)',
    category: 'Deep Space Exploration',
    status: 'Active',
    featured: false,
    launchDate: 'September 5, 1977',
    destination: 'Interstellar Space (Beyond the Heliopause)',
    shortSummary:
      'Humanity’s farthest spacecraft, exploring interstellar space over one light-day from Earth.',
    description:
      'Following iconic flybys of Jupiter and Saturn, Voyager 1 became the first human-made spacecraft to enter interstellar space in August 2012. Still returning plasma, cosmic-ray, and magnetic-field measurements nearly five decades after launch, it reached one light-day from Earth in November 2026.',
    imageUrl:
      'https://science.nasa.gov/wp-content/uploads/2023/06/voyager-spacecraft-illustration.jpg',
    fallbackIcon: '🛰️',
    accentColor: '#06B6D4',
    objectives: [
      'Conduct close-up reconnaissance of Jupiter, Saturn, and Titan.',
      'Measure solar wind boundary transitions at the termination shock and heliopause.',
      'Sample cosmic rays, magnetic fields, and plasma density inside interstellar space.',
    ],
    discoveries: [
      'Discovered active sulfur volcanoes on Jupiter’s moon Io—the first active volcanoes seen outside Earth.',
      'Revealed Saturn’s intricate ring structure and Titan’s dense nitrogen-rich haze.',
      'Provided the first direct measurements of the interstellar medium beyond our Sun’s magnetic bubble.',
    ],
    interestingFacts: [
      'Voyager 1 captured the famous "Pale Blue Dot" portrait of Earth from 6 billion km away in 1990.',
      'Radio signals traveling at light speed now take over 24 hours one-way to reach Voyager 1.',
      'It carries the Golden Record, a phonograph disc with greetings, music, and sounds of Earth.',
    ],
    officialUrl: 'https://science.nasa.gov/mission/voyager/',
  },
  {
    id: 'voyager-2',
    name: 'Voyager 2',
    agency: 'NASA (JPL)',
    category: 'Deep Space Exploration',
    status: 'Active',
    featured: false,
    launchDate: 'August 20, 1977',
    destination: 'Interstellar Space (Southern Heliosphere)',
    shortSummary:
      'The only spacecraft to visit all four giant planets—Jupiter, Saturn, Uranus, and Neptune.',
    description:
      'Launched 16 days before Voyager 1 along a rare planetary alignment trajectory, Voyager 2 completed the historic "Grand Tour" of the outer Solar System. It crossed the heliopause into interstellar space in November 2018 and continues transmitting telemetry via NASA’s Deep Space Network.',
    imageUrl:
      'https://science.nasa.gov/wp-content/uploads/2023/06/voyager-2-neptune-triton.jpg',
    fallbackIcon: '🌌',
    accentColor: '#3B82F6',
    objectives: [
      'Visit Jupiter, Saturn, Uranus, and Neptune during a once-in-176-year alignment.',
      'Study ice giants Uranus and Neptune, their rings, magnetospheres, and moons.',
      'Continue measuring the outer heliosphere and interstellar plasma environment.',
    ],
    discoveries: [
      'Remains the only spacecraft ever to fly past Uranus (1986) and Neptune (1989).',
      'Discovered icy geysers erupting on Neptune’s moon Triton and 11 new moons around Uranus.',
      'Detected Uranus’ strongly tilted magnetic field offset from the planet’s center.',
    ],
    interestingFacts: [
      'Voyager 2 is powered by plutonium-238 radioisotope thermoelectric generators (RTGs).',
      'Only NASA’s Deep Space Network antenna complex in Canberra, Australia sits far enough south to command Voyager 2.',
      'Like Voyager 1, it also carries a copy of the Golden Record.',
    ],
    officialUrl: 'https://science.nasa.gov/mission/voyager/',
  },
  {
    id: 'hubble',
    name: 'Hubble Space Telescope',
    agency: 'NASA / ESA',
    category: 'Space Telescopes',
    status: 'Active',
    featured: false,
    launchDate: 'April 24, 1990',
    destination: 'Low Earth Orbit (~540 km)',
    shortSummary:
      'Iconic ultraviolet, visible, and near-infrared space telescope operating for over 36 years.',
    description:
      'Deployed by Space Shuttle Discovery on STS-31, Hubble orbits above Earth’s blurring atmosphere, capturing crystal-clear observations in ultraviolet, visible, and near-infrared light. Five Space Shuttle servicing missions upgraded its instruments, keeping it productive alongside JWST.',
    imageUrl:
      'https://science.nasa.gov/wp-content/uploads/2023/04/hubble_faq_image-jpg.webp',
    fallbackIcon: '✨',
    accentColor: '#10B981',
    objectives: [
      'Pinpoint the expansion rate of the universe (the Hubble constant).',
      'Observe galaxies, nebulae, and star clusters free from atmospheric distortion.',
      'Study supermassive black holes, planetary weather, and exoplanet transits in UV and visible light.',
    ],
    discoveries: [
      'Helped determine the age of the universe (~13.8 billion years) and contributed to discovering cosmic acceleration.',
      'Captured the iconic Hubble Deep Field and Ultra Deep Field revealing thousands of distant galaxies.',
      'Provided visual evidence that supermassive black holes reside at the centers of most large galaxies.',
    ],
    interestingFacts: [
      'Hubble orbits Earth every ~95 minutes at roughly 28,000 km/h.',
      'Its ultraviolet vision complements JWST’s infrared observations, as JWST does not observe UV.',
      'Hubble has made more than 1.6 million observations of over 50,000 celestial objects.',
    ],
    officialUrl: 'https://science.nasa.gov/mission/hubble/',
  },
  {
    id: 'iss',
    name: 'International Space Station',
    agency: 'NASA / ESA / JAXA / CSA / Roscosmos',
    category: 'Human Spaceflight',
    status: 'Active',
    featured: false,
    launchDate: 'November 20, 1998 (First Module: Zarya)',
    destination: 'Low Earth Orbit (~400 km)',
    shortSummary:
      'Multinational orbital research laboratory continuously crewed in low Earth orbit for over 25 years.',
    description:
      'Assembled in orbit from dozens of pressurized modules and trusses, the International Space Station (ISS) serves as humanity’s premier microgravity laboratory. International astronaut crews conduct biology, materials science, Earth observation, and human health research needed for future Moon and Mars missions.',
    imageUrl:
      'https://www.nasa.gov/wp-content/uploads/2023/03/iss068e044903.jpg',
    fallbackIcon: '🛰️',
    accentColor: '#60A5FA',
    objectives: [
      'Conduct long-duration microgravity science across physics, biology, and medicine.',
      'Study how the human body adapts to prolonged spaceflight and radiation.',
      'Test life-support recycling, robotics, and spacecraft docking technologies.',
    ],
    discoveries: [
      'Demonstrated closed-loop water recycling systems recovering over 90% of crew water.',
      'Enabled breakthroughs in protein crystal growth, combustion physics, and bone-loss mitigation.',
      'Collected millions of Earth observation photographs tracking storms, glaciers, and urban light.',
    ],
    interestingFacts: [
      'The ISS spans roughly the length of an American football field (109 meters).',
      'Astronauts aboard the station witness 16 sunrises and 16 sunsets every 24 hours.',
      'It has been continuously inhabited by humans since Expedition 1 arrived in November 2000.',
    ],
    officialUrl: 'https://www.nasa.gov/international-space-station/',
  },
];
