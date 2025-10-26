// src/logic.js

// ---------- Helper Data ----------
export const LIKERT = ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"];

export const QUESTIONS = [
    // Openness (O)
    { "text": "I enjoy exploring new ideas, art, or philosophy.", "trait": "O", "reverse": false },
    { "text": "I prefer routine over trying new things.", "trait": "O", "reverse": true },
    { "text": "I consider myself imaginative and curious.", "trait": "O", "reverse": false },
    { "text": "I avoid unusual topics or abstract thinking.", "trait": "O", "reverse": true },
    // Conscientiousness (C)
    { "text": "I plan ahead and keep to-do lists.", "trait": "C", "reverse": false },
    { "text": "My workspace is often messy and I misplace things.", "trait": "C", "reverse": true },
    { "text": "I finish tasks long before the deadline.", "trait": "C", "reverse": false },
    { "text": "I tend to procrastinate until the last moment.", "trait": "C", "reverse": true },
    // Extraversion (E)
    { "text": "Group activities energize me.", "trait": "E", "reverse": false },
    { "text": "I prefer quiet nights alone to social events.", "trait": "E", "reverse": true },
    { "text": "I start conversations easily with strangers.", "trait": "E", "reverse": false },
    { "text": "I rarely speak up in groups.", "trait": "E", "reverse": true },
    // Agreeableness (A)
    { "text": "I’m empathetic and try to see others’ viewpoints.", "trait": "A", "reverse": false },
    { "text": "I argue to win, even if it upsets people.", "trait": "A", "reverse": true },
    { "text": "Helping others comes naturally to me.", "trait": "A", "reverse": false },
    { "text": "I find it hard to trust people’s intentions.", "trait": "A", "reverse": true },
    // Neuroticism (N)
    { "text": "I worry often about mistakes or the future.", "trait": "N", "reverse": false },
    { "text": "I bounce back quickly after setbacks.", "trait": "N", "reverse": true },
    { "text": "Criticism affects me more than it should.", "trait": "N", "reverse": false },
    { "text": "Stress doesn’t linger; I move on easily.", "trait": "N", "reverse": true },
];

export const ARCHETYPE_TAGLINES = {
    "Bannerbearer": "Where hearts gather, momentum follows.",
    "Wayfinder": "Curiosity draws the map as you walk.",
    "Runesmith": "Imagination, hammered into craft.",
    "Hearthwarden": "Order kept warm for company.",
    "Iron Architect": "Calm hands. Exact lines. Quiet triumph.",
    "Seer of Depths": "Listening where daylight does not reach.",
    "Grovekeeper": "Quiet roots, sheltering boughs.",
    "Sentinel": "Steady watch in shifting times.",
    "Nightblade": "Solitude sharpens the edge.",
    "Aether Weaver": "Between opposites, you braid balance."
};

// ---------- Helper Functions ----------

export const likertToScore = (idx, reverse) => {
    const raw = idx + 1; // 1..5
    return reverse ? (6 - raw) : raw;
};

export const scoreTraits = (responses) => {
    let sums = { "O": 0, "C": 0, "E": 0, "A": 0, "N": 0 };
    let counts = { "O": 0, "C": 0, "E": 0, "A": 0, "N": 0 };
    
    responses.forEach((ans, index) => {
        const q = QUESTIONS[index];
        const score = likertToScore(ans, q.reverse);
        sums[q.trait] += score;
        counts[q.trait] += 1;
    });

    const scaled = {};
    for (const t in sums) {
        const min_raw = 4; // 4 questions * 1 min score
        const max_raw = 20; // 4 questions * 5 max score
        // (val - min) / (max - min)
        scaled[t] = parseFloat(((sums[t] - min_raw) / (max_raw - min_raw) * 100).toFixed(1));
    }
    return scaled;
};

export const getArchetypeFromTraits = (T) => {
    const high = (x) => T[x] >= 60;
    const low = (x) => T[x] <= 40;
    
    if (high("E") && high("A")) return "Bannerbearer";
    if (high("O") && high("E")) return "Wayfinder";
    if (high("O") && high("C")) return "Runesmith";
    if (high("C") && high("A")) return "Hearthwarden";
    if (high("C") && low("N")) return "Iron Architect";
    if (high("O") && high("N")) return "Seer of Depths";
    if (low("E") && high("A")) return "Grovekeeper";
    if (low("O") && high("C") && T["N"] <= 60) return "Sentinel";
    if (low("E") && low("A") && high("N")) return "Nightblade";
    return "Aether Weaver";
};

