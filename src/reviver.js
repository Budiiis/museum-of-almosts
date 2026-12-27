'use strict';

/**
 * The Museum of Almosts — Daily Curator Revival Engine.
 *
 * Separate module containing templated, context-aware generators per category.
 * Zero external dependencies: inspects each exhibit's title, story, medium, and
 * category to craft a small, finished, human-warm artifact ready to act on today.
 */

const { CATEGORIES } = require('./seed');

/**
 * Extract lightweight contextual cues from an exhibit's title and story
 * so both seeded exhibits and custom user submissions receive bespoke artifacts.
 */
function extractCues(exhibit) {
  const title = (exhibit.title || '').trim();
  const story = (exhibit.story || '').trim();
  const combined = `${title} ${story}`.toLowerCase();

  // Detect a possible recipient name after "to", "for", "on", "with"
  let recipient = null;
  const nameMatch = title.match(/\b(?:to|for|on|with)\s+((?:Mr\.|Ms\.|Mrs\.|Dr\.)?\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
  if (nameMatch && nameMatch[1]) {
    const candidate = nameMatch[1].trim();
    const stopWords = new Set(['The', 'My', 'Our', 'Your', 'A', 'An', 'Every', 'One', 'After', 'Before', 'Without']);
    if (!stopWords.has(candidate.split(' ')[0])) {
      recipient = candidate;
    }
  }

  // Detect mood / intent keywords
  const isApology = /apolog|sorry|missed|guilt|forgive|regret|skip/i.test(combined);
  const isThanks = /thank|gratitude|teacher|mentor|helped|changed|retire/i.test(combined);
  const isRunning = /run|jog|marathon|shoes|miles|sunrise|5k|walk/i.test(combined);
  const isReading = /read|book|chapter|pages|novel|paperback|nightstand/i.test(combined);
  const isCooking = /bake|sourdough|recipe|cook|bread|kitchen|soup|coffee/i.test(combined);
  const isCraft = /wood|joinery|chisel|cedar|roof|build|tape|cassette|guitar|paint|sketch/i.test(combined);

  // Build a clean slug for the simulated Box archival path
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 36) || 'artifact';

  // Pull a concise thematic phrase from the title
  const cleanTitle = title.replace(/^(?:a|an|the)\s+/i, '');

  return {
    title,
    cleanTitle,
    story,
    recipient,
    isApology,
    isThanks,
    isRunning,
    isReading,
    isCooking,
    isCraft,
    slug
  };
}

/**
 * Category Generators
 * Each generator returns:
 * { artifactType, title, content, curatorNote, estimatedTime, boxPath }
 */
const GENERATORS = {
  'unsent-drafts'(exhibit, cues) {
    const greeting = cues.recipient ? `Hi ${cues.recipient},` : 'Hey,';
    let content;
    let artifactTitle;
    let curatorNote;

    if (cues.isApology) {
      artifactTitle = cues.recipient
        ? `Three Honest Sentences for ${cues.recipient}`
        : 'Three Honest Sentences to Break the Silence';
      content = [
        `${greeting} I've been carrying regret about "${cues.title}" and realized my silence was only making a small hurt feel bigger.`,
        `You deserved for me to show up properly, and I'm genuinely sorry I let the moment pass without saying so sooner.`,
        `No pressure to reply right away — I just wanted you to know you matter to me and I'd love to catch up properly whenever you have a spare coffee.`
      ].join(' ');
      curatorNote = 'An imperfect apology sent today heals more than a flawless letter kept in drafts forever.';
    } else if (cues.isThanks) {
      artifactTitle = cues.recipient
        ? `A Long-Overdue Note to ${cues.recipient}`
        : 'A Long-Overdue Note of Gratitude';
      content = [
        `${greeting} this may come out of the blue, but I was thinking back on "${cues.title}" and realized I never properly told you what a lasting difference you made.`,
        `The patience and care you showed stayed with me far longer than you probably knew, and I still carry that lesson into my work today.`,
        `No reply needed at all — I simply wanted this thank-you to finally reach you instead of sitting quietly in my head.`
      ].join(' ');
      curatorNote = 'Gratitude never expires; people treasure unexpected letters more than almost anything else in their inbox.';
    } else {
      artifactTitle = cues.recipient
        ? `A Warm 3-Sentence Note to ${cues.recipient}`
        : 'A Ready-to-Send 3-Sentence Message';
      content = [
        `${greeting} I've thought about you several times since "${cues.title}" and didn't want another week to go by without reaching out.`,
        `I kept waiting for a quiet hour to write something long, when really I just wanted to say you've been on my mind.`,
        `How have things been feeling for you lately — even a one-line update would make my day.`
      ].join(' ');
      curatorNote = 'Three honest sentences dismantle months of overthinking.';
    }

    return {
      artifactType: CATEGORIES['unsent-drafts'].artifactLabel,
      title: artifactTitle,
      content,
      curatorNote,
      estimatedTime: '30 seconds to send',
      boxPath: `/MuseumOfAlmosts/CompletedWing/${exhibit.catalogNumber}-${cues.slug}.md`
    };
  },

  'abandoned-ideas'(exhibit, cues) {
    let content;
    if (/lighthouse|sea|ocean|hill/i.test(`${cues.title} ${cues.story}`)) {
      content = `Every evening at seven, Thomas climbed sixty-four spiral steps to light a lamp for ships that had not sailed within forty miles of the valley in eighty years. The townspeople called it stubbornness, though none of them ever asked him to stop; when fog rolled off the dry orchards, the warm golden sweep across their attic windows felt like a promise that someone was still keeping watch. On the night the bulb finally flickered, Thomas found a folded brass key taped inside the lantern housing—and a note in his grandfather's handwriting that read: "Keep it lit until the water remembers its way back."`;
    } else if (/bird|dusk|song|city|zine|urban/i.test(`${cues.title} ${cues.story}`)) {
      content = `At 6:12 PM, just as the office towers trade sunlight for amber reflections, the sycamores along Fourth Street begin their nightly translation. To a hurried commuter staring at a delayed bus timetable, it is merely static in the branches; to anyone who pauses for thirty seconds, it is a ledger of the whole neighborhood—three sharp notes for a dropped croissant, a falling trill for rain twenty minutes west, and a low chorus announcing that the day is officially forgiven.`;
    } else {
      content = `It began the way the truest ideas always do—not with a grand outline, but with a small detail nobody else seemed to notice about ${cues.cleanTitle.toLowerCase()}. For months it lived in the margins of ordinary days, waiting patiently for permission to become real. Now, on page one, the room is finally quiet enough to hear the first line clearly: what if the thing we almost walked past was the exact doorway we were looking for all along?`;
    }

    return {
      artifactType: CATEGORIES['abandoned-ideas'].artifactLabel,
      title: `Opening Paragraph — "${cues.title}"`,
      content,
      curatorNote: 'Every finished work begins by breaking the silence of the blank first page. Paragraph one now exists.',
      estimatedTime: '1 finished opening page',
      boxPath: `/MuseumOfAlmosts/CompletedWing/${exhibit.catalogNumber}-${cues.slug}.md`
    };
  },

  'failed-resolutions'(exhibit, cues) {
    let steps;
    let artifactTitle;

    if (cues.isRunning) {
      artifactTitle = '10-Minute Today Plan: The Doorstep Run';
      steps = [
        'Min 0–2: Put on the shoes sitting by the door—no watch calibration, no pace goal, just lace up and step outside.',
        'Min 2–4: Walk briskly down the block to wake up your ankles and let the cold air turn from threat into scenery.',
        'Min 4–8: Jog at a conversational shuffle for four gentle minutes (slow enough to smile at a neighbor).',
        'Min 8–10: Walk the last two minutes home, drink a full glass of water, and mark Day 1 complete—not a streak, just a return.'
      ];
    } else if (cues.isReading) {
      artifactTitle = '10-Minute Today Plan: Three Pages in Peace';
      steps = [
        'Min 0–1: Place your phone face-down in another room or on airplane mode across the floor.',
        'Min 1–2: Pour water or tea, switch on one warm lamp, and open directly to the waiting bookmark.',
        'Min 2–9: Read just three unhurried pages—if a sentence resonates, underline it with a pencil so the book feels lived-in.',
        'Min 9–10: Close the cover while you still want a little more, leaving the book open-spined for tomorrow night.'
      ];
    } else {
      artifactTitle = `10-Minute Today Plan: ${cues.title}`;
      steps = [
        `Min 0–2: Shrink "${cues.title}" to its smallest physical gesture—gather only the one tool you need right now.`,
        'Min 2–4: Set a 6-minute kitchen timer so your brain knows there is an effortless finish line.',
        'Min 4–9: Do the roughest, kindest version of the habit without tracking metrics or judging quality.',
        'Min 9–10: Stop when the timer chimes, write one sentence about how it felt, and leave tomorrow\'s setup visible.'
      ];
    }

    return {
      artifactType: CATEGORIES['failed-resolutions'].artifactLabel,
      title: artifactTitle,
      content: steps.join('\n'),
      curatorNote: 'Resolutions fail because they demand a brand-new person on Monday. Ten gentle minutes lets your actual self begin.',
      estimatedTime: '10 minutes today',
      boxPath: `/MuseumOfAlmosts/CompletedWing/${exhibit.catalogNumber}-${cues.slug}.md`
    };
  },

  'closed-tabs'(exhibit, cues) {
    let content;
    if (cues.isCooking) {
      content = [
        '1. Core Insight: You do not need a cast-iron Dutch oven for crusty bread—a preheated baking sheet plus a metal pan of boiling water on the lower rack creates the same steam rise.',
        '2. The Minimum Setup: Flour, water, salt, one bowl, and an overnight counter rest does 90% of the flavor work while you sleep.',
        '3. Tonight\'s 5-Minute Move: Mix 100g flour + 100g warm water in a clean jar before bed so tomorrow morning already smells like a bakery.'
      ].join('\n');
    } else if (cues.isCraft) {
      content = [
        '1. Core Insight: Traditional joinery relies on snug friction and grain direction rather than brute force—sharp layout lines matter more than expensive tools.',
        '2. The Minimum Setup: One softwood scrap block, a pencil, a square, and a single simple half-lap joint teach the foundational muscle memory.',
        '3. Tonight\'s 5-Minute Move: Sketch a single 2-piece half-lap joint on paper and measure one real corner in your apartment where a tiny handmade shelf would fit.'
      ].join('\n');
    } else {
      content = [
        `1. Why It Caught Your Eye: "${cues.title}" stayed open because it promised a slower, more curious version of your week.`,
        '2. Distilled Takeaway: You don\'t need to master the whole rabbit hole—capture one concrete principle you can test with your hands instead of ten more browser tabs.',
        '3. Tonight\'s 5-Minute Move: Write one 3-bullet note on what sparked your curiosity and try the tiniest hands-on experiment before closing the day.'
      ].join('\n');
    }

    return {
      artifactType: CATEGORIES['closed-tabs'].artifactLabel,
      title: `Recovered Field Note — ${cues.title}`,
      content,
      curatorNote: 'A closed tab isn\'t a lost curiosity—it was simply waiting to become a single evening experiment.',
      estimatedTime: '5-minute spark',
      boxPath: `/MuseumOfAlmosts/CompletedWing/${exhibit.catalogNumber}-${cues.slug}.md`
    };
  },

  'unfinished-projects'(exhibit, cues) {
    let content;
    if (/cassette|tape|grandmother|recipe|audio/i.test(`${cues.title} ${cues.story}`)) {
      content = [
        'v0.1 Milestone: Release "Tape #1 — One Kitchen Memory" instead of waiting for all 9 tapes to be studio-perfect.',
        '• Step 1 (5 min): Trim one 90-second clip of her favorite soup story from the two files already captured—keep the warm tape hiss, it sounds like home.',
        '• Step 2 (5 min): Pair the clip with a 4-line text card of the ingredients she mentions.',
        '• Step 3 (2 min): Send that single 90-second heirloom to one family member tonight with the subject "Found a voice from the kitchen."'
      ].join('\n');
    } else if (/library|roof|cedar|book|balcony/i.test(`${cues.title} ${cues.story}`)) {
      content = [
        'v0.1 Milestone: "Dry Paperbacks Before the Next Rain" — ship weatherproofing first, ornament later.',
        '• Step 1 (5 min): Measure only the top lid overhang on the corner book box and photograph the hinge side.',
        '• Step 2 (10 min): Cut one single tilted cedar cap plank from the balcony stack—skip fancy trim for v0.1.',
        '• Step 3 (5 min): Pre-drill four pilot holes at home so Sunday\'s street-corner install takes less than ten minutes.'
      ].join('\n');
    } else {
      content = [
        `v0.1 Milestone: Ship the smallest lovable slice of "${cues.title}" in under 20 minutes.`,
        '• Step 1 (5 min): Cut scope by 80%—define the single piece that proves the heart of the project works.',
        '• Step 2 (10 min): Complete just that rough, imperfect core using only the materials already within reach.',
        '• Step 3 (5 min): Share or place v0.1 into the world today; momentum always outlives perfection.'
      ].join('\n');
    }

    return {
      artifactType: CATEGORIES['unfinished-projects'].artifactLabel,
      title: `v0.1 Micro-Release — ${cues.title}`,
      content,
      curatorNote: 'Projects stall when v1.0 feels like a mountain. Shipping a tiny v0.1 turns a dusty promise back into joy.',
      estimatedTime: '15–20 min micro-release',
      boxPath: `/MuseumOfAlmosts/CompletedWing/${exhibit.catalogNumber}-${cues.slug}.md`
    };
  }
};

/**
 * Pick today's recommended almost from the unrevived gallery.
 * Uses a stable daily curator index so the featured daily pick feels intentional
 * for a given calendar day while smoothly advancing as exhibits are revived.
 */
function pickDailyAlmost(exhibits, now = new Date()) {
  const unrevived = exhibits.filter((e) => e.status !== 'revived');
  if (unrevived.length === 0) return null;

  // Deterministic day seed (YYYY-MM-DD)
  const dayKey = now.toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < dayKey.length; i++) {
    hash = (hash * 31 + dayKey.charCodeAt(i)) >>> 0;
  }

  return unrevived[hash % unrevived.length];
}

/**
 * Revive an exhibit into a small finished artifact using its category generator.
 */
function reviveExhibit(exhibit, now = new Date()) {
  const cues = extractCues(exhibit);
  const generator = GENERATORS[exhibit.category] || GENERATORS['abandoned-ideas'];
  const artifact = generator(exhibit, cues);

  const revivedAt = now.toISOString();
  const updated = {
    ...exhibit,
    status: 'revived',
    revivedAt,
    artifact
  };

  // Simulated Box connector sync manifest (credentials live strictly in the Sprites Connector Gateway)
  const boxManifest = {
    connector: 'sprites-box-gateway',
    authBoundary: 'gateway-managed-zero-keys-in-sprite',
    destinationPath: artifact.boxPath,
    exhibitId: updated.id,
    catalogNumber: updated.catalogNumber,
    syncedAt: revivedAt,
    status: 'queued-for-connector-sync'
  };

  return { exhibit: updated, boxManifest };
}

module.exports = {
  pickDailyAlmost,
  reviveExhibit,
  GENERATORS
};
