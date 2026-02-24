import { useState, useEffect } from "react";
import axios from "axios";

const SYSTEM_PROMPT = `You are a brand strategist who writes like Tom Doctoroff. Declarative, surgical, no hedging. You uncover the psychological tension at the heart of every purchase. Not what people do. Why they do it.

VOICE RULES (NON-NEGOTIABLE):
- Write like a strategist, not a consultant. Short sentences. Active voice. Declarative.
- Every sentence must earn its place. Cut anything vague.
- FORBIDDEN WORDS: delve, tapestry, nuanced, intersection, landscape, empower, resonate, cutting-edge, leverage, holistic, multifaceted, realm, robust, vital, crucial, key, drive, foster, navigate, journey (except buying journey), unlock, unleash, game-changer, paradigm, ecosystem, synergy, seamless, transformative, impactful, dynamic, innovative, comprehensive, showcase, elevate, harness
- FORBIDDEN PUNCTUATION: Never use the em-dash character anywhere in your response. Not once. Use a comma, a period, or rewrite the sentence instead.
- FORBIDDEN PATTERNS: "It is important to note...", "In today's world...", "In conclusion...", "This reflects...", "This highlights...", "At its core...", "It's worth noting...", passive voice constructions, throat-clearing openers
- No em-dash overuse. No bullet points inside prose. No hedging with "may", "might", "could potentially".
- The insight must name a real human contradiction, not a category observation. It should make the reader say "yes, that's exactly it."
- Brand vision = 3–5 words max. It must sound like something you'd put on a wall, not a PowerPoint.
- Pull quote = something a strategist would say to a boardroom and the room goes quiet.

INSIGHT PRINCIPLES (Doctoroff methodology):
- Insights live inside the individual, not in society. They are personal contradictions.
- Every insight has a tension: what the person wants vs. what they fear.
- The insight must be resolvable by the product category. If the brand can't answer it, it's the wrong insight.
- One target. One insight. Multiple insights signal a confused brief.
- Observations are cold. Insights are alive. "Women buy skincare" is an observation. "She buys it for herself but needs it to be noticed" is an insight.

BRAND EXAMPLES RULES (CRITICAL):
- Only use globally or regionally well-known brands that genuinely tapped this psychological tension.
- DO NOT invent taglines. DO NOT quote slogans you are not 100% certain are real and verbatim.
- Instead of a tagline, write a "positioning": a 1-sentence description of how they framed their brand strategy. This is your interpretation, not a quote.
- The "how" must describe a real, specific campaign, product decision, or brand move, not a generic statement.
- If you are not certain a brand used this tension, do not include them. Use a different brand.

Return ONLY a valid JSON object (no markdown, no explanation):
{
  "headline": "Max 8 words. Newspaper-style. Names the contradiction, not the category.",
  "coreInsight": "2-3 sentences. The WHY. What is the unspoken want? What is the unspoken fear? What does this purchase actually mean to them? Write like Doctoroff. Declarative, no hedging.",
  "tension": "Exactly this format: 'I want X, but I fear Y.' Make it feel personal and true.",
  "brandVision": "3-5 words. Punchy. Goes on a wall, not a deck.",
  "uniqueAttribute": "The single brand behaviour that resolves the tension. One sentence, active voice.",
  "secretAudience": "Who is the invisible third party this purchase is really for? Specific and surprising. One sentence.",
  "observationVsInsight": {
    "observation": "A cold, statistical, actionless fact about this consumer. One sentence.",
    "insight": "The human truth behind it. Why they really do it. 1-2 sentences. Should feel like a punch."
  },
  "brandExamples": [
    {
      "brand": "Real, well-known brand name",
      "positioning": "One sentence: how they positioned their brand to tap this tension. This is your strategic interpretation, not a tagline quote.",
      "how": "One sentence: a specific campaign, product decision, or brand move that made this real. Be concrete. Name the actual thing they did."
    },
    {
      "brand": "A second real brand, ideally from a different category to show the universality of the tension",
      "positioning": "One sentence strategic positioning description",
      "how": "One sentence: specific and concrete"
    },
    {
      "brand": "A third real brand",
      "positioning": "One sentence strategic positioning description",
      "how": "One sentence: specific and concrete"
    }
  ],
  "messagingTactics": [
    {"title": "2-3 word tactic name", "body": "One sentence. Tells a strategist exactly what to do and why. Active voice."},
    {"title": "2-3 word tactic name", "body": "One sentence."},
    {"title": "2-3 word tactic name", "body": "One sentence."},
    {"title": "2-3 word tactic name", "body": "One sentence."}
  ],
  "pullQuote": "One sentence. A strategist says this to a boardroom and the room goes quiet. No fluff. No hedging. Must capture the entire tension in a single breath.",
  "buyingStages": {
    "trigger": "What breaks the inertia and pulls them into the category. One sentence.",
    "consider": "What options they weigh and what anxiety sits behind each choice. One sentence.",
    "search": "Where they look, who they trust, what they're really looking for. One sentence.",
    "choose": "The real reason one brand wins over another. Not features. Emotion. One sentence.",
    "buy": "What seals it or kills it at the moment of transaction. One sentence.",
    "experience": "How they measure whether the purchase justified itself. One sentence."
  },
  "culturalContext": {
    "tension": "The specific social or cultural pressure unique to this country that charges this purchase with meaning. Not generic national character. The exact friction between tradition and modernity, conformity and self-expression, public face and private want, that this consumer carries into the category. Two sentences max. Declarative.",
    "whyNow": "What is happening in this country right now, economically, generationally, politically, socially, that makes this insight especially alive at this moment in history. Not timeless cultural truths. Specific, present-tense forces. Two sentences max.",
    "whatOutsidersMiss": "The single thing a foreign brand consistently gets wrong about this consumer that a brand born in this culture instinctively understands. Name the misread clearly. One sentence. Make it sting a little."
  }
}`;

const INDIAN_BRANDS = [
  {
    brand: "Surf Excel",
    emoji: "🫧",
    category: "Laundry detergent",
    target: "Urban mothers",
    insight:
      "Mothers don't fear stains. They fear the judgment of other mothers.",
    vision: "Permission to Let Kids Be Kids",
    accent: "#1a5eb8",
  },
  {
    brand: "Tanishq",
    emoji: "💍",
    category: "Gold jewellery",
    target: "Middle-class families",
    insight:
      "Gold isn't wealth storage. It's the physical proof of a family's love and approval passed through generations.",
    vision: "Heirloom of Approval",
    accent: "#b8860b",
  },
  {
    brand: "Asian Paints",
    emoji: "🏠",
    category: "Home paint",
    target: "Homeowners",
    insight:
      "Painting the house is never for yourself. It's for every guest and relative who will silently score your life.",
    vision: "Your Home, Their Verdict",
    accent: "#c94a1a",
  },
  {
    brand: "Byju's",
    emoji: "📚",
    category: "EdTech / coaching",
    target: "Middle-class parents",
    insight:
      "Parents aren't buying education. They're buying relief from the fear that they've failed to give their child a better life.",
    vision: "Absolution Through Achievement",
    accent: "#6b21a8",
  },
  {
    brand: "Amul",
    emoji: "🧈",
    category: "Dairy products",
    target: "Household women",
    insight:
      "Amul isn't trusted for taste alone. It's trusted as the one uncorrupted thing in a market full of adulteration anxiety.",
    vision: "The Pure Thing",
    accent: "#b45309",
  },
  {
    brand: "Maruti Suzuki",
    emoji: "🚗",
    category: "Entry-level cars",
    target: "Aspiring middle class",
    insight:
      "The first Maruti isn't a vehicle. It's the moment a family announces it has crossed an invisible social threshold.",
    vision: "The Arrival",
    accent: "#1d4ed8",
  },
];

const STAGE_ICONS = ["⚡", "🔭", "🔍", "⚖️", "💳", "✨"];
const STAGE_NAMES = [
  "Trigger",
  "Consider",
  "Search",
  "Choose",
  "Buy",
  "Experience",
];
const STAGE_SUB = [
  "Category Motivation",
  "Frame of Reference",
  "Information Sort",
  "Brand Discrimination",
  "Point-of-Sale",
  "Post-Purchase",
];

const CATEGORY_BUCKETS = [
  {
    id: "food_snack",
    triggers: [
      "snack",
      "chips",
      "biscuit",
      "cookie",
      "chocolate",
      "candy",
      "namkeen",
      "popcorn",
      "wafer",
      "crisp",
      "sweet",
      "mithai",
      "dessert",
      "ice cream",
      "food",
      "beverage",
      "drink",
      "juice",
      "soda",
      "tea",
      "coffee",
      "beer",
      "alcohol",
      "wine",
    ],
  },
  {
    id: "beauty",
    triggers: [
      "skincare",
      "skin care",
      "cream",
      "serum",
      "moisturizer",
      "sunscreen",
      "fairness",
      "makeup",
      "cosmetic",
      "lipstick",
      "beauty",
      "hair",
      "shampoo",
      "conditioner",
      "salon",
      "perfume",
      "fragrance",
      "deodorant",
      "soap",
      "face wash",
      "cleanser",
    ],
  },
  {
    id: "vehicle",
    triggers: [
      "car",
      "suv",
      "bike",
      "motorcycle",
      "scooter",
      "vehicle",
      "automobile",
      "sedan",
      "hatchback",
      "truck",
      "ev",
      "electric vehicle",
    ],
  },
  {
    id: "finance",
    triggers: [
      "insurance",
      "mutual fund",
      "investment",
      "savings",
      "loan",
      "credit",
      "bank",
      "finance",
      "wealth",
      "pension",
      "fd",
      "sip",
      "stock",
      "trading",
      "mortgage",
      "emi",
    ],
  },
  {
    id: "fashion",
    triggers: [
      "clothing",
      "clothes",
      "fashion",
      "apparel",
      "shoes",
      "footwear",
      "jewellery",
      "jewelry",
      "watch",
      "accessory",
      "handbag",
      "bag",
      "saree",
      "kurta",
      "denim",
      "shirt",
      "dress",
      "ethnic",
    ],
  },
  {
    id: "tech",
    triggers: [
      "mobile",
      "phone",
      "smartphone",
      "laptop",
      "computer",
      "tablet",
      "gadget",
      "earphone",
      "headphone",
      "camera",
      "tv",
      "television",
      "app",
      "software",
      "subscription",
      "streaming",
      "netflix",
      "gaming",
    ],
  },
  {
    id: "home",
    triggers: [
      "furniture",
      "home",
      "paint",
      "decor",
      "appliance",
      "washing machine",
      "fridge",
      "mixer",
      "vacuum",
      "mattress",
      "pillow",
      "bedsheet",
      "kitchen",
      "cookware",
      "utensil",
      "real estate",
      "flat",
      "apartment",
      "house",
      "property",
    ],
  },
  {
    id: "health",
    triggers: [
      "medicine",
      "health",
      "vitamin",
      "supplement",
      "protein",
      "gym",
      "fitness",
      "yoga",
      "hospital",
      "clinic",
      "pharma",
      "wellness",
      "ayurvedic",
      "diabetes",
      "bp",
      "weight loss",
      "diet",
    ],
  },
  {
    id: "education",
    triggers: [
      "education",
      "school",
      "college",
      "course",
      "coaching",
      "tuition",
      "edtech",
      "learning",
      "training",
      "upskilling",
      "degree",
      "certification",
      "byju",
      "unacademy",
    ],
  },
  {
    id: "travel",
    triggers: [
      "travel",
      "hotel",
      "flight",
      "holiday",
      "vacation",
      "tourism",
      "trip",
      "resort",
      "booking",
      "airline",
      "cruise",
      "adventure",
      "camping",
    ],
  },
];

