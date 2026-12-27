'use strict';

/**
 * Curated seed exhibits for The Museum of Almosts.
 * All entries are fictional dummy exhibits — no real personal data.
 */

const CATEGORIES = {
  'unsent-drafts': {
    id: 'unsent-drafts',
    label: 'Unsent Drafts',
    wingSubtitle: 'Words that waited at the edge of Send',
    artifactLabel: 'Ready-to-Send Message'
  },
  'abandoned-ideas': {
    id: 'abandoned-ideas',
    label: 'Abandoned Ideas',
    wingSubtitle: 'Sparks scribbled on receipts and margins',
    artifactLabel: 'Opening Passage'
  },
  'closed-tabs': {
    id: 'closed-tabs',
    label: 'Closed Tabs',
    wingSubtitle: 'Curiosities lost to a late-night restart',
    artifactLabel: 'Distilled Field Note'
  },
  'failed-resolutions': {
    id: 'failed-resolutions',
    label: 'Failed Resolutions',
    wingSubtitle: 'Promises made to a kinder future self',
    artifactLabel: '10-Minute Today Plan'
  },
  'unfinished-projects': {
    id: 'unfinished-projects',
    label: 'Unfinished Projects',
    wingSubtitle: 'Half-built workshops gathering quiet dust',
    artifactLabel: 'Shippable v0.1 Blueprint'
  }
};

