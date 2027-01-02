/*
    characters.ts

    Centralized cast registry for LANZAR world inhabitants.

    Responsibilities

    - Define approved character-to-building assignments, official disciplines, and personalities
    - Enforce the Product Liaison Rule: products with their own mascot use that mascot
      (Pythos -> PYTHOS, Coffee Cop -> Stir My Coffee); products without a mascot are
      assigned the best-suited core cast member by discipline
    - Preserve original signature visual traits for unified 3D figurines
    - Supply portrait URLs, roles, greetings, and roaming waypoints
*/

// =====================================
// Types
// =====================================

export type CharacterId =
  | 'pythos'
  | 'stella'
  | 'penny'
  | 'pete'
  | 'mina'
  | 'rusty'
  | 'coffee-cop';

export type CharacterBehavior = 'stationed' | 'roaming';

export type CastGroup = 'core' | 'mascot';

export interface RoamingWaypoint {
  label: string;
  lat: number;
  lon: number;
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  displayName: string;
  castGroup: CastGroup;
  discipline: string;
  role: string;
  assignedBuildingId: string | null;
  behavior: CharacterBehavior;
  portraitUrl: string;
  signatureTraits: string[];
  exteriorGreeting: string;
  roamingWaypoints?: RoamingWaypoint[];
}

// =====================================
// Approved Cast Registry & Product Mascots
// =====================================

export const LANZAR_CHARACTERS: Record<CharacterId, CharacterProfile> = {
  pythos: {
    id: 'pythos',
    name: 'Pythos',
    displayName: 'Pythos',
    castGroup: 'mascot',
    discipline: 'PYTHOS Mascot',
    role: 'Mathematics & Physics Oracle (Product Mascot)',
    assignedBuildingId: 'pythos',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/Pythos/pythos-headshot.webp',
    signatureTraits: [
      'Cream classical toga with teal hem trim',
      'Coral-and-navy shoulder clasp medallion',
      'Silver beard and wavy hair',
      'Teal philosopher headband with trailing ribbons',
      'Floating glowing coral-orange and teal icosahedron'
    ],
    exteriorGreeting:
      'Greetings, traveler! Step inside the observatory — I have equations and simulations waiting.'
  },
  'coffee-cop': {
    id: 'coffee-cop',
    name: 'Coffee Cop',
    displayName: 'Coffee Cop',
    castGroup: 'mascot',
    discipline: 'Stir My Coffee™ Mascot',
    role: 'Coffee Police Liaison (Product Mascot)',
    assignedBuildingId: 'coffee',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/coffee-cop/coffee-cop-headshot.webp',
    signatureTraits: [
      'Peaked coffee-brown police cap with glossy dark visor',
      'Metallic gold police shield badge with roasted coffee bean emblem',
      'Heart-shaped cream penguin face mask with rosy cheeks',
      'Steaming white takeout coffee cup with kraft bean sleeve'
    ],
    exteriorGreeting:
      "Freeze! Don't enable bad coffee — step inside the Coffee Police Precinct to check the Patrol Map and Coffeenomics!"
  },
  stella: {
    id: 'stella',
    name: 'Stella',
    displayName: 'Stella',
    castGroup: 'core',
    discipline: 'Customer Relations',
    role: 'Customer Relations & Primary Ambassador',
    assignedBuildingId: 'lanzar-id',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/stella/stella-headshot.webp',
    signatureTraits: [
      'Cobalt-blue white polka-dot 1950s dress',
      'Crisp white collar and gloves',
      'Red belt with gold buckle',
      'Red polka-dot bow headband',
      'STELLA rocket nametag'
    ],
    exteriorGreeting:
      'Welcome! I lead Customer Relations across LANZAR — step right in and I’ll help you get started.'
  },
  penny: {
    id: 'penny',
    name: 'Penny',
    displayName: 'Penelope "Penny"',
    castGroup: 'core',
    discipline: 'Engineering',
    role: 'Engineering & Web Studio Builder',
    assignedBuildingId: 'web-studio',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/Penelope/penny-headshot.webp',
    signatureTraits: [
      'Cream bow blouse with LANZAR patch',
      'Sweeping navy circle skirt with starburst and rocket motif',
      'Red pen',
      '"Build · Test · Improve!" clipboard'
    ],
    exteriorGreeting:
      'Hi there! Ready to engineer a website or application people actually remember? Let’s sketch your flight plan.'
  },
  pete: {
    id: 'pete',
    name: 'Pete',
    displayName: 'Peter "Pete"',
    castGroup: 'core',
    discipline: 'Physicist',
    role: 'Physicist & Systems Analyst',
    assignedBuildingId: 'threadline',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/Peter/pete-headshot.webp',
    signatureTraits: [
      'Shearling leather aviator bomber jacket',
      'LANZAR and Atom jacket patches',
      'Sunglasses',
      'Navy rocket tie',
      'Khaki trousers'
    ],
    exteriorGreeting:
      'All telemetry channels nominal. Step over to Threadline to turn scattered messages into crystal-clear timelines.'
  },
  mina: {
    id: 'mina',
    name: 'Mina',
    displayName: 'Mina',
    castGroup: 'core',
    discipline: 'Art',
    role: 'Art & Creative Direction · LANZAR Ambassador',
    assignedBuildingId: 'hq',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/Mina/mina-headshot.webp',
    signatureTraits: [
      'Red polka-dot hair bow',
      'Red neckerchief',
      'Dark vintage updo',
      'LANZAR and Atom patches',
      'Vintage LANZAR rocket travel briefcase'
    ],
    exteriorGreeting:
      'Welcome to LANZAR Headquarters! I lead Art & Creative Direction — let me show you the story behind our world.'
  },
  rusty: {
    id: 'rusty',
    name: 'Rusty',
    displayName: 'Rusty',
    castGroup: 'core',
    discipline: 'Games',
    role: 'Games & Interactive Lab Engineer',
    assignedBuildingId: 'labs',
    behavior: 'roaming',
    portraitUrl: '/assets/characters/Rusty/rusty-headshot.webp',
    signatureTraits: [
      'Blue-and-cream LANZAR varsity jacket with Atom and rocket patches',
      'White hoodie',
      'Backwards rocket cap',
      'Headphones around neck',
      'Backpack and controller'
    ],
    exteriorGreeting:
      'Hey! Just tuning game mechanics, monorail relays, and new prototypes — come check out what’s running in Labs!',
    roamingWaypoints: [
      { label: 'Web Studio Coast', lat: -16, lon: -44 },
      { label: 'Monorail Bay', lat: 12, lon: 18 },
      { label: 'Launch Complex', lat: -4, lon: 62 },
      { label: 'Observatory Terrace', lat: 36, lon: -64 },
      { label: 'Operations Plaza', lat: -30, lon: 18 }
    ]
  }
};

// =====================================
// Helpers
// =====================================

export function getCharacterById(id: CharacterId): CharacterProfile {
  return LANZAR_CHARACTERS[id];
}

export function getAllCharacters(): CharacterProfile[] {
  return Object.values(LANZAR_CHARACTERS);
}