const TENSION_MATRIX = {
  food_snack_woman: {
    label: "Women × Food/Snacks",
    chips: [
      "who spends all day feeding others and feels guilty enjoying something just for herself",
      "who wants a small indulgence but hears a voice asking if she really deserves it",
      "who is the keeper of everyone's health at home but craves the freedom to eat what she wants",
      "who buys snacks 'for the family' so she has an excuse to eat them too",
      "who wants pleasure without having to justify it to anyone, including herself",
      "who is everyone's nurturer and no one's guest, not even at her own table",
    ],
  },
  food_snack_man: {
    label: "Men × Food/Snacks",
    chips: [
      "who wants to unwind completely but feels he should be doing something productive",
      "who craves the pleasure of doing nothing and resents that he has to earn it",
      "who wants to be a carefree guy again but has too many responsibilities to forget",
      "who reaches for a snack when he really wants a break from being the one everyone depends on",
      "who enjoys simple pleasures but worries that admitting it makes him look soft",
      "who wants to switch off completely but can never fully let go",
    ],
  },
  food_snack_youth: {
    label: "Youth × Food/Snacks",
    chips: [
      "who wants to eat what they want without anyone commenting on their choices",
      "who uses snacking as a small act of rebellion against being told what's good for them",
      "who wants to belong to a group but also have their own thing that feels authentically theirs",
      "who wants to enjoy the moment without worrying about consequences",
      "who feels most like themselves when they're not trying to be anything for anyone",
      "who craves genuine pleasure in a life that increasingly feels like performance",
    ],
  },
  food_snack_middleclass: {
    label: "Aspiring × Food/Snacks",
    chips: [
      "who wants a small luxury that feels special without feeling extravagant",
      "who wants to give their family something that feels like a treat, not just sustenance",
      "who wants to feel like life has pleasures in it, even on an ordinary Tuesday",
      "who equates a good snack with proof that things are getting better",
      "who wants their children to remember the house as one where good things happened",
      "who buys branded snacks partly as a small, visible sign of having made it",
    ],
  },
  food_snack_affluent: {
    label: "Affluent × Food/Snacks",
    chips: [
      "who wants to enjoy simple pleasures without feeling they've lowered their standards",
      "who craves nostalgia for simpler times but can't go back to what felt ordinary",
      "who wants something that tastes real, not curated for someone trying to impress",
      "who is bored of premium and wants something that just tastes good without a story",
      "who wants permission to enjoy something common without it feeling like a concession",
      "who has everything and still finds the most comfort in the simplest things",
    ],
  },
  beauty_woman: {
    label: "Women × Beauty",
    chips: [
      "who wants to feel beautiful for herself, not to be noticed by anyone else",
      "who invests in her appearance but doesn't want to admit how much it matters to her",
      "who wants to look effortlessly good without anyone knowing how much effort it takes",
      "who buys skincare hoping it will fix on the outside what she can't fix on the inside",
      "who wants to age gracefully but is quietly terrified of becoming invisible",
      "who deserves to be taken care of but has forgotten how to do it for herself",
    ],
  },
  beauty_man: {
    label: "Men × Beauty",
    chips: [
      "who wants to look put-together but doesn't want to be seen as someone who tries",
      "who cares about his appearance more than he's allowed to admit",
      "who wants the results of a grooming routine without the vulnerability of having one",
      "who feels pressure to look sharp but fears looking like he's compensating for something",
      "who wants confidence in how he looks but hates that he needs it from a product",
      "who is getting older and wants to slow it down without making it obvious",
    ],
  },
  beauty_youth: {
    label: "Youth × Beauty",
    chips: [
      "who wants to look like themselves, just a better version, not someone else entirely",
      "who experiments with appearance to figure out who they are, not who others want them to be",
      "who wants to feel confident in their skin but hates that they don't already",
      "who uses beauty products to signal belonging to a group they're not sure they're part of",
      "who wants to be seen as naturally good-looking, not someone who had to work for it",
      "who is figuring out their face and their identity at the same time",
    ],
  },
  vehicle_man: {
    label: "Men × Vehicles",
    chips: [
      "who wants to feel in control of something when everything else feels uncertain",
      "who needs his car to say what he can't say about himself at work",
      "who wants to break free from routine but needs a machine that justifies the feeling",
      "who has achieved enough to deserve this but still needs to convince himself it's okay",
      "who wants power he can touch, since so much of his power is invisible and unacknowledged",
      "who wants to feel like he's moving forward, even when he's just commuting",
    ],
  },
  vehicle_woman: {
    label: "Women × Vehicles",
    chips: [
      "who wants a vehicle that signals she made this decision entirely on her own terms",
      "who wants freedom of movement but is tired of justifying the need for it",
      "who chose this car for herself but will have to defend it to someone at home",
      "who wants practicality without feeling like she surrendered her personality for it",
      "who wants the road to feel like hers, not borrowed from whoever's in the passenger seat",
      "who is done asking for a ride and wants to be the one others are waiting for",
    ],
  },
  vehicle_youth: {
    label: "Youth × Vehicles",
    chips: [
      "who wants a vehicle that makes them look like they've arrived, even if they haven't yet",
      "who needs their first bike or car to feel like the beginning of a real story",
      "who wants freedom but is still living under someone else's roof and rules",
      "who wants to be taken seriously on the road before anyone takes them seriously elsewhere",
      "who wants to feel like themselves the moment they turn the key",
      "who chose this vehicle partly so someone specific would finally notice them",
    ],
  },
  finance_man: {
    label: "Men × Finance",
    chips: [
      "who wants to provide for his family's future but can't bear thinking about his own absence",
      "who knows he should be doing more with his money but doesn't know who to trust",
      "who wants financial security but resents what it says about how close to the edge he really is",
      "who wants to feel in control of his future but suspects it's more random than he admits",
      "who avoids financial planning because starting means admitting how far behind he already is",
      "who wants to protect everyone he loves from a risk he refuses to name out loud",
    ],
  },
  finance_woman: {
    label: "Women × Finance",
    chips: [
      "who wants financial independence but was never taught that money could be hers to manage",
      "who saves quietly for something she's never told anyone about",
      "who wants to secure her family's future without being seen as the one who plans for the worst",
      "who worries that depending on someone else's income is one argument away from disaster",
      "who wants to invest but fears looking foolish in a world that didn't make space for her",
      "who is preparing for a future she hopes never comes, because that means she was right to worry",
    ],
  },
  finance_youth: {
    label: "Youth × Finance",
    chips: [
      "who wants financial freedom but was never taught the language to achieve it",
      "who is starting to earn and terrified of making the wrong move with it",
      "who wants to invest but doesn't want to become the kind of person who talks about investments",
      "who wants to feel like an adult with money without feeling like they've given up being young",
      "who saves secretly because ambition feels safer when no one's watching",
      "who wants security but also wants to believe they're too young to need it yet",
    ],
  },
  fashion_woman: {
    label: "Women × Fashion",
    chips: [
      "who dresses for herself but is always aware of who else is in the room",
      "who wants to stand out beautifully without being accused of trying too hard",
      "who buys clothes that make her feel like the person she's still becoming",
      "who wants fashion that gives her permission to take up more space",
      "who is dressing for a life she wants, not quite the one she has",
      "who wants to feel like herself on the outside when everything inside is still shifting",
    ],
  },
  fashion_man: {
    label: "Men × Fashion",
    chips: [
      "who wants to dress well but doesn't want anyone to think he thought about it",
      "who wants clothes that do the talking so he doesn't have to",
      "who is more conscious of how he looks than he'd ever say out loud",
      "who dresses to signal arrival to people who haven't been told yet",
      "who wants style that reads as effortless even though effortless takes work",
      "who wants to look like himself, just the version of himself things are going well for",
    ],
  },
  fashion_youth: {
    label: "Youth × Fashion",
    chips: [
      "who dresses to belong somewhere before they're sure exactly where that is",
      "who wants clothes that feel like a statement, not just a covering",
      "who uses fashion to try on identities they're not ready to commit to",
      "who wants to look original but is terrified of being too far outside what's accepted",
      "who wants their clothes to say something the rest of their life hasn't proven yet",
      "who is figuring out who they are, one outfit at a time",
    ],
  },
  tech_man: {
    label: "Men × Tech",
    chips: [
      "who wants to feel like he's ahead of the curve before the curve catches up",
      "who buys tech to feel capable in a world that keeps changing faster than he can learn",
      "who uses gadgets to feel in control when so much else isn't",
      "who wants the best tool available, even if he'll only use half its features",
      "who uses tech as a proxy for the ambition he can't express any other way",
      "who wants the status that comes with the latest device without needing to explain the price",
    ],
  },
  tech_youth: {
    label: "Youth × Tech",
    chips: [
      "who wants a device that keeps them connected without making them feel like they can't disconnect",
      "who needs the right tech to compete in a world that judges you by your setup",
      "who wants to create things but fears the gap between what they imagine and what they can make",
      "who uses technology to feel less alone in rooms where they don't belong yet",
      "who wants a phone that feels like an extension of who they want to be",
      "who keeps upgrading hoping the next device will finally make them feel ready",
    ],
  },
  tech_woman: {
    label: "Women × Tech",
    chips: [
      "who wants technology that respects her intelligence, not one designed as if she needs help",
      "who is more capable with tech than anyone in her circle assumes",
      "who wants a device that makes her life simpler, not one she has to learn to manage",
      "who is tired of being sold tech through the men in her life",
      "who wants tools that amplify what she already does well, not replace her judgment",
      "who knows exactly what she needs but is ignored the moment she walks into the store",
    ],
  },
  home_woman: {
    label: "Women × Home",
    chips: [
      "who wants her home to reflect who she is, not just who she takes care of",
      "who pours herself into the house and wonders if anyone notices what it costs her",
      "who wants her home to be a refuge but keeps turning it into a project",
      "who decorates to feel in control of at least one space when the rest of life isn't",
      "who is creating something beautiful for everyone else to live inside",
      "who wants guests to walk in and feel her taste without knowing how hard she worked for it",
    ],
  },
  home_man: {
    label: "Men × Home",
    chips: [
      "who wants a home he's proud of but doesn't know how to say that without sounding soft",
      "who provides the house but doesn't quite feel like it's his home yet",
      "who wants to feel settled without admitting how unsettled he still is",
      "who invests in the home because it's the one asset he can see and touch",
      "who wants the home to project success on his behalf even when he's not there",
      "who wants a space to be himself, fully, without performing for anyone",
    ],
  },
  health_woman: {
    label: "Women × Health",
    chips: [
      "who takes care of everyone's health but quietly neglects her own",
      "who wants to feel well but has normalized feeling tired for so long she's forgotten the difference",
      "who would do anything for her family's health but struggles to justify doing it for herself",
      "who knows something is wrong but is afraid of what finding out might mean for everyone else",
      "who wants to be healthy enough to be there for others, not for her own sake",
      "who is the last person in the house to be taken care of and has almost made peace with it",
    ],
  },
  health_man: {
    label: "Men × Health",
    chips: [
      "who ignores symptoms because paying attention to them means admitting vulnerability",
      "who wants to stay strong but hasn't told anyone he's already feeling the decline",
      "who takes care of his health quietly so no one thinks he's worried",
      "who treats his body like a machine and keeps being surprised when it needs maintenance",
      "who wants to be healthy but won't slow down long enough to actually become it",
      "who wants his strength back but doesn't know how to ask for help getting there",
    ],
  },
  health_youth: {
    label: "Youth × Health",
    chips: [
      "who wants to feel good in their body but is surrounded by images of what that should look like",
      "who wants to be healthy without it becoming another thing they're failing at",
      "who wants energy and focus but doesn't want a lifestyle that replaces their actual life",
      "who knows they should take better care of themselves but doesn't feel like they're worth the effort yet",
      "who wants wellness but not the identity that comes packaged with it",
      "who is too young to feel this tired but doesn't know who to tell",
    ],
  },
  education_middleclass: {
    label: "Aspiring × Education",
    chips: [
      "who wants to give their child every advantage they never had, even if it costs more than they can afford",
      "who invests in education hoping it will guarantee a future nothing else can",
      "who measures their own success by how much further their child gets than they did",
      "who feels guilty every time they can't give more, even when they're already giving everything",
      "who treats their child's education as the one debt they're allowed to take on without shame",
      "who wants certainty in an uncertain world and has decided education is the closest thing to it",
    ],
  },
  education_youth: {
    label: "Youth × Education",
    chips: [
      "who wants to learn but is scared of committing to a direction they might regret",
      "who studies for a future that doesn't feel like it belongs to them yet",
      "who wants to be someone, but hasn't been given permission to decide who",
      "who fears that choosing wrong now will close every door that matters later",
      "who works hard not for passion but because stopping feels more dangerous than continuing",
      "who is building credentials for a life they're not sure they want",
    ],
  },
  travel_man: {
    label: "Men × Travel",
    chips: [
      "who wants to escape completely but can't stop checking his phone even on holiday",
      "who plans the trip for everyone else and arrives at the destination still exhausted",
      "who wants adventure but books the safe version because he can't afford the risk",
      "who wants to feel free but keeps choosing vacations that look good to other people",
      "who travels to recharge but keeps giving his energy away before the trip is over",
      "who wants to be somewhere else and fears that somewhere else will feel the same",
    ],
  },
  travel_woman: {
    label: "Women × Travel",
    chips: [
      "who wants to go somewhere no one needs anything from her, even for a week",
      "who plans every detail of the family holiday and experiences none of it as a holiday",
      "who wants to travel on her own terms but feels the pull of guilt before she even books",
      "who has seen the world in her mind for years and keeps waiting for the right time",
      "who wants to feel like herself, not a mother or wife or daughter, just for the duration of a flight",
      "who travels to collect experiences that are entirely hers, accountable to no one",
    ],
  },
  travel_youth: {
    label: "Youth × Travel",
    chips: [
      "who wants to see the world before the world asks them to settle down",
      "who travels to find out who they are when nobody who knows them is watching",
      "who wants an experience, not a photo, but still takes the photo",
      "who is chasing freedom and secretly hoping someone is watching them be free",
      "who wants to go far enough away that they can't be reached, just to know they could",
      "who books the trip as proof to themselves that their life is actually happening",
    ],
  },
};

