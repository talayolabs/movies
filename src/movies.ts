export interface Movie {
  id: string;
  title: string;
  year: number;
  director: string;
  /** Condensed plot, written as prompt material for the mashup LLM. */
  synopsis: string;
  /** Visual and tonal signature: lensing, palette, texture, sound of the frame. */
  aesthetic: string;
  /** Short label used in the UI. */
  vibe: string;
}

export const MOVIES: readonly Movie[] = [
  {
    id: "back-to-the-future",
    title: "Back to the Future",
    year: 1985,
    director: "Robert Zemeckis",
    synopsis:
      "A teenager is thrown thirty years into the past by an eccentric inventor's plutonium-powered time machine, accidentally derails his own parents' first meeting, and must engineer their romance and a lightning strike to get home before he erases himself from existence.",
    aesthetic:
      "sun-warmed suburban Americana, amber and neon-blue highlights, wide anamorphic compositions, chrome and fire trails on asphalt, 1980s Spielbergian optimism, practical sparks and steam",
    vibe: "80s time-travel adventure",
  },
  {
    id: "jurassic-park",
    title: "Jurassic Park",
    year: 1993,
    director: "Steven Spielberg",
    synopsis:
      "Scientists tour a billionaire's island park of cloned dinosaurs; when the security system is sabotaged during a tropical storm, the attractions escape and the visitors must cross the island on foot to survive.",
    aesthetic:
      "lush tropical greens and torrential rain, awe-struck low-angle hero shots, flashlight beams and flare-red emergency lighting, trembling water glasses, humid naturalistic 35mm texture",
    vibe: "creature-feature awe",
  },
  {
    id: "shutter-island",
    title: "Shutter Island",
    year: 2010,
    director: "Martin Scorsese",
    synopsis:
      "A U.S. Marshal investigates the impossible disappearance of a patient from a hurricane-battered island asylum, and the deeper he digs into the hospital's experiments the more his own memories turn against him.",
    aesthetic:
      "storm-slate greys and sickly greens, brutalist wet stone corridors, dread-heavy dolly moves, hallucinatory dissolves, cold key light on faces, 1950s period gloom",
    vibe: "paranoid psychological noir",
  },
  {
    id: "the-godfather",
    title: "The Godfather",
    year: 1972,
    director: "Francis Ford Coppola",
    synopsis:
      "The youngest son of a New York crime dynasty returns from the war determined to stay clean, but an assassination attempt on his father pulls him into the family business until he becomes the most ruthless don of all.",
    aesthetic:
      "amber-and-shadow interiors, sepia gold highlights, faces half-lost in darkness, formal static compositions, velvet operatic stillness, 1940s tailoring and cigar haze",
    vibe: "operatic crime saga",
  },
  {
    id: "the-matrix",
    title: "The Matrix",
    year: 1999,
    director: "The Wachowskis",
    synopsis:
      "A burnt-out hacker learns that his world is a simulation feeding sedated humans to machines, is freed into a scorched real world, and trains to bend the simulation's rules as the prophesied one.",
    aesthetic:
      "green-tinted digital rain, high-contrast black leather and chrome, sterile cyan reality, wire-fu slow motion and frozen bullet arcs, dutch angles, hard rim light",
    vibe: "cyberpunk kung-fu",
  },
  {
    id: "titanic",
    title: "Titanic",
    year: 1997,
    director: "James Cameron",
    synopsis:
      "A penniless artist and a first-class fiancee fall in love aboard the maiden voyage of the world's largest liner, then must survive the night the ship strikes an iceberg and tilts into the freezing Atlantic.",
    aesthetic:
      "gilded Edwardian interiors against black ocean, golden lamplight and icy blue moonlight, sweeping crane moves along the hull, breath fog and rising water, epic scale silhouettes",
    vibe: "epic disaster romance",
  },
  {
    id: "pulp-fiction",
    title: "Pulp Fiction",
    year: 1994,
    director: "Quentin Tarantino",
    synopsis:
      "Two philosophizing hitmen, a boxer who refuses to take a fall, and a gangster's wife collide across a scrambled Los Angeles day of briefcases, overdoses, and diner robberies.",
    aesthetic:
      "saturated retro-diner reds and blacks, trunk shots and low wide angles, deadpan long takes, neon signage on wet asphalt, 1970s exploitation grain over 1990s cool",
    vibe: "nonlinear pulp crime",
  },
  {
    id: "the-shining",
    title: "The Shining",
    year: 1980,
    director: "Stanley Kubrick",
    synopsis:
      "A struggling writer takes a winter caretaking job at an isolated mountain hotel with his wife and psychic son; the building's ghosts feed his madness until he hunts his own family through the snowbound maze.",
    aesthetic:
      "symmetrical one-point-perspective corridors, gliding steadicam at child height, orange-and-teal 1970s carpet patterns, blizzard whites, unblinking wide lenses, clinical dread",
    vibe: "geometric horror",
  },
  {
    id: "alien",
    title: "Alien",
    year: 1979,
    director: "Ridley Scott",
    synopsis:
      "The crew of a commercial towing ship answers a distress signal on a desolate moon and carries aboard an organism that grows inside one of them, then hunts the rest through the vessel's corridors.",
    aesthetic:
      "industrial grime and dripping condensation, cramped low-ceiling corridors, blue-white strobes against amber consoles, chiaroscuro shadows hiding the creature, analogue tape hiss",
    vibe: "haunted-house sci-fi",
  },
  {
    id: "gladiator",
    title: "Gladiator",
    year: 2000,
    director: "Ridley Scott",
    synopsis:
      "A betrayed Roman general is enslaved, becomes the crowd's favorite gladiator in the provinces, and fights his way to the Colosseum to take revenge on the emperor who murdered his family.",
    aesthetic:
      "dust-and-bleach desaturated bronze, shafts of dusty sunlight in the arena, shuttered high-shutter-speed combat, wheat fields in soft memory glow, monumental crowd scale",
    vibe: "sword-and-sandal revenge",
  },
  {
    id: "inception",
    title: "Inception",
    year: 2010,
    director: "Christopher Nolan",
    synopsis:
      "A thief who steals secrets inside dreams assembles a crew to plant an idea in an heir's mind, descending through nested dream layers where time dilates and the architecture folds against them.",
    aesthetic:
      "steel blues and concrete greys, impossible folding cityscapes, rotating corridors and zero-gravity hotel fights, brutalist symmetry, slow-motion collapse of glass and water",
    vibe: "architectural heist puzzle",
  },
  {
    id: "forrest-gump",
    title: "Forrest Gump",
    year: 1994,
    director: "Robert Zemeckis",
    synopsis:
      "A slow-witted, big-hearted Alabama man accidentally runs through three decades of American history, from war and ping-pong diplomacy to a shrimping fortune, while waiting for his childhood love.",
    aesthetic:
      "soft nostalgic warmth, feather-light drifting camera, golden hour on southern roads and bus benches, archival newsreel textures, gentle wide vistas",
    vibe: "American fable",
  },
  {
    id: "the-dark-knight",
    title: "The Dark Knight",
    year: 2008,
    director: "Christopher Nolan",
    synopsis:
      "A masked vigilante, an idealistic district attorney, and an honest cop close in on organized crime in Gotham until an anarchist in clown paint turns the city's hope into a series of impossible choices.",
    aesthetic:
      "sodium-orange city night against inky black, IMAX-wide skyline plates, handheld urban chaos, sterile hospital fluorescents, kinetic practical car stunts, hard clean digital blacks",
    vibe: "urban crime opera",
  },
  {
    id: "mad-max-fury-road",
    title: "Mad Max: Fury Road",
    year: 2015,
    director: "George Miller",
    synopsis:
      "In a water-starved wasteland, a scarred drifter and a rebel commander flee a warlord's army across the desert in an armored war rig carrying his escaped brides.",
    aesthetic:
      "hyper-saturated orange desert and teal night, center-framed chaos, whip-fast undercranked action, flame-belching chrome vehicles, sandstorm spectacle, blistering high-contrast sun",
    vibe: "kinetic wasteland chase",
  },
  {
    id: "jaws",
    title: "Jaws",
    year: 1975,
    director: "Steven Spielberg",
    synopsis:
      "When a great white shark starts killing swimmers off a summer resort island, a water-shy police chief, a marine biologist, and a grizzled shark hunter set out on a small boat to kill it.",
    aesthetic:
      "sunlit vacation blues turning oppressive, low waterline point-of-view shots, sudden dolly-zoom panic, salt-bleached 1970s film grain, hull creaks and open horizon dread",
    vibe: "sunlit ocean terror",
  },
  {
    id: "star-wars-a-new-hope",
    title: "Star Wars: A New Hope",
    year: 1977,
    director: "George Lucas",
    synopsis:
      "A farm boy on a desert planet finds a droid carrying stolen plans for a planet-killing battle station, joins a smuggler and an old knight, and rescues a princess before flying the trench run that destroys it.",
    aesthetic:
      "twin-sun desert ochres and starship white, used-future scuffed metal, wipe transitions, model-work starfields and laser streaks, mythic silhouettes against horizons",
    vibe: "space-opera myth",
  },
  {
    id: "silence-of-the-lambs",
    title: "The Silence of the Lambs",
    year: 1991,
    director: "Jonathan Demme",
    synopsis:
      "An FBI trainee bargains with an imprisoned cannibal psychiatrist for insight into a serial killer who skins his victims, trading pieces of her own childhood trauma for each clue.",
    aesthetic:
      "clinical institutional greens, unnervingly direct eye-line close-ups, night-vision greens in the final basement, damp cellars and moth-wing detail, quiet claustrophobia",
    vibe: "procedural dread",
  },
  {
    id: "the-lord-of-the-rings",
    title: "The Lord of the Rings: The Fellowship of the Ring",
    year: 2001,
    director: "Peter Jackson",
    synopsis:
      "A hobbit inherits a ring that would hand the world to a dark lord and sets out with an unlikely fellowship to carry it across mountains, mines, and enemy country toward the only fire that can destroy it.",
    aesthetic:
      "sweeping helicopter vistas of green highlands, torchlit black dwarven halls, misty forest silver, painterly deep-focus scale contrasts between small figures and vast landscapes",
    vibe: "high-fantasy quest",
  },
  {
    id: "fight-club",
    title: "Fight Club",
    year: 1999,
    director: "David Fincher",
    synopsis:
      "An insomniac office drone meets a charismatic soap salesman, and their basement bare-knuckle club metastasizes into an anti-consumerist army that the narrator slowly realizes he never actually controlled.",
    aesthetic:
      "sickly green-yellow grade, grimy basements and derelict houses, impossible camera moves through objects, flicker frames and glitch inserts, cold urban night",
    vibe: "grimy anarchic satire",
  },
  {
    id: "e-t",
    title: "E.T. the Extra-Terrestrial",
    year: 1982,
    director: "Steven Spielberg",
    synopsis:
      "A lonely suburban boy hides a stranded alien in his bedroom, and as the creature sickens far from home the children race government agents to get him back to his ship.",
    aesthetic:
      "backlit fog and bicycle silhouettes against the moon, warm suburban interiors, kid-height camera, hazmat-white intrusion, tender spielbergian magic-hour glow",
    vibe: "suburban wonder",
  },
] as const;

export function movieById(id: string): Movie | undefined {
  return MOVIES.find((m) => m.id === id);
}
