/*
    characters.ts

    Centralized cast registry for LANZAR world inhabitants.

    Responsibilities

    - Define approved character-to-building assignments and personalities
    - Preserve original signature visual traits for unified 3D figurines
    - Supply portrait URLs, roles, greetings, and roaming waypoints
*/

// =====================================
// Types
// =====================================

export type CharacterId = 'pythos' | 'stella' | 'penny' | 'pete' | 'mina' | 'rusty';

export type CharacterBehavior = 'stationed' | 'roaming';

export interface RoamingWaypoint {
  label: string;
  lat: number;
  lon: number;
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  displayName: string;
  role: string;
  assignedBuildingId: string | null;
  behavior: CharacterBehavior;
  portraitUrl: string;
  referenceArtUrl: string;
  signatureTraits: string[];
  exteriorGreeting: string;
  roamingWaypoints?: RoamingWaypoint[];
}

// =====================================
// Approved Cast Registry
// =====================================

export const LANZAR_CHARACTERS: Record<CharacterId, CharacterProfile> = {
  pythos: {
    id: 'pythos',
    name: 'Pythos',
    displayName: 'Pythos',
    role: 'Mathematics & Physics Oracle',
    assignedBuildingId: 'pythos',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/Pythos/pythos-headshot.webp',
    referenceArtUrl: 'C:/Projects/lanzar/_images/characters/Pythos/pythos-headshot.jpg',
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
  stella: {
    id: 'stella',
    name: 'Stella',
    displayName: 'Stella',
    role: 'Identity & Developer Concierge',
    assignedBuildingId: 'lanzar-id',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/stella/stella-headshot.webp',
    referenceArtUrl: 'C:/Projects/lanzar/_images/characters/stella/stella-blue-white-dots-bob.png',
    signatureTraits: [
      'Cobalt-blue white polka-dot 1950s dress',
      'Crisp white collar and gloves',
      'Red belt with gold buckle',
      'Red polka-dot bow headband',
      'STELLA rocket nametag'
    ],
    exteriorGreeting:
      'Welcome to LANZAR ID! Ready to wire secure multi-tenant authentication into your app?'
  },
  penny: {
    id: 'penny',
    name: 'Penny',
    displayName: 'Penelope "Penny"',
    role: 'Creative Builder & UX Strategist',
    assignedBuildingId: 'web-studio',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/Penelope/penny-headshot.webp',
    referenceArtUrl: 'C:/Projects/lanzar/_images/characters/Penelope/penelope-penny-prototype.png',
    signatureTraits: [
      'Cream bow blouse with LANZAR patch',
      'Sweeping navy circle skirt with starburst and rocket motif',
      'Red pen',
      '"Build · Test · Improve!" clipboard'
    ],
    exteriorGreeting:
      'Hi there! Ready to design a website people actually remember? Let’s sketch your flight plan.'
  },
  pete: {
    id: 'pete',
    name: 'Pete',
    displayName: 'Peter "Pete"',
    role: 'Systems Analyst & Test Pilot',
    assignedBuildingId: 'threadline',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/Peter/pete-headshot.webp',
    referenceArtUrl: 'C:/Projects/lanzar/_images/characters/Peter/peter-pete-prototype.png',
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
    role: 'LANZAR Ambassador & Marketing Representative',
    assignedBuildingId: 'hq',
    behavior: 'stationed',
    portraitUrl: '/assets/characters/Mina/mina-headshot.webp',
    referenceArtUrl: 'C:/Projects/lanzar/_images/characters/Mina/mina-001.png',
    signatureTraits: [
      'Red polka-dot hair bow',
      'Red neckerchief',
      'Dark vintage updo',
      'LANZAR and Atom patches',
      'Vintage LANZAR rocket travel briefcase'
    ],
    exteriorGreeting:
      'Welcome to LANZAR Headquarters! Let me show you the story behind everything we’re building.'
  },
  rusty: {
    id: 'rusty',
    name: 'Rusty',
    displayName: 'Rusty',
    role: 'Labs & Roaming Field Engineer',
    assignedBuildingId: 'labs',
    behavior: 'roaming',
    portraitUrl: '/assets/characters/Rusty/rusty-headshot.webp',
    referenceArtUrl: 'C:/Projects/lanzar/_images/characters/Rusty/rusty-001.png',
    signatureTraits: [
      'Blue-and-cream LANZAR varsity jacket with Atom and rocket patches',
      'White hoodie',
      'Backwards rocket cap',
      'Headphones around neck',
      'Backpack and controller'
    ],
    exteriorGreeting:
      'Hey! Just tuning the monorail relays and testing a new prototype — come check out what’s running in Labs!',
    roamingWaypoints: [
      { label: 'LANZAR Labs', lat: -8, lon: -40 },
      { label: 'Monorail Bay', lat: 12, lon: 18 },
      { label: 'Launch Complex', lat: -6, lon: 50 },
      { label: 'Observatory Terrace', lat: 38, lon: -28 },
      { label: 'Operations Plaza', lat: -20, lon: 18 }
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