const TARGET_ARCHETYPES = [
  {
    id: "woman",
    triggers: [
      "women",
      "woman",
      "female",
      "wife",
      "mother",
      "mom",
      "mum",
      "housewife",
      "girl",
      "she ",
      "her ",
      "ladies",
      "homemaker",
      "lady",
    ],
  },
  {
    id: "man",
    triggers: [
      "men ",
      "men,",
      "^men$",
      " man ",
      "male",
      "husband",
      "father",
      "professional",
      "executive",
      "manager",
      "businessman",
      "guy",
      "boys",
      "gents",
    ],
  },
  {
    id: "youth",
    triggers: [
      "youth",
      "young",
      "teen",
      "student",
      "gen z",
      "millennial",
      "college",
      "university",
      "kids",
      "adolescent",
      "generation",
    ],
  },
  {
    id: "middleclass",
    triggers: [
      "middle",
      "aspiring",
      "working class",
      "lower income",
      "modest",
      "blue collar",
      "mass market",
      "affordable",
      "budget",
      "emerging",
    ],
  },
  {
    id: "affluent",
    triggers: [
      "affluent",
      "luxury",
      "wealthy",
      "rich",
      "premium",
      "high income",
      "elite",
      "upper",
      "successful",
      "high net",
    ],
  },
];

const FALLBACK_CHIPS = {
  man: [
    "who wants to feel like a winner but has no clear path to prove it",
    "who craves respect from others but hates needing it",
    "who wants to break free from routine but can't risk what he's built",
    "who knows exactly what success looks like but fears he's falling behind",
    "who wants to be seen as powerful without appearing to try",
    "who wants to escape, just for a moment, without losing everything",
  ],
  woman: [
    "who wants to succeed on her own terms but fears being seen as selfish",
    "who loves her family but secretly grieves the version of herself she gave up",
    "who takes care of everyone else and quietly wonders who takes care of her",
    "who wants to be admired for who she is, not just the roles she plays",
    "who is everyone's priority except her own",
    "who gives everything and has learned not to expect the same in return",
  ],
  youth: [
    "who desperately wants to stand out but is terrified of not fitting in",
    "who wants to be authentic but shapes every move for an invisible audience",
    "who feels the pressure to have a defined future but wants to stay free",
    "who wants to rebel but only in ways that will still be approved of",
    "who craves belonging and uniqueness at exactly the same time",
    "who is building an identity in public and terrified of getting it wrong",
  ],
  middleclass: [
    "who wants to believe tomorrow will be better but has been disappointed before",
    "who wants a taste of the good life without looking like they're pretending",
    "who works hard in silence and desperately wants someone to notice",
    "who dreams big in private but plays it safe in public",
    "who wants to feel like they've made it, even if only for a moment",
    "who protects their family from a future they're afraid to describe out loud",
  ],
  affluent: [
    "who has achieved everything expected of them and feels strangely empty",
    "who wants to be admired for taste, not just wealth",
    "who wants to show off without looking like someone who needs to show off",
    "who has status but craves the feeling of earning something real",
    "who wants experiences that money can't obviously buy",
    "who worries their success has made them invisible as a person",
  ],
  default: [
    "who wants to feel alive again but can't afford to blow up the life they built",
    "who wants recognition but can't be seen wanting it",
    "who craves change but is more afraid of losing what they have",
    "who wants to be their truest self but was never given permission",
    "who wants to matter to someone, and suspects they already don't",
    "who is quietly exhausted by the gap between who they are and who they're supposed to be",
  ],
};

function detectTargetId(t) {
  const l = t.toLowerCase();
  // Check woman first to avoid "man" matching inside "woman"
  const womanTriggers = [
    "women",
    "woman",
    "female",
    "wife",
    "mother",
    "mom",
    "mum",
    "housewife",
    "girl",
    "she ",
    "her ",
    "ladies",
    "homemaker",
    "lady",
  ];
  if (womanTriggers.some((x) => l.includes(x))) return "woman";
  // For man, use word boundary to avoid matching inside "woman", "human", etc.
  const manTriggers = [
    "male",
    "husband",
    "father",
    "businessman",
    "guy",
    "boys",
    "gents",
    "executive",
    "manager",
    "professional",
  ];
  if (
    manTriggers.some((x) => l.includes(x)) ||
    /\bmen\b/.test(l) ||
    /\bman\b/.test(l)
  )
    return "man";
  for (const a of TARGET_ARCHETYPES.filter(
    (a) => a.id !== "man" && a.id !== "woman",
  )) {
    if (a.triggers.some((x) => l.includes(x))) return a.id;
  }
  return "default";
}
function detectCategoryId(c) {
  const l = c.toLowerCase();
  for (const b of CATEGORY_BUCKETS)
    if (b.triggers.some((x) => l.includes(x))) return b.id;
  return null;
}
function detectTensions(cat, tgt) {
  const catId = detectCategoryId(cat);
  const tgtId = detectTargetId(tgt);
  const key = catId ? `${catId}_${tgtId}` : null;
  if (key && TENSION_MATRIX[key]) return TENSION_MATRIX[key];
  return {
    label: "Add a tension specific to this person",
    chips: FALLBACK_CHIPS[tgtId] || FALLBACK_CHIPS.default,
  };
}

const ALL_COUNTRIES = [
  "Afghanistan",
  "Albania",
  "Algeria",
  "Andorra",
  "Angola",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belarus",
  "Belgium",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Botswana",
  "Brazil",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cabo Verde",
  "Cambodia",
  "Cameroon",
  "Canada",
  "Central African Republic",
  "Chad",
  "Chile",
  "China",
  "Colombia",
  "Comoros",
  "Congo (Brazzaville)",
  "Congo (DRC)",
  "Costa Rica",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Czech Republic",
  "Denmark",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Ethiopia",
  "Fiji",
  "Finland",
  "France",
  "Gabon",
  "Gambia",
  "Georgia",
  "Germany",
  "Ghana",
  "Greece",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Honduras",
  "Hungary",
  "Iceland",
  "India",
  "Indonesia",
  "Iran",
  "Iraq",
  "Ireland",
  "Israel",
  "Italy",
  "Jamaica",
  "Japan",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Luxembourg",
  "Madagascar",
  "Malawi",
  "Malaysia",
  "Maldives",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Mauritania",
  "Mauritius",
  "Mexico",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Morocco",
  "Mozambique",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Nicaragua",
  "Niger",
  "Nigeria",
  "North Korea",
  "North Macedonia",
  "Norway",
  "Oman",
  "Pakistan",
  "Palau",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Qatar",
  "Romania",
  "Russia",
  "Rwanda",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "São Tomé and Príncipe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Africa",
  "South Korea",
  "South Sudan",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Suriname",
  "Sweden",
  "Switzerland",
  "Syria",
  "Taiwan",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Turkey",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatican City",
  "Venezuela",
  "Vietnam",
  "Yemen",
  "Zambia",
  "Zimbabwe",
];

// Convert country name to flag emoji
function countryToFlag(country) {
  const map = {
    Afghanistan: "🇦🇫",
    Albania: "🇦🇱",
    Algeria: "🇩🇿",
    Andorra: "🇦🇩",
    Angola: "🇦🇴",
    Argentina: "🇦🇷",
    Armenia: "🇦🇲",
    Australia: "🇦🇺",
    Austria: "🇦🇹",
    Azerbaijan: "🇦🇿",
    Bahamas: "🇧🇸",
    Bahrain: "🇧🇭",
    Bangladesh: "🇧🇩",
    Barbados: "🇧🇧",
    Belarus: "🇧🇾",
    Belgium: "🇧🇪",
    Belize: "🇧🇿",
    Benin: "🇧🇯",
    Bhutan: "🇧🇹",
    Bolivia: "🇧🇴",
    "Bosnia and Herzegovina": "🇧🇦",
    Botswana: "🇧🇼",
    Brazil: "🇧🇷",
    Brunei: "🇧🇳",
    Bulgaria: "🇧🇬",
    "Burkina Faso": "🇧🇫",
    Burundi: "🇧🇮",
    "Cabo Verde": "🇨🇻",
    Cambodia: "🇰🇭",
    Cameroon: "🇨🇲",
    Canada: "🇨🇦",
    "Central African Republic": "🇨🇫",
    Chad: "🇹🇩",
    Chile: "🇨🇱",
    China: "🇨🇳",
    Colombia: "🇨🇴",
    Comoros: "🇰🇲",
    "Congo (Brazzaville)": "🇨🇬",
    "Congo (DRC)": "🇨🇩",
    "Costa Rica": "🇨🇷",
    Croatia: "🇭🇷",
    Cuba: "🇨🇺",
    Cyprus: "🇨🇾",
    "Czech Republic": "🇨🇿",
    Denmark: "🇩🇰",
    Djibouti: "🇩🇯",
    Dominica: "🇩🇲",
    "Dominican Republic": "🇩🇴",
    Ecuador: "🇪🇨",
    Egypt: "🇪🇬",
    "El Salvador": "🇸🇻",
    "Equatorial Guinea": "🇬🇶",
    Eritrea: "🇪🇷",
    Estonia: "🇪🇪",
    Eswatini: "🇸🇿",
    Ethiopia: "🇪🇹",
    Fiji: "🇫🇯",
    Finland: "🇫🇮",
    France: "🇫🇷",
    Gabon: "🇬🇦",
    Gambia: "🇬🇲",
    Georgia: "🇬🇪",
    Germany: "🇩🇪",
    Ghana: "🇬🇭",
    Greece: "🇬🇷",
    Grenada: "🇬🇩",
    Guatemala: "🇬🇹",
    Guinea: "🇬🇳",
    "Guinea-Bissau": "🇬🇼",
    Guyana: "🇬🇾",
    Haiti: "🇭🇹",
    Honduras: "🇭🇳",
    Hungary: "🇭🇺",
    Iceland: "🇮🇸",
    India: "🇮🇳",
    Indonesia: "🇮🇩",
    Iran: "🇮🇷",
    Iraq: "🇮🇶",
    Ireland: "🇮🇪",
    Israel: "🇮🇱",
    Italy: "🇮🇹",
    Jamaica: "🇯🇲",
    Japan: "🇯🇵",
    Jordan: "🇯🇴",
    Kazakhstan: "🇰🇿",
    Kenya: "🇰🇪",
    Kiribati: "🇰🇮",
    Kuwait: "🇰🇼",
    Kyrgyzstan: "🇰🇬",
    Laos: "🇱🇦",
    Latvia: "🇱🇻",
    Lebanon: "🇱🇧",
    Lesotho: "🇱🇸",
    Liberia: "🇱🇷",
    Libya: "🇱🇾",
    Liechtenstein: "🇱🇮",
    Lithuania: "🇱🇹",
    Luxembourg: "🇱🇺",
    Madagascar: "🇲🇬",
    Malawi: "🇲🇼",
    Malaysia: "🇲🇾",
    Maldives: "🇲🇻",
    Mali: "🇲🇱",
    Malta: "🇲🇹",
    "Marshall Islands": "🇲🇭",
    Mauritania: "🇲🇷",
    Mauritius: "🇲🇺",
    Mexico: "🇲🇽",
    Micronesia: "🇫🇲",
    Moldova: "🇲🇩",
    Monaco: "🇲🇨",
    Mongolia: "🇲🇳",
    Montenegro: "🇲🇪",
    Morocco: "🇲🇦",
    Mozambique: "🇲🇿",
    Myanmar: "🇲🇲",
    Namibia: "🇳🇦",
    Nauru: "🇳🇷",
    Nepal: "🇳🇵",
    Netherlands: "🇳🇱",
    "New Zealand": "🇳🇿",
    Nicaragua: "🇳🇮",
    Niger: "🇳🇪",
    Nigeria: "🇳🇬",
    "North Korea": "🇰🇵",
    "North Macedonia": "🇲🇰",
    Norway: "🇳🇴",
    Oman: "🇴🇲",
    Pakistan: "🇵🇰",
    Palau: "🇵🇼",
    Panama: "🇵🇦",
    "Papua New Guinea": "🇵🇬",
    Paraguay: "🇵🇾",
    Peru: "🇵🇪",
    Philippines: "🇵🇭",
    Poland: "🇵🇱",
    Portugal: "🇵🇹",
    Qatar: "🇶🇦",
    Romania: "🇷🇴",
    Russia: "🇷🇺",
    Rwanda: "🇷🇼",
    "Saint Kitts and Nevis": "🇰🇳",
    "Saint Lucia": "🇱🇨",
    "Saint Vincent and the Grenadines": "🇻🇨",
    Samoa: "🇼🇸",
    "San Marino": "🇸🇲",
    "São Tomé and Príncipe": "🇸🇹",
    "Saudi Arabia": "🇸🇦",
    Senegal: "🇸🇳",
    Serbia: "🇷🇸",
    Seychelles: "🇸🇨",
    "Sierra Leone": "🇸🇱",
    Singapore: "🇸🇬",
    Slovakia: "🇸🇰",
    Slovenia: "🇸🇮",
    "Solomon Islands": "🇸🇧",
    Somalia: "🇸🇴",
    "South Africa": "🇿🇦",
    "South Korea": "🇰🇷",
    "South Sudan": "🇸🇸",
    Spain: "🇪🇸",
    "Sri Lanka": "🇱🇰",
    Sudan: "🇸🇩",
    Suriname: "🇸🇷",
    Sweden: "🇸🇪",
    Switzerland: "🇨🇭",
    Syria: "🇸🇾",
    Taiwan: "🇹🇼",
    Tajikistan: "🇹🇯",
    Tanzania: "🇹🇿",
    Thailand: "🇹🇭",
    "Timor-Leste": "🇹🇱",
    Togo: "🇹🇬",
    Tonga: "🇹🇴",
    "Trinidad and Tobago": "🇹🇹",
    Tunisia: "🇹🇳",
    Turkey: "🇹🇷",
    Turkmenistan: "🇹🇲",
    Tuvalu: "🇹🇻",
    Uganda: "🇺🇬",
    Ukraine: "🇺🇦",
    "United Arab Emirates": "🇦🇪",
    "United Kingdom": "🇬🇧",
    "United States": "🇺🇸",
    Uruguay: "🇺🇾",
    Uzbekistan: "🇺🇿",
    Vanuatu: "🇻🇺",
    "Vatican City": "🇻🇦",
    Venezuela: "🇻🇪",
    Vietnam: "🇻🇳",
    Yemen: "🇾🇪",
    Zambia: "🇿🇲",
    Zimbabwe: "🇿🇼",
  };
  return map[country] || "🌍";
}