const SEED_EXHIBITS = [
  {
    id: 'moa-001',
    catalogNumber: 'MOA-001',
    title: 'Apology to Marcus After the Missed Graduation',
    dateAlmostDone: '2024-05-19',
    category: 'unsent-drafts',
    status: 'almost',
    medium: 'Notes App Draft · 142 words, 4 revisions',
    story: 'Typed on the train home after skipping his ceremony because of a work deadline that turned out not to matter. Rewrote the first sentence four times until the guilt felt heavier than the silence, then locked the phone.',
    revivedAt: null,
    artifact: null
  },
  {
    id: 'moa-002',
    catalogNumber: 'MOA-002',
    title: 'The Lighthouse Keeper Who Forgot the Sea',
    dateAlmostDone: '2023-11-04',
    category: 'abandoned-ideas',
    status: 'almost',
    medium: 'Voice Memo & Napkin Outline · Chapter 1 Never Started',
    story: 'A quiet novel about an inland town that keeps a functioning lighthouse on a dry hill, and the caretaker who refuses to turn it off. Filled three notebook pages with weather descriptions and never wrote line one.',
    revivedAt: null,
    artifact: null
  },
  {
    id: 'moa-003',
    catalogNumber: 'MOA-003',
    title: 'Run Every Morning Before Sunrise',
    dateAlmostDone: '2025-01-08',
    category: 'failed-resolutions',
    status: 'almost',
    medium: 'New Year Pledge · Brand-New Shoes by the Door',
    story: 'Bought reflective laces and set a 5:45 AM alarm for the first week of January. Made it to day three before freezing rain arrived; the shoes have sat neatly beside the radiator ever since, waiting without judgment.',
    revivedAt: null,
    artifact: null
  },
  {
    id: 'moa-004',
    catalogNumber: 'MOA-004',
    title: 'How to Bake Real Sourdough Without a Dutch Oven',
    dateAlmostDone: '2024-08-22',
    category: 'closed-tabs',
    status: 'almost',
    medium: 'Browser Tab #37 of 64 · Open for 19 Days',
    story: 'Left open in a pinned window after tasting a warm country loaf at a Sunday market. Survived two OS updates before a hurried "Close All Tabs" erased the recipe along with an entire afternoon of quiet ambition.',
    revivedAt: null,
    artifact: null
  },
  {
    id: 'moa-005',
    catalogNumber: 'MOA-005',
    title: 'Grandmother\'s Recipe Cassette Digitizer',
    dateAlmostDone: '2024-03-11',
    category: 'unfinished-projects',
    status: 'almost',
    medium: 'USB Tape Deck & Half-Named Folder · 2 of 9 Tapes Done',
    story: 'Started converting the old kitchen cassettes where she narrated soup recipes between radio songs. Stopped after tape two when the audio hum needed filtering, promising to return on a quieter weekend.',
    revivedAt: null,
    artifact: null
  },
  {
    id: 'moa-006',
    catalogNumber: 'MOA-006',
    title: 'Thank-You Letter to Mr. Okafor, Tenth-Grade Chemistry',
    dateAlmostDone: '2024-06-30',
    category: 'unsent-drafts',
    status: 'almost',
    medium: 'Gmail Draft · No Subject Line',
    story: 'Found his school retirement notice online and wanted to tell him that the afternoon he stayed late to explain titration changed how I thought about being capable. Worried it would sound strange twelve years later.',
    revivedAt: null,
    artifact: null
  },
  {
    id: 'moa-007',
    catalogNumber: 'MOA-007',
    title: 'A Pocket Field Guide to Urban Birdsong at Dusk',
    dateAlmostDone: '2024-04-15',
    category: 'abandoned-ideas',
    status: 'almost',
    medium: 'Illustrated Zine Mockup · 4 Pencil Sketches',
    story: 'Dreamed up while waiting for a delayed bus beneath sycamore trees alive with starlings. Imagined a foldable pocket pamphlet translating city bird calls into tiny poems for tired commuters.',
    revivedAt: null,
    artifact: null
  },
  {
    id: 'moa-008',
    catalogNumber: 'MOA-008',
    title: 'Read One Paper Book a Month Without Touching a Phone',
    dateAlmostDone: '2024-09-02',
    category: 'failed-resolutions',
    status: 'almost',
    medium: 'Nightstand Stack · Bookmark Permanently on Page 41',
    story: 'Cleared the bedside table and placed a single linen-bound paperback beneath the lamp. Fell asleep after three pages on Tuesday, checked a notification on Wednesday, and let the stack grow silent.',
    revivedAt: null,
    artifact: null
  },
  {
    id: 'moa-009',
    catalogNumber: 'MOA-009',
    title: 'Intro to Japanese Joinery Without Nails or Screws',
    dateAlmostDone: '2025-02-03',
    category: 'closed-tabs',
    status: 'almost',
    medium: 'YouTube Watch Later & 3 Diagram Articles · 1:14 AM',
    story: 'Watched a craftsperson tap two cedar beams together until the seam vanished like magic. Bookmarked a beginner\'s chisel list at 1 AM, convinced a single wooden stool could restore calm to the apartment.',
    revivedAt: null,
    artifact: null
  },
  {
    id: 'moa-010',
    catalogNumber: 'MOA-010',
    title: 'Neighborhood Little Free Library Rainproof Roof',
    dateAlmostDone: '2024-10-18',
    category: 'unfinished-projects',
    status: 'almost',
    medium: 'Cedar Planks on the Balcony · Measured Twice, Cut Once',
    story: 'Noticed the corner book box leaking onto paperbacks every autumn storm. Bought cedar shingles and brass hinges, sketched the overhang, then tucked the wood under a tarp when winter arrived early.',
    revivedAt: null,
    artifact: null
  },
  {
    id: 'moa-011',
    catalogNumber: 'MOA-011',
    title: 'Checking In on Elena After Her Move to Lisbon',
    dateAlmostDone: '2024-07-12',
    category: 'unsent-drafts',
    status: 'revived',
    medium: 'Messaging App Draft · "Hey! So sorry it\'s been—"',
    story: 'Every time a postcard-worthy sunset appeared, I thought of her new balcony and felt embarrassed that six months had slipped by without a word. Kept waiting for enough free time to write a worthy essay.',
    revivedAt: '2026-12-25T16:20:00.000Z',
    artifact: {
      artifactType: 'Ready-to-Send Message',
      title: 'A Three-Sentence Bridge Across Six Months',
      content: 'Hey Elena — I saw the late-afternoon light today and thought of you in Lisbon, no excuse for the quiet stretch except life moving too fast. I hope the new neighborhood is starting to feel like yours and that you\'ve found a favorite bakery on your street. No need to write a novel back; I\'d love to hear one small thing that made you smile this week.',
      curatorNote: 'Long silences rarely need a grand apology; they only need a warm doorway back into conversation.',
      estimatedTime: '20 seconds to send',
      boxPath: '/MuseumOfAlmosts/CompletedWing/MOA-011-elena-lisbon.md'
    }
  },
  {
    id: 'moa-012',
    catalogNumber: 'MOA-012',
    title: 'Learn Three Chords on the Dust-Covered Acoustic Guitar',
    dateAlmostDone: '2024-01-27',
    category: 'failed-resolutions',
    status: 'revived',
    medium: 'Corner Stand · One Untuned B-String',
    story: 'Promised to practice thirty minutes every evening until my fingertips toughened up. The perfectionism of "thirty minutes" turned into zero minutes whenever the workday ran past seven.',
    revivedAt: '2026-12-26T18:05:00.000Z',
    artifact: {
      artifactType: '10-Minute Today Plan',
      title: 'Ten Minutes With Only Two Chords',
      content: 'Min 0–2: Pick up the guitar without a tuner app—just pluck each string gently to wake up the wood and tune the B-string by ear against the 4th fret of G.\nMin 2–6: Switch slowly between Em and G on four steady downstrokes (count 1-2-3-4 out loud, ignoring buzzed strings).\nMin 6–9: Play that two-chord loop softly while humming any melody that comes to mind—no tabs, no recording.\nMin 9–10: Set the guitar back within arm\'s reach of the sofa so tomorrow\'s friction is zero.',
      curatorNote: 'A ten-minute reunion beats a thirty-minute promise that never begins.',
      estimatedTime: '10 minutes today',
      boxPath: '/MuseumOfAlmosts/CompletedWing/MOA-012-three-chords-plan.md'
    }
  }
];

module.exports = {
  CATEGORIES,
  SEED_EXHIBITS
};