export const trait_badges = (T) => {
    const parts = [];
    const labels = {
        "O": "Openness",
        "C": "Conscientiousness",
        "E": "Extraversion",
        "A": "Agreeableness",
        "N": "Neuroticism"
    };
    for (const k in labels) {
        // Use <strong> for bold, not <string>
        parts.push(`<strong>${labels[k]}</strong>: ${T[k]}`);
    }
    return parts.join(" · ");
};

export const recsFromTraits = (T, archetype) => {
    let books = new Set();
    let movies = new Set();
    let study = [], organize = [], meditations = [], general = [];

    if (T["C"] >= 60) books.add("Deep Work — Cal Newport").add("Atomic Habits — James Clear").add("Essentialism — Greg McKeown");
    else books.add("The Now Habit — Neil Fiore").add("The War of Art — Steven Pressfield");
    if (T["O"] >= 60) books.add("The Alchemist — Paulo Coelho").add("Range — David Epstein");
    else books.add("Make It Stick — Brown, Roediger, McDaniel");
    if (T["E"] <= 40) books.add("Quiet — Susan Cain");
    if (T["N"] >= 60) books.add("Mindset — Carol Dweck").add("Daring Greatly — Brené Brown").add("Man’s Search for Meaning — Viktor Frankl");

    if (T["O"] >= 60) movies.add("Interstellar").add("The Martian").add("Dead Poets Society");
    if (T["C"] >= 60) movies.add("Hidden Figures").add("The Social Network");
    if (T["E"] <= 40) movies.add("The Imitation Game");
    if (T["N"] >= 60) movies.add("Inside Out").add("Good Will Hunting");

    if (T["C"] >= 60) {
        study.push("Timebox tasks on a calendar (30–60 min blocks).", "Weekly review: plan → execute → reflect.");
    } else {
        study.push("Pomodoro (25/5) with a 2-minute starter task.", "Study trigger: same desk, same playlist, same hour.");
    }
    if (T["O"] >= 60) {
        study.push("Use concept maps + ‘teach-back’.", "Interleave topics to feed curiosity.");
    } else {
        study.push("Follow a structured outline; start with end-of-chapter problems.", "Worked-example → attempt → self-explain cycle.");
    }
    if (T["E"] >= 60) {
        study.push("Short group sessions; explain problems aloud.", "Use a whiteboard for live problem solving.");
    } else {
        study.push("Protect quiet deep-work windows (phone in another room).", "Batch communication after study blocks.");
    }
    if (T["N"] >= 60) {
        study.push("Begin with one easy win to lower anxiety.", "After each session, jot one line: ‘What went well?’");
    }

    if (T["C"] >= 60) {
        organize.push("Single trusted system (Notion/Obsidian/Google Tasks).", "Theme weekdays (e.g., DSA Mon, ML Wed).");
    } else {
        organize.push("Visual kanban (To-Do/Doing/Done) with WIP limit = 2.", "Lay out tomorrow’s first task today.");
    }
    if (T["O"] <= 40) {
        organize.push("Use consistent templates for notes & labs.");
    }

    meditations.push("Box Breathing (4-4-4-4, 3–5 mins)");
    if (T["N"] >= 60) meditations.push("Body Scan (8–10 mins)", "Cognitive defusion: label thoughts (‘I’m having the thought that…’)");
    if (T["A"] >= 60) meditations.push("Loving-Kindness (send warmth to self & others)");

    if (T["E"] >= 60) general.push("Schedule ‘no plans’ recovery time.");
    if (T["A"] >= 60) general.push("Practice a ‘kind no’ to protect study time.");
    if (T["C"] >= 60) general.push("Define ‘good enough’ to avoid perfectionism.");
    if (T["O"] >= 60) general.push("Keep an Idea Inbox; review weekly.");
    if (T["N"] >= 60) general.push("Limit caffeine after 2 PM; 10–15 min walk before study.");

    const tagline = ARCHETYPE_TAGLINES[archetype] || "Between opposites, you braid balance.";
    
    return {
        books: Array.from(books).sort(),
        movies: Array.from(movies).sort(),
        study: study,
        organize: organize,
        meditations: meditations,
        general_tips: general,
        tagline: tagline
    };
};