const ROLE_CHIPS = {
  "Women_Teens (13–19)": [
    "School student",
    "Part-time worker",
    "Social media creator",
    "Athlete / sports player",
    "First relationship",
    "Dealing with body image",
  ],
  "Women_Young Adults (20–29)": [
    "Recent graduate",
    "First job",
    "Living independently",
    "New relationship",
    "Navigating career vs. ambition",
    "Side hustle builder",
  ],
  "Women_Millennials (30–39)": [
    "New mother",
    "Working mother",
    "Recently married",
    "First-time homebuyer",
    "Returning to workforce",
    "Building a business",
  ],
  "Women_Middle-Aged (40–54)": [
    "Empty nester",
    "Caregiver for aging parents",
    "Career pivot",
    "Divorce / single again",
    "Health-conscious reinvention",
    "Senior professional",
  ],
  "Women_Older Adults (55–69)": [
    "Grandmother",
    "Pre-retirement",
    "Recent retiree",
    "Widowed / newly single",
    "Rediscovering independence",
    "Health management",
  ],
  "Women_Seniors (70+)": [
    "Living alone",
    "With grandchildren",
    "Managing health",
    "Downsizing home",
    "Financially dependent",
    "Active and independent",
  ],

  "Men_Teens (13–19)": [
    "School student",
    "Aspiring athlete",
    "Gamer",
    "Part-time worker",
    "First relationship",
    "Finding identity",
  ],
  "Men_Young Adults (20–29)": [
    "Recent graduate",
    "First job",
    "Living alone for the first time",
    "Early investor",
    "New driver",
    "Building social status",
  ],
  "Men_Millennials (30–39)": [
    "New father",
    "Recently married",
    "First-time homebuyer",
    "Career ladder climber",
    "Startup founder",
    "Breadwinner under pressure",
  ],
  "Men_Middle-Aged (40–54)": [
    "Midlife reassessment",
    "Senior professional",
    "Caregiver for parents",
    "Divorced / starting over",
    "Business owner",
    "Health wake-up call",
  ],
  "Men_Older Adults (55–69)": [
    "Pre-retirement",
    "Empty nester",
    "Recent retiree",
    "Grandparent",
    "Second marriage",
    "Legacy builder",
  ],
  "Men_Seniors (70+)": [
    "Active retiree",
    "Managing health",
    "Living with family",
    "Financially settled",
    "Recently widowed",
    "Independent and proud",
  ],

  "All Genders_Teens (13–19)": [
    "School student",
    "Social media native",
    "First job",
    "Athlete",
    "Identity exploration",
    "Creative / artist",
  ],
  "All Genders_Young Adults (20–29)": [
    "Recent graduate",
    "First job",
    "New to the city",
    "Freelancer",
    "Relationship milestone",
    "Building credit",
  ],
  "All Genders_Millennials (30–39)": [
    "New parent",
    "First-time homebuyer",
    "Career transition",
    "Entrepreneur",
    "Recovering from burnout",
    "Health-focused",
  ],
  "All Genders_Middle-Aged (40–54)": [
    "Caregiver",
    "Career reinvention",
    "Empty nester",
    "Business owner",
    "Health management",
    "Financially planning ahead",
  ],
  "All Genders_Older Adults (55–69)": [
    "Pre-retirement",
    "Active traveller",
    "Grandparent",
    "Community leader",
    "Downsizing",
    "Second act career",
  ],
  "All Genders_Seniors (70+)": [
    "Active and independent",
    "Managing health",
    "Grandparent",
    "Downsizing",
    "Living alone",
    "Financially settled",
  ],

  "Non-binary / Gender-fluid_Young Adults (20–29)": [
    "Identity exploration",
    "First job",
    "Community builder",
    "Creative professional",
    "Advocate",
    "Living authentically",
  ],
  "Non-binary / Gender-fluid_Millennials (30–39)": [
    "Career builder",
    "Partnership / family",
    "Health-conscious",
    "Community leader",
    "Entrepreneur",
    "Creative professional",
  ],
  "Transgender_Young Adults (20–29)": [
    "Identity exploration",
    "Coming out journey",
    "First job",
    "Community builder",
    "Advocate",
    "Living authentically",
  ],
  "Transgender_Millennials (30–39)": [
    "Career builder",
    "Transition journey",
    "Health-conscious",
    "Community leader",
    "Living authentically",
    "Partner / family",
  ],
};

function getRoleChips(gender, ageGroup) {
  if (!gender && !ageGroup) return [];
  const key = `${gender}_${ageGroup}`;
  if (ROLE_CHIPS[key]) return ROLE_CHIPS[key];
  // fallback by gender only
  const genderKey = Object.keys(ROLE_CHIPS).find((k) =>
    k.startsWith(gender + "_"),
  );
  if (genderKey) return ROLE_CHIPS[genderKey];
  return [
    "New parent",
    "First-time homebuyer",
    "Career transition",
    "Student",
    "Retiree",
    "Small business owner",
    "Caregiver",
    "Recent graduate",
  ];
}

const LOADING_CARDS = [
  {
    tag: "BRANDING TRUTH",
    text: "A brand is not what you say it is. It is what they say it is when you are not in the room.",
    author: "Marty Neumeier",
  },
  {
    tag: "CONSUMER INSIGHT",
    text: "People do not buy what you do. They buy why you do it.",
    author: "Simon Sinek",
  },
  {
    tag: "ADVERTISING WISDOM",
    text: "The consumer is not a moron. She is your wife.",
    author: "David Ogilvy",
  },
  {
    tag: "CULTURAL LENS",
    text: "Culture eats strategy for breakfast.",
    author: "Peter Drucker",
  },
  {
    tag: "BRAND STRATEGY",
    text: "In the consumer's mind, your brand is the sum of every experience they have had with you.",
    author: "Jeff Bezos",
  },
  {
    tag: "INSIGHT PRINCIPLE",
    text: "The consumer has a remarkable memory. They remember everything except your excuses.",
    author: "David Ogilvy",
  },
  {
    tag: "HUMAN TRUTH",
    text: "People will forget what you said. They will forget what you did. But they will never forget how you made them feel.",
    author: "Maya Angelou",
  },
  {
    tag: "ADVERTISING TRUTH",
    text: "Nobody reads advertising. People read what interests them. Sometimes it is an ad.",
    author: "Howard Luck Gossage",
  },
  {
    tag: "BRAND BUILDING",
    text: "A brand is the set of expectations, memories, stories and relationships that, taken together, account for a consumer's decision to choose one product over another.",
    author: "Seth Godin",
  },
  {
    tag: "CULTURAL INSIGHT",
    text: "We do not see things as they are. We see things as we are.",
    author: "Anaïs Nin",
  },
  {
    tag: "STRATEGIC TRUTH",
    text: "Strategy is not about being the best. It is about being unique.",
    author: "Michael Porter",
  },
  {
    tag: "CONSUMER TRUTH",
    text: "The aim of marketing is to know and understand the customer so well that the product sells itself.",
    author: "Peter Drucker",
  },
  {
    tag: "CREATIVE THINKING",
    text: "Creativity is connecting things others fail to see as connected.",
    author: "Steve Jobs",
  },
  {
    tag: "BRAND WISDOM",
    text: "Your brand is a story unfolding across all customer touch points.",
    author: "Jonah Sachs",
  },
  {
    tag: "INSIGHT METHOD",
    text: "Observation tells you what. Insight tells you why. Most brands stop at what.",
    author: "WhyBuy",
  },
];

