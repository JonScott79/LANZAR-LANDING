/*
    web-studio.ts

    Building configuration for the LANZAR Design Studio (Butterfly-Roof Studio).

    Responsibilities

    - Map the butterfly-roof studio landmark to /web
    - Define all 8 interactive Design Floor stations (Capabilities Wall, Portfolio Gallery,
      Pricing Console, Service Brief Desk, Meet Jon Bench, Consultation Terminal,
      Penny's CharacterAnchorSlot, and Courtyard Exit Airlock)
*/

import { LANZAR_CHARACTERS } from '../characters';
import type { BuildingConfig } from './types';

// =====================================
// Web Studio Config
// =====================================

export const WEB_STUDIO_BUILDING: BuildingConfig = {
  id: 'web-studio',
  landmarkKey: 'designStudio',
  name: 'Web Studio',
  buildingName: 'Design Studio',
  shortLabel: 'WEB STUDIO',
  signageText: 'WEB STUDIO',
  worldPosition: {
    lat: 4,
    lon: -24,
    yaw: -0.35,
    scale: 1.12,
    beaconHeight: 0.58
  },
  accentColor: '#f46b45',
  status: 'ACCEPTING MISSIONS',
  tagline: 'Websites Worth Remembering.',
  description:
    'Custom-engineered websites, interactive web applications, branding, and performance-first digital systems with zero bloated templates. Step inside the butterfly-roof studio to inspect capabilities, active builds, flat-rate pricing, and book a free briefing.',
  highlights: [
    'Flat-rate starting points ($500 / $1,200 / $5,000 + Custom Quote)',
    'Escape the SaaS Trap — code you own outright',
    'Built-in technical SEO & Core Web Vitals optimization'
  ],
  featured: true,
  hasInterior: true,
  enterLabel: 'Enter Web Studio →',
  character: LANZAR_CHARACTERS.penny,
  primaryAction: {
    label: 'Explore Web Studio',
    href: '/web',
    external: false
  },
  interior: {
    roomTitle: 'DESIGN FLOOR',
    roomSubtitle: 'BUTTERFLY-ROOF DESIGN STUDIO // CREATIVE ENGINEERING',
    objects: [
      {
        id: 'capabilities-wall',
        name: 'Capabilities Wall',
        shortLabel: 'Capabilities',
        category: 'display',
        position: [-2.45, 0, -1.95],
        cameraOffset: [1.95, 1.72, 2.55],
        accentColor: '#f46b45',
        subtitle: 'MISSION CAPABILITIES // 5 SERVICES',
        description:
          'Custom website design, custom web applications, brand identity (Custom Quote), hosting & ongoing support, and built-in technical SEO engineered from day one.',
        highlights: [
          'Custom Website Design & Web Applications',
          'Brand Identity & Design — Custom Quote',
          'Hosting, Ongoing Support & Technical SEO'
        ],
        cta: {
          label: 'Explore Capabilities',
          action: 'open-web-capabilities'
        }
      },
      {
        id: 'portfolio-gallery',
        name: 'Active Missions Gallery',
        shortLabel: 'Portfolio',
        category: 'gallery',
        position: [0, 0, -2.55],
        cameraOffset: [0.35, 1.82, 3.85],
        accentColor: '#38bdf8',
        subtitle: 'PORTFOLIO // BUILD IN PUBLIC',
        description:
          'Inspect five verified LANZAR missions spanning live production deployments, active beta builds, and our WPI research collaboration — honestly labeled by lifecycle.',
        highlights: [
          'LANZAR Mothership (FLAGSHIP) & Threadline (ACTIVE DEV)',
          'ThermoPredict (BUILDING · WPI collaboration)',
          'Stir My Coffee™ & LANZAR IT (LIVE)'
        ],
        cta: {
          label: 'Open Active Missions',
          action: 'open-web-portfolio'
        }
      },
      {
        id: 'pricing-console',
        name: 'Pricing Console',
        shortLabel: 'Pricing',
        category: 'pricing',
        position: [2.45, 0, -1.85],
        cameraOffset: [-1.95, 1.72, 2.45],
        accentColor: '#f5c444',
        subtitle: 'OFFICIAL PUBLIC RATES // TRANSPARENT SCOPING',
        description:
          'Straightforward starting prices with no hidden fees or retainer traps. Every website includes responsive design, basic SEO, performance optimization, HTTPS, free consultation, and fixed project pricing.',
        highlights: [
          'Landing Page — Starting at $500',
          'Business Website — Starting at $1,200',
          'Custom Solutions — Starting at $5,000 · Brand: Custom Quote'
        ],
        cta: {
          label: 'Open Pricing Console',
          action: 'open-web-pricing'
        }
      },
      {
        id: 'service-brief-desk',
        name: 'Service Brief Drafting Table',
        shortLabel: 'Service Brief',
        category: 'brief',
        position: [-2.6, 0, 0.25],
        cameraOffset: [2.25, 1.72, 1.45],
        accentColor: '#14b8a6',
        subtitle: 'ESCAPE THE SAAS TRAP // FULL BRIEF',
        description:
          'Stop paying monthly forever for a website you don’t own. Read the complete custom web design & development brief covering architecture, design, clean engineering, and optimization.',
        highlights: [
          'Code ownership — no WordPress bloat or plugin debt',
          'Architecture, Design, Development & Optimization',
          'Direct founder involvement from start to launch'
        ],
        cta: {
          label: 'Read Service Brief',
          action: 'open-web-brief'
        }
      },
      {
        id: 'meet-jon-bench',
        name: 'Meet Jon Workbench',
        shortLabel: 'Meet Jon',
        category: 'founder',
        position: [2.6, 0, 0.35],
        cameraOffset: [-2.25, 1.72, 1.4],
        accentColor: '#f5c444',
        subtitle: 'FOUNDER // HUDSON, MASSACHUSETTS',
        description:
          'Meet the veteran web designer, developer, and founder behind LANZAR. Approach every project across technology, business, psychology, economics, and design.',
        highlights: [
          'Work directly with the founder — zero outsourcing',
          'Every animation, color, button & line has a purpose',
          'Connected directly to your free briefing'
        ],
        cta: {
          label: 'Read Meet Jon',
          action: 'open-web-meet-jon'
        }
      },
      {
        id: 'consultation-terminal',
        name: 'Consultation Terminal',
        shortLabel: 'Consult',
        category: 'consult',
        position: [1.55, 0, 1.75],
        cameraOffset: [-1.45, 1.7, -2.2],
        accentColor: '#f46b45',
        subtitle: 'READY FOR LAUNCH // FREE BRIEFING',
        description:
          'Initiate your project directly via Calendly, email, or phone. Honest advice, clear scoping, zero sales pressure, and no obligation.',
        highlights: [
          'Calendly booking: web-design-consultation',
          'Direct email: jon@lanzar.me',
          'Phone: (508) 571-8819'
        ],
        cta: {
          label: 'Schedule Free Briefing',
          action: 'open-web-consultation'
        }
      },
      {
        id: 'penny-podium',
        name: 'Penny’s Creative Station',
        shortLabel: 'Penny Slot',
        category: 'character',
        position: [-1.25, 0, 0.85],
        cameraOffset: [1.3, 1.6, 2.05],
        accentColor: '#f46b45',
        subtitle: 'CHARACTER INTEGRATION SLOT // PENDING 3D CONCEPT',
        description:
          'Reserved studio anchor and interaction hook for Penelope (Penny) — cream bow blouse, navy circle skirt with rocket & starbursts, and her "Build · Test · Improve!" clipboard. Her finalized 3D figurine awaits approval of the permanent 3D concept library.',
        highlights: [
          'Placement & hover/click interaction hooks active',
          'Zero placeholder mannequin or portrait substitution',
          'Ready to mount approved 3D model'
        ],
        characterConceptReady: false,
        dialogues: [
          'Build · Test · Improve! Welcome to the Butterfly-Roof Design Studio — inspect the stations to see how we engineer websites worth remembering.',
          'Penny’s 3D character figurine is gated on the permanent 3D concept library (Pythos master style anchor first).',
          'Start at the Capabilities Wall, explore Active Missions, check official flat-rate Pricing, or jump straight to the Consultation Terminal.'
        ],
        cta: {
          label: 'Next Note',
          action: 'next-dialogue'
        }
      },
      {
        id: 'studio-exit',
        name: 'Courtyard Airlock',
        shortLabel: 'Exit',
        category: 'exit',
        position: [-2.15, 0, 1.85],
        cameraOffset: [1.9, 1.55, -1.9],
        accentColor: '#14b8a6',
        subtitle: 'RETURN TO STUDIO EXTERIOR',
        description:
          'Step back outside onto the butterfly-roof plaza to orbit the planet or visit another LANZAR facility.',
        highlights: [
          'Returns smoothly to Web Studio exterior view',
          'Full planetary world always one click away'
        ],
        cta: {
          label: 'Exit to Exterior',
          action: 'exit-interior'
        }
      }
    ]
  }
};