export const shadowFromTraits = (T) => {
    let fears = [], shadows = [], sugg = [];

    if (T["N"] >= 60) {
        fears.push("fear of failure", "fear of rejection");
        shadows.push("catastrophizing", "rumination");
        sugg.push("Keep a 3-column thought record (Situation → Thought → Alternative).", "4-7-8 breathing; then one tiny action in 2 minutes.");
    }
    if (T["C"] <= 40) {
        fears.push("fear of commitment", "timelines slipping");
        shadows.push("procrastination", "chaotic routines");
        sugg.push("Design your environment (prep desk, remove distractions).", "Daily top-1 task before messages.");
    }
    if (T["A"] <= 40) {
        fears.push("fear of dependency", "vulnerability in relationships");
        shadows.push("defensiveness", "abrasive communication");
        sugg.push("Nonviolent Communication (Obs → Feel → Need → Request).", "Write before you speak when upset; then shorten.");
    }
    if (T["E"] <= 40) {
        fears.push("social scrutiny", "being misunderstood");
        shadows.push("avoidance of groups", "missing helpful feedback");
        sugg.push("Micro-goals: 1 question per class / 5-min group join.", "Record yourself explaining a concept; iterate.");
    }
    if (T["O"] <= 40) {
        fears.push("change", "ambiguity");
        shadows.push("rigidity", "over-reliance on templates");
        sugg.push("One ‘new thing’ a week (tiny novelty reps).", "Study one topic’s ‘why’, not just ‘how’.");
    }
    if (T["O"] >= 60) {
        shadows.push("idea hopping", "boredom with maintenance");
        sugg.push("Zettelkasten/atomic notes; schedule maintenance blocks.");
    }
    if (T["C"] >= 60) {
        shadows.push("perfectionism", "over-control");
        sugg.push("Define done-criteria; cap quality at 90% for speed.");
    }
    if (T["A"] >= 60) {
        shadows.push("over-giving", "people-pleasing");
        sugg.push("Boundary script: ‘I can help after 5 PM, not before.’");
    }
    if (T["E"] >= 60) {
        shadows.push("FOMO", "over-committing");
        sugg.push("Plan with buffers; a weekly solo reset block.");
    }
    
    const uniq = (seq) => Array.from(new Set(seq));

    return {
        fears: uniq(fears).length > 0 ? uniq(fears) : ["ordinary fears and doubts"],
        shadows: uniq(shadows).length > 0 ? uniq(shadows) : ["balanced tendencies"],
        suggestions: uniq(sugg).length > 0 ? uniq(sugg) : ["Keep doing what works; iterate weekly."]
    };
};

export const pick_setting = (archetype) => {
    const mapping = {
        "Wayfinder": "a moonlit ruin with stairways that end in stars",
        "Runesmith": "a forge where anvils ring without hammers",
        "Hearthwarden": "a long hall of lanterns that never quite go out",
        "Bannerbearer": "an empty coliseum whose banners breathe",
        "Seer of Depths": "a black-water lake with a patient pier",
        "Iron Architect": "a crystal tower of silent gears",
        "Grovekeeper": "a forest cloister humming like bees in winter",
        "Sentinel": "a dust-heavy archive that remembers footsteps",
        "Nightblade": "a narrow path between sleeping stones",
        "Aether Weaver": "a corridor of doors that argue softly"
    };
    return mapping[archetype] || "a dimly lit archive";
};

// Helper to pick a random item from a list (used in horror story & oracle)
const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Helper to fill text (simple version)
const fill = (text, width = 90) => {
    return text.replace(new RegExp(`(?![^\\n]{1,${width}}$)([^\\n]{1,${width}})\\s`, 'g'), '$1\n');
};