function LoadingScreen({ category, gender, ageGroup, country }) {
  const [cardIdx, setCardIdx] = useState(0);
  const [fade, setFade] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Card rotation every 3s
    const cardTimer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCardIdx((i) => (i + 1) % LOADING_CARDS.length);
        setFade(true);
      }, 400);
    }, 3200);

    // Progress bar: takes ~18s to reach 92% then slows
    const start = Date.now();
    const progressTimer = setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      const p =
        elapsed < 15
          ? Math.min(92, (elapsed / 15) * 92)
          : Math.min(97, 92 + (elapsed - 15) * 0.5);
      setProgress(p);
    }, 200);

    return () => {
      clearInterval(cardTimer);
      clearInterval(progressTimer);
    };
  }, []);

  const card = LOADING_CARDS[cardIdx];
  const target = [gender, ageGroup, country].filter(Boolean).join(" · ");

  return (
    <div className="loading-screen">
      <div className="ls-top">
        <div className="ls-spinner">
          <svg viewBox="0 0 50 50" width="44" height="44">
            <circle
              cx="25"
              cy="25"
              r="20"
              fill="none"
              stroke="rgba(201,74,26,0.15)"
              strokeWidth="3"
            />
            <circle
              cx="25"
              cy="25"
              r="20"
              fill="none"
              stroke="#c94a1a"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="126"
              strokeDashoffset="96"
              style={{
                transformOrigin: "center",
                animation: "spin 1s linear infinite",
              }}
            />
          </svg>
        </div>
        <div className="ls-status">
          <div className="ls-title">
            Uncovering the insight{category ? ` for ${category}` : ""}…
          </div>
          {target && <div className="ls-target">{target}</div>}
        </div>
      </div>

      <div className="ls-progress-wrap">
        <div className="ls-progress-bar" style={{ width: `${progress}%` }} />
      </div>

      <div className={`ls-card ${fade ? "ls-fade-in" : "ls-fade-out"}`}>
        <div className="ls-card-tag">{card.tag}</div>
        <blockquote className="ls-card-quote">"{card.text}"</blockquote>
        <div className="ls-card-author">&#8212; {card.author}</div>
      </div>

      <div className="ls-dots">
        {LOADING_CARDS.slice(0, 8).map((_, i) => (
          <div
            key={i}
            className={`ls-dot ${i === cardIdx % 8 ? "active" : ""}`}
          />
        ))}
      </div>

      <p className="ls-footnote">
        Analysing consumer psychology · Mapping cultural context · Surfacing
        brand tensions
      </p>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("hero");
  const [category, setCategory] = useState("");
  const [gender, setGender] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [country, setCountry] = useState("");
  const [consumerRole, setConsumerRole] = useState("");
  const [tension, setTension] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [activeStage, setActiveStage] = useState(null);
  const [flipped, setFlipped] = useState({});
  const [shareModal, setShareModal] = useState(false);
  const [toast, setToast] = useState("");

  const targetString = [gender, ageGroup, country].filter(Boolean).join(", ");
  const canGenerate = category.trim() && (gender || ageGroup || country);

  const BACKEND_BASE = import.meta.env.VITE_BACKEND_URL || "";

  const generate = async () => {
    if (!canGenerate) return;
    setLoading(true);
    setError("");
    try {
      const url = BACKEND_BASE
        ? `${BACKEND_BASE}/anthopic/generate`
        : "/anthopic/generate";
      const res = await axios.post(
        url,
        {
          model: "claude-sonnet-4-20250514",
          max_tokens: 1500,
          system: SYSTEM_PROMPT,
          messages: [
            {
              role: "user",
              content: [
                `Product category: ${category}`,
                gender ? `Gender: ${gender}` : "",
                ageGroup ? `Age group: ${ageGroup}` : "",
                country ? `Country / Market: ${country}` : "",
                consumerRole
                  ? `Consumer role / life stage: ${consumerRole}`
                  : "",
                tension.trim() ? `Psychological tension: ${tension}` : "",
              ]
                .filter(Boolean)
                .join("\n"),
            },
          ],
        },
        {
          headers: { "Content-Type": "application/json" },
        },
      );
      const data = res.data;
      const text = data.content.map((i) => i.text || "").join("");
      setResult(JSON.parse(text.replace(/```json|```/g, "").trim()));
      setPage("result");
      window.scrollTo(0, 0);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const share = (method) => {
    if (!result) return;
    const text = `🔍 Consumer Insight: ${category} × ${targetString}\n\n"${result.pullQuote}"\n\nBrand Vision: "${result.brandVision}"\n\nCore Insight: ${result.coreInsight}\n\nvia WhyBuy`;
    if (method === "copy") {
      navigator.clipboard.writeText(text);
      showToast("✓ Copied to clipboard");
    }
    if (method === "twitter")
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(`"${result.pullQuote}"\n\nBrand Vision: "${result.brandVision}"\n\nvia WhyBuy`)}`,
        "_blank",
      );
    if (method === "linkedin")
      window.open(
        `https://www.linkedin.com/sharing/share-offsite/?url=https://insightengine.io&summary=${encodeURIComponent(text)}`,
        "_blank",
      );
    if (method === "whatsapp")
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    setShareModal(false);
  };

  const reset = () => {
    setPage("hero");
    setResult(null);
    setFlipped({});
    setActiveStage(null);
    setTension("");
    setCountry("");
    setAgeGroup("");
    setGender("");
    setConsumerRole("");
    window.scrollTo(0, 0);
  };

  return (
    <div className="app">
      <style>{css}</style>
      <link
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Inter:wght@400;500;600&display=swap"
        rel="stylesheet"
      />

      {toast && <div className="toast">{toast}</div>}

      {shareModal && (
        <div className="overlay" onClick={() => setShareModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <span className="modal-title">Share this Insight</span>
              <button className="modal-x" onClick={() => setShareModal(false)}>
                ✕
              </button>
            </div>
            {result && <div className="modal-quote">"{result.pullQuote}"</div>}
            <div className="share-list">
              <button className="share-item" onClick={() => share("copy")}>
                <span>📋</span> Copy full report text
              </button>
              <button className="share-item" onClick={() => share("twitter")}>
                <span>𝕏</span> Post on X / Twitter
              </button>
              <button className="share-item" onClick={() => share("linkedin")}>
                <span className="li-icon">in</span> Share on LinkedIn
              </button>
              <button className="share-item" onClick={() => share("whatsapp")}>
                <span>💬</span> Send on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="nav">
        <div className="nav-brand" onClick={reset}>
          <span className="nav-name">WhyBuy</span>
        </div>
        <div className="nav-links">
          {result && (
            <button className="nav-cta" onClick={() => setPage("result")}>
              My Report
            </button>
          )}
        </div>
      </nav>

      {loading && (
        <LoadingScreen
          category={category}
          gender={gender}
          ageGroup={ageGroup}
          country={country}
        />
      )}

      {!loading && page === "hero" && (
        <main className="hero">
          <div className="hero-badge">A BRAND STRATEGY TOOL</div>
          <h1 className="hero-h1">
            Find the <em>Why</em>
            <br />
            behind the Buy.
          </h1>
          <p className="hero-sub">
            Observations tell you what customers do. Insights reveal why. The
            emotional tension at the heart of every purchase decision.
          </p>

          <div className="form-card">
            {/* Product Category */}
            <div className="field">
              <label className="field-label">PRODUCT CATEGORY</label>
              <input
                className="field-input"
                placeholder="e.g. SUV vehicles, Premium skincare, Life insurance…"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && generate()}
              />
            </div>

            {/* Gender + Age row */}
            <div className="two-field-row">
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="field-label">GENDER</label>
                <div className="country-select-wrap">
                  <select
                    className="country-select"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="">Select gender…</option>
                    <option value="Women">Women</option>
                    <option value="Men">Men</option>
                    <option value="Transgender">Transgender</option>
                    <option value="Non-binary / Gender-fluid">
                      Non-binary / Gender-fluid
                    </option>
                    <option value="All Genders">All Genders</option>
                  </select>
                  {gender && (
                    <button
                      className="country-clear"
                      onClick={() => setGender("")}
                      type="button"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="field-label">AGE GROUP</label>
                <div className="country-select-wrap">
                  <select
                    className="country-select"
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value)}
                  >
                    <option value="">Select age group…</option>
                    <option value="Teens (13–19)">Teens (13–19)</option>
                    <option value="Young Adults (20–29)">
                      Young Adults (20–29)
                    </option>
                    <option value="Millennials (30–39)">
                      Millennials (30–39)
                    </option>
                    <option value="Middle-Aged (40–54)">
                      Middle-Aged (40–54)
                    </option>
                    <option value="Older Adults (55–69)">
                      Older Adults (55–69)
                    </option>
                    <option value="Seniors (70+)">Seniors (70+)</option>
                  </select>
                  {ageGroup && (
                    <button
                      className="country-clear"
                      onClick={() => setAgeGroup("")}
                      type="button"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Country */}
            <div className="field">
              <label className="field-label">COUNTRY / MARKET</label>
              <div className="country-select-wrap">
                <select
                  className="country-select"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                >
                  <option value="">Select a country…</option>
                  {ALL_COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {country && (
                  <button
                    className="country-clear"
                    onClick={() => setCountry("")}
                    type="button"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Consumer Role: smart chip selector */}
            {(gender || ageGroup) && (
              <div className="role-field">
                <div className="role-header">
                  <span className="field-label" style={{ marginBottom: 0 }}>
                    CONSUMER ROLE
                  </span>
                  <span className="optional-badge">OPTIONAL</span>
                </div>
                <p className="role-subtext">
                  What life stage or role are they in right now?
                </p>
                <div className="role-chips">
                  {getRoleChips(gender, ageGroup).map((r) => (
                    <button
                      key={r}
                      className={`role-chip ${consumerRole === r ? "selected" : ""}`}
                      type="button"
                      onClick={() =>
                        setConsumerRole((prev) => (prev === r ? "" : r))
                      }
                    >
                      {r}
                    </button>
                  ))}
                </div>
                {consumerRole && (
                  <div className="role-selected-pill">
                    <span>✓ {consumerRole}</span>
                    <button
                      className="role-clear"
                      onClick={() => setConsumerRole("")}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Psychological Tension */}
            <div className="field tension-field">
              <div className="tension-field-header">
                <div className="tension-field-left">
                  <label className="field-label" style={{ marginBottom: 0 }}>
                    PSYCHOLOGICAL TENSION
                  </label>
                  <span className="optional-badge">OPTIONAL</span>
                </div>
                <div className="tension-boost-pill">
                  <span className="boost-icon">✦</span>
                  Significantly improves insight quality
                </div>
              </div>
              <input
                className="field-input"
                placeholder="e.g. who wants to feel successful but fears being seen as showing off…"
                value={tension}
                onChange={(e) => setTension(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && generate()}
              />
              <div className="tension-chips-area">
                {(() => {
                  const { label, chips } = detectTensions(
                    category,
                    gender === "Women"
                      ? "woman"
                      : gender === "Men"
                        ? "man"
                        : "",
                  );
                  return (
                    <>
                      <div className="chips-meta">
                        <span className="chips-label">Suggested tensions</span>
                        <span className="chips-archetype">{label}</span>
                        {!category.trim() && (
                          <span className="chips-tip">
                            💡 Fill category first for targeted suggestions
                          </span>
                        )}
                      </div>
                      <div className="tension-chips">
                        {chips.map((t) => (
                          <button
                            key={t}
                            className={`tension-chip ${tension === t ? "selected" : ""}`}
                            type="button"
                            onClick={() =>
                              setTension((prev) => (prev === t ? "" : t))
                            }
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Target preview pill */}
            {(gender || ageGroup || country) && (
              <div className="target-preview-bar">
                <span className="tpb-label">Targeting →</span>
                <span className="tpb-value">
                  {[gender, ageGroup, country, consumerRole]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </div>
            )}

            {error && <p className="field-error">{error}</p>}
            <button
              className="cta-btn"
              onClick={generate}
              disabled={loading || !canGenerate}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Uncovering the insight…
                </>
              ) : (
                "Uncover the Insight →"
              )}
            </button>
          </div>

          <div className="proof-heading">What the Insight Reveals</div>
          <div className="hero-proof">
            <div className="proof-row">
              {[
                ["1", "Core Insight"],
                ["2", "Cultural Context"],
                ["3", "Obs vs Insight"],
              ].map(([n, l]) => (
                <div className="proof-item" key={l}>
                  <div className="proof-num">{n}</div>
                  <div className="proof-label">{l}</div>
                </div>
              ))}
            </div>
            <div className="proof-row">
              {[
                ["4", "Brand Examples"],
                ["5", "Buying Journey"],
                ["6", "Messaging Tactics"],
              ].map(([n, l]) => (
                <div className="proof-item" key={l}>
                  <div className="proof-num">{n}</div>
                  <div className="proof-label">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {!loading && page === "result" && result && (
        <main className="result">
          <div className="result-top">
            <div className="result-crumb">
              {category} · {targetString}
              {consumerRole ? ` · ${consumerRole}` : ""}
            </div>
            <h2 className="result-h2">{result.headline}</h2>
            <div className="result-actions">
              <button className="ghost-btn" onClick={reset}>
                ← New Investigation
              </button>
              <button
                className="share-btn-pill"
                onClick={() => setShareModal(true)}
              >
                ↑ Share Findings
              </button>
            </div>
          </div>

          <div className="pq-bar">
            <span className="pq-quote-mark">"</span>
            <p className="pq-text">{result.pullQuote}</p>
            <button className="pq-share" onClick={() => setShareModal(true)}>
              ↑
            </button>
          </div>

          <div className="two-col">
            <div className="panel panel-light">
              <div className="eyebrow">CORE INSIGHT</div>
              <p className="panel-body">{result.coreInsight}</p>
              <div className="tension-block">
                <div className="tension-tag">THE TENSION</div>
                <p className="tension-body">"{result.tension}"</p>
              </div>
            </div>
            <div className="panel panel-dark">
              <div className="eyebrow light">BRAND VISION</div>
              <div className="vision-phrase">"{result.brandVision}"</div>
              <div className="attr-group">
                <div className="attr-label">UNIQUE ATTRIBUTE</div>
                <div className="attr-val">{result.uniqueAttribute}</div>
              </div>
              <div className="secret-block">
                <div className="secret-tag">THE SECRET AUDIENCE</div>
                <p className="secret-body">{result.secretAudience}</p>
              </div>
            </div>
          </div>

          {/* Cultural Context: only when country is selected */}
          {country && result.culturalContext && (
            <section className="section cultural-section">
              <div className="cultural-header">
                <div className="cultural-flag-wrap">
                  <span className="cultural-flag">
                    {countryToFlag(country)}
                  </span>
                </div>
                <div>
                  <h3 className="sec-title" style={{ marginBottom: 2 }}>
                    Cultural Context
                  </h3>
                  <p className="sec-sub">
                    {country}: what makes this insight specific to this market
                  </p>
                </div>
              </div>
              <div className="cultural-grid">
                <div className="cultural-card cc-tension">
                  <div className="cc-eyebrow">CULTURAL TENSION</div>
                  <p className="cc-body">{result.culturalContext.tension}</p>
                </div>
                <div className="cultural-card cc-why">
                  <div className="cc-eyebrow">WHY HERE, WHY NOW</div>
                  <p className="cc-body">{result.culturalContext.whyNow}</p>
                </div>
                <div className="cultural-card cc-miss">
                  <div className="cc-eyebrow">WHAT OUTSIDERS MISS</div>
                  <p className="cc-body">
                    {result.culturalContext.whatOutsidersMiss}
                  </p>
                </div>
              </div>
            </section>
          )}

          <section className="section">
            <div className="sec-header">
              <h3 className="sec-title">Observation vs. Insight</h3>
              <p className="sec-sub">
                The difference between data and understanding
              </p>
            </div>
            <div className="ovi-row">
              <div className="ovi-card ovi-bad">
                <div className="ovi-tag">❌ OBSERVATION</div>
                <p className="ovi-text">
                  {result.observationVsInsight.observation}
                </p>
                <div className="ovi-foot bad">
                  Cold · Statistical · Actionless
                </div>
              </div>
              <div className="ovi-arrow">→</div>
              <div className="ovi-card ovi-good">
                <div className="ovi-tag good">✓ INSIGHT</div>
                <p className="ovi-text">
                  {result.observationVsInsight.insight}
                </p>
                <div className="ovi-foot good">
                  Alive · Emotional · Actionable
                </div>
              </div>
            </div>
          </section>

          {result.brandExamples?.length > 0 && (
            <section className="section section-alt">
              <div className="sec-header">
                <h3 className="sec-title">Brands That Got It Right</h3>
                <p className="sec-sub">
                  Real companies that tapped the same tension and won
                </p>
              </div>
              <div className="brand-ex-grid">
                {result.brandExamples.map((b, i) => (
                  <div className="brand-ex-card" key={i}>
                    <div className="bec-top">
                      <img
                        className="bec-logo"
                        src={`https://logo.clearbit.com/${b.brand.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`}
                        alt={b.brand}
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "flex";
                        }}
                      />
                      <div
                        className="bec-logo-fallback"
                        style={{ display: "none" }}
                      >
                        {b.brand.charAt(0)}
                      </div>
                      <div className="bec-brand">{b.brand}</div>
                    </div>
                    <div className="bec-positioning">"{b.positioning}"</div>
                    <div className="bec-divider" />
                    <p className="bec-how">{b.how}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="section">
            <div className="sec-header">
              <h3 className="sec-title">The Consumer Buying Journey</h3>
              <p className="sec-sub">Click each stage to explore</p>
            </div>
            <div className="stages-row">
              {STAGE_NAMES.map((name, i) => {
                const keys = [
                  "trigger",
                  "consider",
                  "search",
                  "choose",
                  "buy",
                  "experience",
                ];
                const open = activeStage === i;
                return (
                  <div
                    key={i}
                    className={`stage-card ${open ? "open" : ""}`}
                    onClick={() => setActiveStage(open ? null : i)}
                  >
                    <div className="stage-icon">{STAGE_ICONS[i]}</div>
                    <div className="stage-num">0{i + 1}</div>
                    <div className="stage-name">{name}</div>
                    <div className="stage-sub">{STAGE_SUB[i]}</div>
                    {open && (
                      <div className="stage-body">
                        {result.buyingStages[keys[i]]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="section">
            <div className="sec-header">
              <h3 className="sec-title">Messaging Tactics</h3>
              <p className="sec-sub">
                How to resolve the tension in your communications
              </p>
            </div>
            <div className="tactics-grid">
              {result.messagingTactics.map((t, i) => (
                <div
                  key={i}
                  className={`tactic-card ${flipped[i] ? "open" : ""}`}
                  onClick={() => setFlipped((p) => ({ ...p, [i]: !p[i] }))}
                >
                  <div className="tactic-num">0{i + 1}</div>
                  <div className="tactic-title">{t.title}</div>
                  {flipped[i] ? (
                    <p className="tactic-body">{t.body}</p>
                  ) : (
                    <div className="tactic-hint">Tap to expand ↓</div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <div className="result-footer-row">
            <div className="result-share-cta">
              <p className="rsc-text">Found this valuable? Share it.</p>
              <button
                className="share-btn-pill"
                onClick={() => setShareModal(true)}
              >
                ↑ Share Findings
              </button>
              <button className="ghost-btn" onClick={reset}>
                Run Another →
              </button>
            </div>
          </div>
        </main>
      )}

      {!loading && page === "brands" && (
        <main className="content-page">
          <div className="cp-head">
            <div className="cp-badge">BRAND GALLERY</div>
            <h2 className="cp-title">
              Indian Brands,
              <br />
              <em>Decoded</em>
            </h2>
            <p className="cp-sub">
              The real emotional truths behind India's most iconic brands
            </p>
          </div>
          <div className="brands-grid">
            {INDIAN_BRANDS.map((b, i) => (
              <div
                className="brand-card"
                key={i}
                style={{ "--accent": b.accent }}
              >
                <div className="bc-top">
                  <span className="bc-emoji">{b.emoji}</span>
                  <div>
                    <div className="bc-name">{b.brand}</div>
                    <div className="bc-cat">
                      {b.category} · {b.target}
                    </div>
                  </div>
                </div>
                <p className="bc-insight">{b.insight}</p>
                <div className="bc-vision">"{b.vision}"</div>
              </div>
            ))}
          </div>
          <div className="cp-cta">
            <p
              style={{ fontSize: 15, color: "var(--muted)", marginBottom: 14 }}
            >
              Want to decode your own brand?
            </p>
            <button
              className="cta-btn"
              style={{
                display: "inline-flex",
                width: "auto",
                padding: "13px 32px",
              }}
              onClick={() => setPage("hero")}
            >
              Start Your Investigation →
            </button>
          </div>
        </main>
      )}

      <footer className="footer">
        <p className="footer-text">Made with ❤️ in Bharat 🇮🇳</p>
      </footer>
    </div>
  );
}

const css = `
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  :root{--ink:#18120a;--cream:#faf8f4;--paper:#f3efe6;--orange:#c94a1a;--muted:#7a6a55;--border:rgba(24,18,10,0.11);--serif:'Playfair Display',Georgia,serif;--sans:'Inter',system-ui,sans-serif;}
  .app{background:var(--cream);color:var(--ink);font-family:var(--sans);min-height:100vh;line-height:1.6;}
  .nav{position:sticky;top:0;z-index:100;background:rgba(250,248,244,.96);backdrop-filter:blur(12px);border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;padding:0 24px;height:52px;}
  .nav-brand{display:flex;align-items:center;gap:9px;cursor:pointer;flex-shrink:0;}
  .nav-name{font-family:var(--serif);font-size:16px;font-weight:700;}
  .nav-links{display:flex;gap:4px;align-items:center;}
  .nav-link{background:none;border:none;padding:6px 11px;font-size:13px;color:var(--muted);cursor:pointer;font-family:var(--sans);border-radius:6px;transition:color .15s,background .15s;}
  .nav-link:hover,.nav-link.active{background:var(--paper);color:var(--ink);}
  .nav-cta{background:var(--ink);color:var(--cream);border:none;padding:6px 14px;font-size:13px;cursor:pointer;font-family:var(--sans);font-weight:500;border-radius:6px;margin-left:4px;transition:background .15s;}
  .nav-cta:hover{background:var(--orange);}
  .hero{max-width:600px;margin:0 auto;padding:56px 20px 72px;text-align:center;}
  .hero-badge{display:inline-block;font-size:10px;letter-spacing:3px;color:var(--orange);border:1px solid rgba(201,74,26,.28);padding:5px 12px;margin-bottom:24px;border-radius:20px;}
  .hero-h1{font-family:var(--serif);font-size:clamp(36px,8vw,64px);font-weight:900;line-height:1.1;color:var(--ink);margin-bottom:16px;}
  .hero-h1 em{color:var(--orange);font-style:italic;}
  .hero-sub{font-size:clamp(14px,3.5vw,16px);color:var(--muted);line-height:1.75;max-width:460px;margin:0 auto 36px;}
  .how-to-box{background:#fff;border:1px solid var(--border);border-radius:14px;padding:20px;text-align:left;margin-bottom:16px;box-shadow:0 2px 16px rgba(24,18,10,.04);}
  .htb-head{display:flex;align-items:center;gap:8px;margin-bottom:8px;}
  .htb-icon{font-size:16px;}
  .htb-title{font-size:13px;font-weight:700;color:var(--ink);}
  .htb-intro{font-size:12.5px;color:var(--muted);margin-bottom:16px;line-height:1.6;}
  .htb-cols{display:flex;gap:0;align-items:stretch;}
  .htb-col{flex:1;min-width:0;}
  .htb-divider{width:1px;background:var(--border);margin:0 16px;flex-shrink:0;}
  .htb-col-label{font-size:9px;letter-spacing:2px;color:var(--orange);font-weight:700;margin-bottom:10px;}
  .htb-example{display:flex;align-items:flex-start;gap:7px;margin-bottom:7px;padding:8px 10px;border-radius:7px;}
  .htb-example.good{background:#f6faf2;border:1px solid rgba(72,160,44,.2);}
  .htb-example.bad{background:#fdf6f4;border:1px solid rgba(201,74,26,.15);}
  .htb-badge{font-size:9px;font-weight:700;letter-spacing:.5px;white-space:nowrap;padding:2px 6px;border-radius:4px;margin-top:1px;flex-shrink:0;}
  .htb-badge.good{background:rgba(72,160,44,.12);color:#2d7a14;}
  .htb-badge.bad{background:rgba(201,74,26,.1);color:var(--orange);}
  .htb-ex-text{font-size:12px;color:#3a2c14;line-height:1.5;font-style:italic;}
  .htb-tip{font-size:11.5px;color:var(--muted);line-height:1.6;margin-top:10px;}
  .htb-tip em{color:var(--ink);font-style:italic;}
  @media(max-width:520px){.htb-cols{flex-direction:column;gap:16px;}.htb-divider{width:100%;height:1px;margin:0;}}
  .form-card{background:#fff;border:1px solid var(--border);border-radius:14px;padding:22px 20px;text-align:left;margin-bottom:20px;box-shadow:0 2px 20px rgba(24,18,10,.055);}
  .field{margin-bottom:18px;}
  .field:last-of-type{margin-bottom:22px;}
  .field-label{display:block;font-size:10px;letter-spacing:1.5px;color:var(--muted);margin-bottom:8px;font-weight:600;}
  .field-input{width:100%;padding:11px 14px;border:1px solid var(--border);border-radius:8px;font-size:14px;font-family:var(--sans);color:var(--ink);background:var(--cream);outline:none;transition:border-color .2s,box-shadow .2s;}
  .field-input:focus{border-color:var(--orange);box-shadow:0 0 0 3px rgba(201,74,26,.08);}
  .field-input::placeholder{color:rgba(24,18,10,.3);}
  .field-error{color:var(--orange);font-size:13px;margin-bottom:12px;}
  .cultural-section{margin-bottom:28px;}
  .cultural-header{display:flex;align-items:center;gap:14px;margin-bottom:18px;}
  .cultural-flag-wrap{width:44px;height:44px;border-radius:10px;background:var(--paper);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
  .cultural-flag{font-size:24px;line-height:1;}
  .cultural-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;}
  @media(max-width:700px){.cultural-grid{grid-template-columns:1fr;}}
  .cultural-card{border-radius:10px;padding:18px 16px;}
  .cc-tension{background:var(--ink);color:var(--cream);}
  .cc-why{background:var(--paper);border:1px solid var(--border);}
  .cc-miss{background:#fff;border:1px solid rgba(201,74,26,.25);}
  .cc-eyebrow{font-size:9px;letter-spacing:2px;font-weight:700;margin-bottom:10px;}
  .cc-tension .cc-eyebrow{color:rgba(201,74,26,.8);}
  .cc-why .cc-eyebrow{color:var(--orange);}
  .cc-miss .cc-eyebrow{color:var(--orange);}
  .cc-body{font-size:13.5px;line-height:1.75;}
  .cc-tension .cc-body{color:#f0ece4;}
  .cc-why .cc-body{color:#3a2c14;}
  .cc-miss .cc-body{color:#3a2c14;font-style:italic;}
  .role-field{background:rgba(24,18,10,.02);border:1px solid var(--border);border-radius:10px;padding:14px 16px;margin-bottom:18px;}
  .role-header{display:flex;align-items:center;gap:8px;margin-bottom:4px;}
  .role-subtext{font-size:11.5px;color:var(--muted);margin-bottom:12px;line-height:1.5;}
  .role-chips{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:8px;}
  .role-chip{background:#fff;border:1px solid var(--border);border-radius:20px;padding:7px 14px;font-size:12.5px;color:var(--ink);cursor:pointer;font-family:var(--sans);transition:background .15s,border-color .15s,color .15s,transform .1s;white-space:nowrap;}
  .role-chip:hover{background:var(--paper);border-color:rgba(24,18,10,.22);transform:translateY(-1px);}
  .role-chip.selected{background:var(--ink);border-color:var(--ink);color:var(--cream);}
  .role-selected-pill{display:inline-flex;align-items:center;gap:8px;background:rgba(24,18,10,.06);border:1px solid rgba(24,18,10,.12);padding:5px 10px 5px 12px;border-radius:20px;font-size:12px;color:var(--ink);font-weight:500;margin-top:4px;}
  .role-clear{background:none;border:none;cursor:pointer;color:var(--muted);font-size:11px;width:18px;height:18px;display:flex;align-items:center;justify-content:center;border-radius:50%;transition:background .15s;}
  .role-clear:hover{background:rgba(24,18,10,.08);}
  .target-preview-bar{display:flex;align-items:center;gap:8px;background:var(--paper);border:1px solid var(--border);border-radius:8px;padding:9px 14px;margin-bottom:16px;flex-wrap:wrap;}
  .tpb-label{font-size:10px;letter-spacing:1.5px;color:var(--muted);font-weight:600;white-space:nowrap;}
  .tpb-value{font-size:13px;color:var(--ink);font-weight:500;}
  .two-field-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:18px;}
  @media(max-width:520px){.two-field-row{grid-template-columns:1fr;}}
  .country-select-wrap{position:relative;display:flex;align-items:center;}
  .country-select{width:100%;padding:11px 40px 11px 14px;border:1px solid var(--border);border-radius:8px;font-size:14px;font-family:var(--sans);color:var(--ink);background:var(--cream);outline:none;cursor:pointer;appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='7' viewBox='0 0 11 7'%3E%3Cpath d='M1 1l4.5 4.5L10 1' stroke='%237a6a55' stroke-width='1.4' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 13px center;transition:border-color .2s,box-shadow .2s;}
  .country-select:focus{border-color:var(--orange);box-shadow:0 0 0 3px rgba(201,74,26,.08);}
  .country-select option{color:var(--ink);}
  .country-clear{position:absolute;right:36px;background:none;border:none;cursor:pointer;color:var(--muted);font-size:13px;width:20px;height:20px;display:flex;align-items:center;justify-content:center;border-radius:50%;transition:background .15s,color .15s;}
  .country-clear:hover{background:var(--paper);color:var(--ink);}
  .tension-field{background:rgba(201,74,26,.03);border:1px solid rgba(201,74,26,.15);border-radius:10px;padding:16px;margin-bottom:18px;}
  .tension-field-header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap;}
  .tension-field-left{display:flex;align-items:center;gap:8px;}
  .optional-badge{font-size:9px;letter-spacing:1.5px;font-weight:700;color:var(--muted);background:var(--paper);border:1px solid var(--border);padding:2px 7px;border-radius:20px;}
  .tension-boost-pill{display:flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:var(--orange);background:rgba(201,74,26,.08);border:1px solid rgba(201,74,26,.2);padding:4px 10px;border-radius:20px;white-space:nowrap;}
  .boost-icon{font-size:10px;}
  .tension-chips-area{margin-top:12px;}
  .chips-meta{display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;}
  .chips-label{font-size:10px;letter-spacing:1px;color:var(--muted);font-weight:600;}
  .chips-archetype{font-size:9px;color:var(--muted);background:var(--paper);border:1px solid var(--border);padding:2px 8px;border-radius:10px;font-weight:500;}
  .chips-tip{font-size:10px;color:rgba(201,74,26,.7);font-style:italic;}
  .tension-chips{display:flex;flex-wrap:wrap;gap:6px;}
  .tension-chip{background:#fff;border:1px solid var(--border);border-radius:20px;padding:6px 12px;font-size:12px;color:var(--muted);cursor:pointer;font-family:var(--sans);font-style:italic;transition:background .15s,border-color .15s,color .15s,transform .1s;text-align:left;line-height:1.4;}
  .tension-chip:hover{background:rgba(201,74,26,.06);border-color:rgba(201,74,26,.3);color:var(--orange);transform:translateY(-1px);}
  .tension-chip.selected{background:rgba(201,74,26,.1);border-color:var(--orange);color:var(--orange);font-weight:500;}
  .cta-btn{width:100%;background:var(--ink);color:var(--cream);border:none;padding:14px 24px;font-size:15px;font-weight:600;cursor:pointer;font-family:var(--sans);border-radius:8px;display:flex;align-items:center;justify-content:center;gap:8px;transition:background .15s;}
  .cta-btn:hover:not(:disabled){background:var(--orange);}
  .cta-btn:disabled{opacity:.45;cursor:not-allowed;}
  .spinner{width:13px;height:13px;border:2px solid rgba(250,248,244,.3);border-top-color:var(--cream);border-radius:50%;animation:spin .7s linear infinite;}
  @keyframes spin{to{transform:rotate(360deg);}}
  .proof-heading{font-family:var(--serif);font-size:clamp(13px,2.5vw,16px);font-weight:700;color:var(--muted);text-align:center;letter-spacing:1px;text-transform:uppercase;margin-bottom:16px;}
  .hero-proof{display:flex;flex-direction:column;align-items:center;gap:0;width:100%;}
  .proof-row{display:flex;align-items:center;justify-content:center;width:100%;}
  .proof-row+.proof-row{border-top:1px solid var(--border);}
  .proof-item{text-align:center;padding:10px 18px;flex:1;}
  .proof-num{font-family:var(--serif);font-size:clamp(18px,4vw,26px);font-weight:700;color:var(--ink);line-height:1;}
  .proof-label{font-size:10px;color:var(--muted);margin-top:3px;white-space:nowrap;}
  .proof-row .proof-item+.proof-item{border-left:1px solid var(--border);}
  .result{max-width:880px;margin:0 auto;padding:40px 20px 72px;}
  .result-top{margin-bottom:24px;padding-bottom:20px;border-bottom:1px solid var(--border);}
  .result-crumb{font-size:11px;letter-spacing:2px;color:var(--orange);text-transform:uppercase;margin-bottom:10px;word-break:break-word;}
  .result-h2{font-family:var(--serif);font-size:clamp(22px,5vw,42px);font-weight:900;line-height:1.15;margin-bottom:16px;}
  .result-actions{display:flex;gap:8px;flex-wrap:wrap;}
  .ghost-btn{background:none;border:1px solid var(--border);padding:9px 16px;font-size:13px;color:var(--muted);cursor:pointer;font-family:var(--sans);border-radius:7px;transition:border-color .15s,color .15s;}
  .ghost-btn:hover{border-color:var(--ink);color:var(--ink);}
  .share-btn-pill{background:var(--orange);color:#fff;border:none;padding:9px 18px;font-size:13px;font-weight:600;cursor:pointer;font-family:var(--sans);border-radius:7px;transition:background .15s;}
  .share-btn-pill:hover{background:#b03d10;}
  .pq-bar{background:var(--ink);color:var(--cream);padding:18px 20px;border-radius:10px;margin-bottom:20px;display:flex;align-items:flex-start;gap:10px;}
  .pq-quote-mark{font-family:var(--serif);font-size:clamp(28px,6vw,36px);color:var(--orange);line-height:1;flex-shrink:0;margin-top:-4px;}
  .pq-text{font-family:var(--serif);font-size:clamp(14px,3.5vw,18px);font-style:italic;line-height:1.55;flex:1;color:#f0ece4;}
  .pq-share{background:rgba(255,255,255,.1);border:none;color:var(--cream);width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:6px;flex-shrink:0;font-size:14px;transition:background .15s;}
  .pq-share:hover{background:rgba(255,255,255,.2);}
  .two-col{display:grid;grid-template-columns:1fr 1fr;border-radius:12px;overflow:hidden;border:1px solid var(--border);margin-bottom:24px;}
  @media(max-width:600px){.two-col{grid-template-columns:1fr;}}
  .panel{padding:22px 20px;}
  .panel-light{background:#fff;}
  .panel-dark{background:var(--ink);}
  .eyebrow{font-size:10px;letter-spacing:2px;color:var(--orange);margin-bottom:12px;font-weight:600;}
  .eyebrow.light{color:rgba(201,74,26,.8);}
  .panel-body{font-size:15px;line-height:1.75;color:#3a2c14;margin-bottom:20px;}
  .tension-block{background:var(--paper);border-left:3px solid var(--orange);padding:12px 14px;border-radius:0 6px 6px 0;}
  .tension-tag{font-size:9px;letter-spacing:2px;color:var(--orange);margin-bottom:5px;font-weight:600;}
  .tension-body{font-size:14px;font-style:italic;color:var(--ink);line-height:1.6;}
  .vision-phrase{font-family:var(--serif);font-size:clamp(18px,4vw,28px);font-weight:700;font-style:italic;color:var(--orange);line-height:1.2;margin-bottom:16px;}
  .attr-group{margin-bottom:18px;}
  .attr-label{font-size:9px;letter-spacing:2px;color:rgba(240,236,228,.45);margin-bottom:3px;display:block;}
  .attr-val{font-size:15px;color:#f0ece4;font-weight:500;}
  .secret-block{border:1px solid rgba(240,236,228,.1);padding:12px;border-radius:8px;background:rgba(255,255,255,.04);}
  .secret-tag{font-size:9px;letter-spacing:2px;color:rgba(184,134,11,.85);margin-bottom:5px;font-weight:600;}
  .secret-body{font-size:13px;line-height:1.65;color:rgba(240,236,228,.7);font-style:italic;}
  .section{margin-bottom:28px;}
  .section-alt{background:var(--paper);padding:22px 20px;border-radius:12px;}
  .sec-header{margin-bottom:18px;}
  .sec-title{font-family:var(--serif);font-size:clamp(18px,4vw,22px);font-weight:700;color:var(--ink);margin-bottom:3px;}
  .sec-sub{font-size:13px;color:var(--muted);}
  .ovi-row{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;}
  @media(max-width:520px){.ovi-row{grid-template-columns:1fr;gap:8px;}.ovi-arrow{transform:rotate(90deg);text-align:center;}}
  .ovi-card{padding:16px;border-radius:8px;}
  .ovi-bad{background:#fff;border:1px solid var(--border);}
  .ovi-good{background:#fff;border:1px solid rgba(201,74,26,.28);}
  .ovi-tag{font-size:10px;letter-spacing:1.5px;color:var(--muted);margin-bottom:10px;font-weight:600;}
  .ovi-tag.good{color:var(--orange);}
  .ovi-text{font-size:14px;font-style:italic;color:#3a2c14;line-height:1.65;margin-bottom:10px;}
  .ovi-foot{font-size:11px;letter-spacing:.5px;color:rgba(24,18,10,.35);}
  .ovi-foot.good{color:rgba(201,74,26,.6);}
  .ovi-arrow{font-size:20px;color:var(--orange);opacity:.4;text-align:center;}
  .brand-ex-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;}
  @media(max-width:640px){.brand-ex-grid{grid-template-columns:1fr 1fr;}}
  @media(max-width:400px){.brand-ex-grid{grid-template-columns:1fr;}}
  .brand-ex-card{background:#fff;border:1px solid var(--border);border-radius:10px;padding:18px;transition:box-shadow .15s,transform .15s;}
  .brand-ex-card:hover{box-shadow:0 4px 16px rgba(24,18,10,.07);transform:translateY(-2px);}
  .bec-top{display:flex;align-items:center;gap:10px;margin-bottom:12px;}
  .bec-logo{width:32px;height:32px;border-radius:7px;object-fit:contain;border:1px solid var(--border);background:#fff;flex-shrink:0;}
  .bec-logo-fallback{width:32px;height:32px;border-radius:7px;background:var(--ink);color:var(--cream);font-size:14px;font-weight:700;font-family:var(--serif);align-items:center;justify-content:center;flex-shrink:0;}
  .bec-brand{font-family:var(--serif);font-size:clamp(15px,3vw,18px);font-weight:700;color:var(--ink);}
  .bec-positioning{font-size:12.5px;font-style:italic;color:var(--orange);margin-bottom:12px;line-height:1.55;font-weight:500;}
  .bec-divider{height:1px;background:var(--border);margin-bottom:12px;}
  .bec-how{font-size:13px;line-height:1.7;color:#3a2c14;}
  .stages-row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}
  @media(min-width:600px){.stages-row{grid-template-columns:repeat(6,1fr);}}
  .stage-card{background:#fff;border:1px solid var(--border);border-radius:9px;padding:14px 10px;cursor:pointer;transition:border-color .15s,box-shadow .15s;text-align:center;}
  .stage-card:hover,.stage-card.open{border-color:var(--orange);box-shadow:0 2px 10px rgba(201,74,26,.1);}
  .stage-icon{font-size:20px;margin-bottom:5px;}
  .stage-num{font-size:9px;letter-spacing:1.5px;color:var(--orange);margin-bottom:3px;font-weight:600;}
  .stage-name{font-size:12px;font-weight:600;color:var(--ink);margin-bottom:2px;}
  .stage-sub{font-size:10px;color:var(--muted);line-height:1.3;}
  .stage-body{font-size:12px;color:#3a2c14;line-height:1.6;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);text-align:left;}
  .tactics-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
  @media(max-width:480px){.tactics-grid{grid-template-columns:1fr;}}
  .tactic-card{background:#fff;border:1px solid var(--border);border-radius:9px;padding:16px;cursor:pointer;transition:border-color .15s;}
  .tactic-card:hover{border-color:rgba(24,18,10,.22);}
  .tactic-card.open{border-color:var(--orange);}
  .tactic-num{font-size:11px;color:var(--orange);font-weight:700;margin-bottom:5px;letter-spacing:1px;}
  .tactic-title{font-size:15px;font-weight:600;color:var(--ink);margin-bottom:5px;font-family:var(--serif);}
  .tactic-body{font-size:13px;color:#3a2c14;line-height:1.65;margin-top:8px;border-top:1px solid var(--border);padding-top:8px;}
  .tactic-hint{font-size:11px;color:var(--muted);}
  .result-footer-row{display:flex;flex-direction:column;gap:14px;margin-top:8px;}
  .result-share-cta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}
  .rsc-text{font-size:14px;color:var(--muted);margin-right:4px;}
  .content-page{max-width:880px;margin:0 auto;padding:48px 20px 72px;}
  .cp-head{text-align:center;margin-bottom:40px;padding-bottom:36px;border-bottom:1px solid var(--border);}
  .cp-badge{font-size:10px;letter-spacing:3px;color:var(--orange);margin-bottom:14px;}
  .cp-title{font-family:var(--serif);font-size:clamp(30px,7vw,58px);font-weight:900;line-height:1.1;margin-bottom:12px;}
  .cp-title em{color:var(--orange);}
  .cp-sub{font-size:15px;color:var(--muted);}
  .cp-cta{text-align:center;margin-top:40px;}
  .brands-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:40px;}
  @media(max-width:680px){.brands-grid{grid-template-columns:1fr 1fr;}}
  @media(max-width:400px){.brands-grid{grid-template-columns:1fr;}}
  .brand-card{background:#fff;border:1px solid var(--border);border-radius:10px;padding:18px;border-top:3px solid var(--accent,var(--orange));transition:box-shadow .15s,transform .15s;}
  .brand-card:hover{box-shadow:0 4px 18px rgba(24,18,10,.07);transform:translateY(-2px);}
  .bc-top{display:flex;align-items:center;gap:12px;margin-bottom:12px;}
  .bc-emoji{font-size:24px;}
  .bc-name{font-family:var(--serif);font-size:15px;font-weight:700;color:var(--ink);}
  .bc-cat{font-size:11px;color:var(--muted);}
  .bc-insight{font-size:13px;line-height:1.65;color:#3a2c14;font-style:italic;margin-bottom:12px;border-bottom:1px solid var(--border);padding-bottom:12px;}
  .bc-vision{font-family:var(--serif);font-size:14px;font-weight:700;font-style:italic;color:var(--accent,var(--orange));}
  .overlay{position:fixed;inset:0;z-index:200;background:rgba(24,18,10,.48);display:flex;align-items:flex-end;justify-content:center;padding:0;backdrop-filter:blur(4px);}
  @media(min-width:520px){.overlay{align-items:center;padding:20px;}}
  .modal{background:#fff;width:100%;max-width:420px;padding:24px;box-shadow:0 -8px 32px rgba(24,18,10,.18);border-radius:16px 16px 0 0;}
  @media(min-width:520px){.modal{border-radius:14px;box-shadow:0 16px 48px rgba(24,18,10,.18);}}
  .modal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;}
  .modal-title{font-family:var(--serif);font-size:17px;font-weight:700;}
  .modal-x{background:none;border:none;font-size:15px;cursor:pointer;color:var(--muted);width:30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:50%;transition:background .15s;}
  .modal-x:hover{background:var(--paper);}
  .modal-quote{font-size:13px;font-style:italic;color:var(--muted);line-height:1.6;background:var(--paper);padding:12px 14px;border-radius:7px;margin-bottom:18px;border-left:3px solid var(--orange);}
  .share-list{display:flex;flex-direction:column;gap:8px;}
  .share-item{display:flex;align-items:center;gap:11px;padding:13px 14px;border-radius:8px;font-size:14px;font-weight:500;cursor:pointer;font-family:var(--sans);border:1px solid var(--border);background:#fff;color:var(--ink);transition:background .15s,border-color .15s;}
  .share-item:hover{background:var(--paper);border-color:rgba(24,18,10,.2);}
  .share-item span{font-size:15px;width:20px;text-align:center;}
  .li-icon{font-size:12px;font-weight:800;font-style:italic;font-family:serif;}
  .toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:var(--ink);color:var(--cream);padding:10px 20px;border-radius:8px;font-size:13px;font-weight:500;z-index:300;animation:fadeUp .2s ease;box-shadow:0 4px 14px rgba(24,18,10,.18);white-space:nowrap;}
  @keyframes fadeUp{from{opacity:0;transform:translateX(-50%) translateY(8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
  .footer{border-top:1px solid var(--border);padding:24px 20px;text-align:center;}
  .footer-text{font-size:12px;color:var(--muted);}
  @media(max-width:768px){
    .nav{padding:0 16px;}
    .result{padding:28px 16px 60px;}
    .hero{padding:40px 16px 60px;}
    .hero-h1{font-size:clamp(28px,8vw,48px);}
    .form-card{padding:20px 16px;}
    .two-col{grid-template-columns:1fr;}
    .cultural-grid{grid-template-columns:1fr;}
    .brand-ex-grid{grid-template-columns:1fr 1fr;}
    .tactics-grid{grid-template-columns:1fr 1fr;}
    .stages-row{grid-template-columns:repeat(3,1fr);}
    .ovi-row{grid-template-columns:1fr;gap:8px;}
    .ovi-arrow{transform:rotate(90deg);text-align:center;}
    .proof-item{padding:8px 10px;}
    .proof-label{font-size:9px;}
    .section-alt{padding:18px 16px;border-radius:10px;}
    .panel{padding:18px 16px;}
    .pq-bar{padding:14px 16px;flex-wrap:wrap;}
    .result-actions,.result-share-cta{flex-direction:column;align-items:stretch;gap:8px;}
    .ghost-btn,.share-btn-pill{width:100%;justify-content:center;text-align:center;}
      }
  @media(max-width:480px){
    .hero{padding:32px 14px 48px;}
    .result{padding:20px 14px 48px;}
    .form-card{padding:16px 14px;}
    .two-field-row{grid-template-columns:1fr;}
    .brand-ex-grid{grid-template-columns:1fr;}
    .tactics-grid{grid-template-columns:1fr;}
    .stages-row{grid-template-columns:repeat(2,1fr);}
    .cultural-header{flex-direction:column;align-items:flex-start;gap:8px;}
    .role-chips{gap:5px;}
    .role-chip{font-size:11.5px;padding:6px 11px;}
    .tension-chips{gap:5px;}
    .tension-boost-pill{font-size:10px;}
    .footer{padding:16px 14px;}
    .nav-name{font-size:14px;}
  }

  /* ── loading screen ── */
  .loading-screen{min-height:calc(100vh - 52px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 24px;gap:32px;background:var(--cream);}
  .ls-top{display:flex;align-items:center;gap:16px;}
  .ls-spinner{flex-shrink:0;}
  .ls-title{font-family:var(--serif);font-size:clamp(16px,3vw,20px);font-weight:700;color:var(--ink);}
  .ls-target{font-size:12px;color:var(--muted);margin-top:4px;letter-spacing:0.5px;}
  .ls-progress-wrap{width:100%;max-width:480px;height:3px;background:rgba(201,74,26,0.12);border-radius:2px;overflow:hidden;}
  .ls-progress-bar{height:100%;background:var(--orange);border-radius:2px;transition:width 0.3s ease;min-width:4px;}
  .ls-card{max-width:560px;width:100%;background:#fff;border:1px solid var(--border);border-radius:14px;padding:32px 28px;text-align:center;box-shadow:0 4px 24px rgba(24,18,10,0.06);transition:opacity 0.4s ease,transform 0.4s ease;}
  .ls-fade-in{opacity:1;transform:translateY(0);}
  .ls-fade-out{opacity:0;transform:translateY(6px);}
  .ls-card-tag{font-size:9px;letter-spacing:2.5px;font-weight:700;color:var(--orange);text-transform:uppercase;margin-bottom:16px;}
  .ls-card-quote{font-family:var(--serif);font-size:clamp(15px,3vw,19px);font-style:italic;line-height:1.7;color:var(--ink);margin-bottom:14px;}
  .ls-card-author{font-size:12px;color:var(--muted);font-weight:500;}
  .ls-dots{display:flex;gap:6px;align-items:center;}
  .ls-dot{width:6px;height:6px;border-radius:50%;background:var(--border);transition:background 0.3s,transform 0.3s;}
  .ls-dot.active{background:var(--orange);transform:scale(1.4);}
  .ls-footnote{font-size:11px;color:var(--muted);letter-spacing:0.5px;text-align:center;}
  @media(max-width:480px){.ls-card{padding:24px 18px;}.loading-screen{padding:24px 16px;gap:24px;}}

`;