export const horror_story = (name, archetype, fears, T, length_paras = 8, pg13 = true) => {
    const setting = pick_setting(archetype);
    const you = name || "You";
    const senses = [
        "A faint hum threads the air, steady as a held breath.",
        "Dust swirls in your torchlight like slow snow.",
        "Somewhere a hinge creaks, then decides to keep quiet.",
        "Your footsteps echo, overlapping like someone walking just behind.",
        "Cold gathers around your wrists as if measuring your pulse."
    ];
    const motifs = {
        "fear of failure": ["red ink stains", "half-graded papers", "a metronome that never beats exactly on time"],
        "fear of rejection": ["locked doors with your name scratched off", "phones that ring once and die"],
        "social scrutiny": ["rows of empty chairs facing you", "a camera’s red light that never turns off"],
        "change": ["hallways that shuffle when you look away", "maps that redraw themselves"],
        "ambiguity": ["signs with two arrows pointing opposite ways"],
        "timelines slipping": ["clocks that skip numbers", "calendars with bleeding weeks"],
    };
    let pool = [];
    fears.forEach(f => {
        pool.push(...(motifs[f] || []));
    });
    if (pool.length === 0) {
        pool = ["a corridor that narrows behind you", "a door that returns to where you started"];
    }

    let para = [];
    para.push(`${you} step into ${setting}. The lights don’t fail; they merely refuse certainty.`);
    para.push(randomChoice(senses));

    let tension = [
        `You test a door. It opens, but to a copy of this hallway—only the shadows are facing the wrong way.`,
        `A whisper rides the ventilation: not words, just the shape of someone deciding them.`,
        `You find ${randomChoice(pool)}. It looks like evidence left for you to interpret, or ignore.`
    ];
    if (T["C"] >= 60) {
        tension.push("You scribe marks on the wall. When you look back, they have moved two inches to the left.");
    } else {
        tension.push("You promise to mark your path, but the thought slides off like chalk on wet slate.");
    }
    if (T["E"] <= 40) {
        tension.push("Silence presses close, friendly at first, then expectant, like a question you owe an answer.");
    } else {
        tension.push("Your hello returns from the dark—cheerful, a little too familiar.");
    }
    if (T["N"] >= 60) {
        tension.push("Your heartbeat counts steps. The corridor counts faster.");
    } else {
        tension.push("A calm pocket opens inside your chest, stubborn as a lighthouse.");
    }

    const shuffled = tension.sort(() => 0.5 - Math.random());
    para.push(...shuffled.slice(0, Math.min(3, tension.length)));

    para.push(`On a metal table sits a folder with your initials. Inside: ${randomChoice(pool)}, and a photo of ${you.toLowerCase()} standing exactly here, only the timestamp is five minutes from now.`);
    para.push("You wait without meaning to. The photo does not change. Time does.");

    const main_fear = fears.length > 0 ? fears[0] : "something unnamed";
    const lines = {
        "fear of failure": `A door opens to a hall of ledgers. Each line is almost right; each total disagrees by one.`,
        "fear of rejection": `You dial a phone that shouldn’t have service. It rings once; behind you, a door locks.`,
        "social scrutiny": `Spotlights blink on, gentle as snowfall, and you realize there are no seats—just a stage.`,
        "change": `You draw a map as you walk. The lines slither, pleased to be alive.`,
        "ambiguity": `Two staircases descend. Both hum the same note. Both promise to be the wrong one.`,
        "timelines slipping": `Clocks bud on the walls like fruit. They ripen into alarms you don’t remember setting.`
    };
    para.push(lines[main_fear] || "A new corridor grows where a wall used to be, shy but insistent.");

    let growth = [];
    if (T["C"] >= 60) {
        growth.push("You set a simple rule: one step, then the next, no auditions.");
    } else {
        growth.push("You pick the smallest door and promise nothing except to turn the handle.");
    }
    if (T["O"] >= 60) {
        growth.push("Curiosity outruns dread; you list questions, then answer one.");
    } else {
        growth.push("You choose the corridor that stays still when you blink.");
    }
    if (T["A"] >= 60) {
        growth.push("You speak softly into the dark: ‘Come with me, if you like.’ The echo sounds relieved.");
    } else {
        growth.push("You speak clearly: ‘Not tonight.’ The echo respects the boundary.");
    }
    if (T["N"] >= 60) {
        growth.push("Fear arrives again, punctual. You nod, and walk anyway.");
    } else {
        growth.push("Calm expands, a warm coat in borrowed weather.");
    }

    para.push(...growth);
    para.push(`At last, a door marked ‘Exit’ opens to a corridor brighter than you remember. The chalk mark is exactly where you left it.`);
    let end_line = `${you} step through. The handle is warm. Behind you, ${setting} inhales—and lets you go.`;
    if (!pg13) {
        end_line += " (You asked for uncensored; the shadows disagree.)";
    }
    para.push(end_line);

    const story = para.slice(0, Math.max(4, length_paras)).map(p => fill(p)).join('\n\n');
    return story;
};


// --- THIS IS THE MISSING FUNCTION FOR TAB 6 ---
export const getChallenges = (archetype = "default") => {
    const challenges = {
        "Bannerbearer": [
            "Organize a group study session or help a friend with homework.",
            "Lead a class project or a small group activity this week."
        ],
        "Wayfinder": [
            "Explore a new subject outside your curriculum.",
            "Try a creative brainstorming session and record 5 ideas."
        ],
        "Iron Architect": [
            "Set and follow a new routine for one week.",
            "Complete an assignment ahead of deadline."
        ],
        "Nightblade": [
            "Practice solo meditation for 3 days.",
            "Journal your thoughts daily in a private notebook."
        ],
        "default": [
            "Complete all your habits for 5 consecutive days.",
            "List three things you learned about yourself this week."
        ]
    };
    return challenges[archetype] || challenges["default"];
};

// --- THIS IS THE MISSING FUNCTION FOR TAB 7 ---
export const getContentRecs = (archetype = "default") => {
    const recommendations = {
        "Bannerbearer": {
            "Books": ["Leaders Eat Last — Simon Sinek", "Drive — Daniel Pink"],
            "Podcasts": ["The Tony Robbins Podcast"],
            "Videos": ["TED Talk: 'Why Good Leaders Make You Feel Safe'"],
            "Music": ["Eye of the Tiger — Survivor"]
        },
        "Wayfinder": {
            "Books": ["The Alchemist — Paulo Coelho", "Range — David Epstein"],
            "Podcasts": ["Freakonomics Radio"],
            "Videos": ["TED Talk: 'The Power of Curiosity'"],
            "Music": ["Adventure of a Lifetime — Coldplay"]
        },
        "Iron Architect": {
            "Books": ["Atomic Habits — James Clear"],
            "Podcasts": ["Deep Work by Cal Newport (Audiobook Excerpts)"],
            "Videos": ["TED Talk: 'The Art of Being Yourself'"],
            "Music": ["Hall of Fame — The Script"]
        },
        "default": {
            "Books": ["Mindset — Carol Dweck"],
            "Podcasts": ["The Happiness Lab"],
            "Videos": ["MotivationHub Compilation"],
            "Music": ["On Top of the World — Imagine Dragons"]
        }
    };
    return recommendations[archetype] || recommendations["default"];
};


// --- THIS IS THE LOGIC FOR THE ORACLE TAB ---

// A helper to find the user's highest trait
const getHighestTrait = (T) => {
  let highest = 'O';
  if (!T) {
    return 'O'; 
  }
  for (const trait of ['C', 'E', 'A']) {
    if (T[trait] > T[highest]) {
      highest = trait;
    }
  }
  return highest;
};

// The main Oracle function
export const getOracleAdvice = (archetype, T, prompt) => {
  if (!prompt || prompt.length < 5) {
    return `<p style="font-style: 'italic'; color: '#777'">Speak your challenge clearly, and the Oracle will answer...</p>`;
  }
  
  const highestTrait = getHighestTrait(T);
  const lowerPrompt = prompt.toLowerCase();
  
  let acknowledgment = "";
  if (lowerPrompt.includes("procrastinat") || lowerPrompt.includes("can't start")) {
    acknowledgment = "You face a barrier of inertia. The first step feels heaviest.";
  } else if (lowerPrompt.includes("afraid") || lowerPrompt.includes("anxious") || lowerPrompt.includes("worried")) {
    acknowledgment = "A shadow of fear clouds your path. You seek certainty in an uncertain world.";
  } else if (lowerPrompt.includes("people") || lowerPrompt.includes("friend") || lowerPrompt.includes("team")) {
    acknowledgment = "The wills of others weigh on you. A challenge of connection, or conflict.";
  } else if (lowerPrompt.includes("stuck") || lowerPrompt.includes("don't know") || lowerPrompt.includes("unsure")) {
    acknowledgment = "You stand at a crossroads with no map. The way forward is unclear.";
  } else {
    acknowledgment = "You seek wisdom on this matter.";
  }

  let coreAdvice = "";
  switch (archetype) {
    case "Bannerbearer":
      coreAdvice = "Do not try to carry this burden alone. Your strength is in the 'we', not the 'I'. Gather your allies, speak the challenge aloud, and the path will become clear.";
      break;
    case "Wayfinder":
      coreAdvice = "You are stuck because you are trying to find the *one* right path. This is not your way. Your way is to explore. Ask a new question, try a small experiment, and let your curiosity draw the map.";
      break;
    case "Runesmith":
      coreAdvice = "A grand idea is overwhelming. A single, well-carved rune is not. Your power is in the craft. Stop planning the cathedral; just lay the first, perfect stone.";
      break;
    case "Iron Architect":
      coreAdvice = "Chaos is troubling you. Do not fight it. Bring your own order. Create a system, define the *very next step*, and execute it. Your calm is your shield, and your plan is. your weapon.";
      break;
    case "Grovekeeper":
      coreAdvice = "This is not a problem to be fought, but one to be understood. Listen. What does the 'other side' of this challenge need? Your strength is empathy; use it to find the root, and the trunk will heal.";
      break;
    case "Seer of Depths":
      coreAdvice = "You are looking for the answer in the daylight, but your vision is for the dark. Stop the busy work. Be still. The answer you seek is not loud, but quiet and deep. It is already inside you, waiting for you to listen.";
      break;
    case "Sentinel":
      coreAdvice = "Your loyalty to 'what was' is blinding you to 'what is'. The old way will not serve you here. Your duty now is to adapt, to protect the future, not the past. Be steady, but be willing to move your feet.";
      break;
    case "Nightblade":
      coreAdvice = "You believe you must be *seen* to solve this. You are wrong. Your greatest insights come from the shadows. Retreat, observe, and sharpen your mind. The perfect moment to act will reveal itself... and you will be ready.";
      break;
    default:
      coreAdvice = "You are trying to be one thing, but your power is in being many. This challenge does not have one answer. It requires balance. Take a step from one side, then a step from the other. The solution is in the synthesis.";
  }
  
  let specificAdvice = "";
  let traitName = "Openness";
  switch (highestTrait) {
    case "O":
      traitName = "Opensness";
      specificAdvice = "Consider this: what if you approached this from a completely bizarre angle, one you've never tried?";
      break;
    case "C":
      traitName = "Conscientiousness";
      specificAdvice = "Break it down. Write a 3-step plan, and do only the first step in the next 10 minutes.";
      break;
    case "E":
      traitName = "Extraversion";
      specificAdvice = "Go talk to someone about this. Explaining it to them will reveal the answer to you.";
      break;
    case "A":
      traitName = "Agreeableness";
      specificAdvice = "How would you solve this problem if it were for your best friend? Be that kind to yourself.";
      break;
  }
  
  const openers = [
    "The Oracle hears you. It sees the challenge you've named:",
    "You have spoken. The echoes of your words return with this:",
    "Listen, for the archetype within you already knows this:",
    "A fine question. The wisdom of the <strong>" + (archetype || "Aether Weaver") + "</strong> offers this:",
  ];

  return `
    <p><em>${randomChoice(openers)}</em></p>
    <p><strong>"${acknowledgment}"</strong></p>
    <p>${coreAdvice}</p>
    <p style="font-weight: 600; margin-top: 1.5rem;">Remember your strength in ${traitName}:</p>
    <p><em>"${specificAdvice}"</em></p>
  `;
};