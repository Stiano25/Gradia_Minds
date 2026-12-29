export interface PostSection {
  heading: string
  paragraphs: string[]
  bullets?: string[]
}

export interface Post {
  slug: string
  title: string
  summary: string
  minutes: number
  category: string
  publishedAt: string
  updatedAt: string
  author: string
  takeaway: string
  sections: PostSection[]
  relatedSlugs?: string[]
}

const EDITORIAL_AUTHOR = 'Gradia Minds Editorial Team'

export const POSTS: Post[] = [
  {
    slug: 'how-a-gradia-lesson-works',
    title: 'How a Gradia lesson works',
    summary: 'Short screens, one idea each, and a quick question before the next one.',
    minutes: 4,
    category: 'How Gradia works',
    publishedAt: '2026-12-16',
    updatedAt: '2026-12-29',
    author: EDITORIAL_AUTHOR,
    takeaway:
      'Every Gradia lesson breaks one CBC Maths topic into short phone-friendly screens. Each screen teaches a single idea from scratch, then checks understanding with a quick question before moving forward.',
    sections: [
      {
        heading: 'One idea per screen, built for a phone',
        paragraphs: [
          'Most children lose focus when a whole chapter is packed onto one long page. A Gradia lesson splits the topic into short screens that are easy to read on a phone, with each screen teaching just one idea.',
          'Where a picture or diagram helps the idea click — such as a number line, fraction bar, or step-by-step layout — it sits right alongside the explanation. The learner taps Next only when they are ready.',
        ],
      },
      {
        heading: 'Quick checks that stop quiet confusion',
        paragraphs: [
          'Between teaching screens, Gradia asks a quick question about the exact idea that was just shown. The learner answers it before continuing, so the lesson keeps checking that the concept has actually landed rather than assuming reading equals understanding.',
          'If a learner struggles on a step, they see clear guidance before carrying on. This keeps gaps from building up quietly across later topics.',
        ],
      },
      {
        heading: 'Explanations that start from the beginning',
        paragraphs: [
          'Gradia writes explanations for a learner who has not met the idea before. Nobody has to sit beside your child and re-teach the topic first, even if you are busy or have forgotten that area of Maths yourself.',
          'Lessons follow the school curriculum topics in order. Today, Gradia Minds covers Junior School Maths for Grades 7, 8, and 9 in Kenya, and other subjects will be added once their lessons are ready.',
        ],
        bullets: [
          'Grade 7: Whole numbers, fractions, decimals, and squares/square roots.',
          'Grade 8: Fractions, decimals, standard form, integers, squares/roots from tables and calculators, ratios, rates, percentages, and proportion.',
          'Grade 9: Integers, cubes, powers and indices, common logarithms, compound proportion, and rates of work.',
        ],
      },
      {
        heading: 'Where to go next as a parent',
        paragraphs: [
          'Once your child completes their first lesson, their progress feeds straight into your Monday-to-Sunday parent report. If you want to see how the platform is built for Kenyan families, explore the About page or read our guide to the weekly parent report.',
        ],
      },
    ],
    relatedSlugs: [
      'what-is-in-the-weekly-report',
      'starting-from-the-first-topic-not-yet-learned',
      'cbc-junior-school-maths-parents-guide-kenya',
    ],
  },
  {
    slug: 'what-is-in-the-weekly-report',
    title: 'What is in the weekly report',
    summary: 'The four things a parent sees each week, and the one thing to do next.',
    minutes: 4,
    category: 'For parents',
    publishedAt: '2026-12-16',
    updatedAt: '2026-12-29',
    author: EDITORIAL_AUTHOR,
    takeaway:
      'Every child on a Gradia Minds parent account gets a Monday-to-Sunday report in English or Kiswahili showing topics practised, days active against their goal, simple topic status labels, and one small action for the parent.',
    sections: [
      {
        heading: 'Built for busy Kenyan families',
        paragraphs: [
          'Every child on a parent account has a weekly report covering Monday to Sunday. It sits on the parent dashboard under "This week", so you never have to dig through spreadsheets or decode raw percentages.',
          'You can read the report in English or Kiswahili, and you can print it whenever you want a paper copy at home or for a conversation with a teacher.',
        ],
      },
      {
        heading: 'The four parts of every weekly report',
        paragraphs: [
          'Each report keeps the picture simple and honest by showing four things:',
        ],
        bullets: [
          'Topics worked on: the exact Maths lessons your child opened and completed that week.',
          'Practice days vs. goal: how many days your child practised compared with the weekly goal.',
          'Plain-English topic status: each topic is marked On track, Likely gap, or Not enough data yet.',
          'One small next step: a single practical thing the parent can do, with "We did it" or "Not yet" tracking so next week starts from what really happened.',
        ],
      },
      {
        heading: 'What each topic status actually means',
        paragraphs: [
          '"On track" means your child has shown solid understanding on the questions they tried in that topic. "Likely gap" means they need more practice or a calm revisit of that idea before rushing ahead.',
          '"Not enough data yet" is just as important: Gradia avoids guessing when a child has not answered enough questions on a topic yet. Honest signals help parents focus where help genuinely matters.',
        ],
      },
      {
        heading: 'Privacy and optional reminders',
        paragraphs: [
          'If you opt in to WhatsApp notifications during sign-up or in Parent Settings, Gradia sends a short reminder with a link to your signed-in parent area — never your child’s detailed learning data inside the message itself. You can turn messages off anytime or reply STOP.',
        ],
      },
    ],
    relatedSlugs: [
      'track-your-childs-maths-progress-in-5-minutes-a-week',
      'how-a-gradia-lesson-works',
      'starting-from-the-first-topic-not-yet-learned',
    ],
  },
  {
    slug: 'starting-from-the-first-topic-not-yet-learned',
    title: 'Starting from the first topic not yet learned',
    summary: 'What happens when a learner has missed topics, and where they begin.',
    minutes: 4,
    category: 'Learning approach',
    publishedAt: '2026-12-16',
    updatedAt: '2026-12-29',
    author: EDITORIAL_AUTHOR,
    takeaway:
      'Because Maths topics stack on top of earlier ones, Gradia keeps lessons in curriculum order and starts each learner at the first topic they have not completed yet — explaining every idea from scratch.',
    sections: [
      {
        heading: 'Why missed Maths topics quietly stay hidden',
        paragraphs: [
          'Learners miss topics for ordinary reasons: a week of illness, a change of school, a busy term, or a teacher being away. In many subjects a child can still follow the next chapter, but in Maths later topics quietly depend on earlier ones.',
          'For example, a Grade 8 learner who struggled with equivalent fractions or decimal place value in Grade 7 often feels lost when facing ratios, percentages, or recurring decimals.',
        ],
      },
      {
        heading: 'How sequential lessons remove guesswork',
        paragraphs: [
          'Gradia keeps its lessons in the order of the school topics, and a learner works through them step by step. A new lesson opens once the previous one has been completed.',
          'That means neither you nor your child has to guess which topic to revise first. Gradia takes your child straight to the first lesson they have not finished yet and carries on from there.',
        ],
      },
      {
        heading: 'Catching up without embarrassment',
        paragraphs: [
          'Each concept is explained from the beginning, with short screens and quick checks. A learner who missed a topic is never expected to already know it, and they can work through it privately on their own profile protected by their secret 4-digit PIN.',
        ],
      },
    ],
    relatedSlugs: [
      'starting-from-first-missed-topic-beats-past-papers',
      'grade-8-and-9-cbc-maths-common-gaps',
      'how-a-gradia-lesson-works',
    ],
  },
  {
    slug: 'grade-7-cbc-maths-topics-kenya',
    title: 'Grade 7 CBC Maths topics in Kenya',
    summary: 'A clear parent guide to the Grade 7 Numbers topics taught on Gradia Minds.',
    minutes: 6,
    category: 'CBC Curriculum',
    publishedAt: '2026-12-29',
    updatedAt: '2026-12-29',
    author: EDITORIAL_AUTHOR,
    takeaway:
      'Grade 7 Junior School Maths in Kenya builds the foundation for Grades 8 and 9. The core Numbers topics covered in Gradia Minds today span whole numbers, fractions, decimals, and squares and square roots.',
    sections: [
      {
        heading: 'Why Grade 7 Maths sets the tone for Junior School',
        paragraphs: [
          'Grade 7 is the first year of Junior School under Kenya’s Competency-Based Curriculum (CBC). It moves learners from primary arithmetic toward deeper reasoning with larger numbers, unlike fractions, decimal division, and square roots.',
          'The topics below reflect the exact Grade 7 Numbers lessons currently open on Gradia Minds. Mastering these early makes Grade 8 and Grade 9 feel far less stressful.',
        ],
      },
      {
        heading: 'Whole numbers (16 focused lessons)',
        paragraphs: [
          'Learners strengthen fluency with large numbers and number properties before moving into algebra and proportions later in Junior School:',
        ],
        bullets: [
          'Place value and total value up to hundreds of millions, reading/writing numerals and words, rounding, and operations in real life.',
          'Number sequences, even and odd numbers, and prime vs. composite numbers.',
          'Divisibility tests for 2, 5, 10, 3, 9, 4, 8, 6, and 11.',
          'Prime factorisation, GCD and LCM by the factor method, and applying GCD and LCM to word problems.',
        ],
      },
      {
        heading: 'Fractions (12 focused lessons)',
        paragraphs: [
          'Fractions are one of the biggest stumbling blocks in Kenyan classrooms. Gradia breaks them down into small steps rather than rushing through shortcuts:',
        ],
        bullets: [
          'Comparing fractions with unlike denominators, adding and subtracting fractions and mixed numbers.',
          'Multiplying a fraction by a whole number, fraction by fraction, and mixed numbers.',
          'Finding the reciprocal of a fraction, dividing fractions and mixed numbers, and fraction sequences.',
        ],
      },
      {
        heading: 'Decimals (5 focused lessons)',
        paragraphs: [
          'Building directly on place value up to hundredths, Grade 7 decimal lessons cover:',
        ],
        bullets: [
          'Place value and total value of decimals.',
          'Multiplying a decimal by a whole number and by another decimal.',
          'Dividing a decimal by a whole number and by another decimal.',
        ],
      },
      {
        heading: 'Squares and square roots (5 focused lessons)',
        paragraphs: [
          'Before learners encounter cubes, tables, calculators, and indices in Grades 8 and 9, Grade 7 teaches the core intuition:',
        ],
        bullets: [
          'Squaring a whole number, a fraction, and a decimal.',
          'Finding the square root of a perfect square (whole number, fraction, or decimal).',
        ],
      },
      {
        heading: 'How to support a Grade 7 learner at home',
        paragraphs: [
          'Keep sessions short and steady rather than waiting for end-of-term revision. Check your weekly parent report once a week to spot any "Likely gap" topics early — especially fraction division and decimal place value, which reappear constantly in Grade 8.',
        ],
      },
    ],
    relatedSlugs: [
      'grade-8-and-9-cbc-maths-common-gaps',
      'help-your-child-with-fractions-decimals-ratios-at-home',
      'cbc-junior-school-maths-parents-guide-kenya',
    ],
  },
  {
    slug: 'grade-8-and-9-cbc-maths-common-gaps',
    title: 'Grade 8 & 9 CBC Maths: common gaps',
    summary: 'The exact Junior School Maths topics where learners get stuck and how to fix them.',
    minutes: 6,
    category: 'CBC Curriculum',
    publishedAt: '2026-12-29',
    updatedAt: '2026-12-29',
    author: EDITORIAL_AUTHOR,
    takeaway:
      'Most Grade 8 and Grade 9 Maths struggles trace back to earlier gaps in fractions, decimals, place value, or integer signs. Catching those foundations early is much faster than drilling new formulas on shaky ground.',
    sections: [
      {
        heading: 'What Grade 8 Maths introduces',
        paragraphs: [
          'Grade 8 combines earlier arithmetic skills into multi-step problems. The Grade 8 Numbers lessons currently available on Gradia Minds include:',
        ],
        bullets: [
          'Fractions: reciprocals of whole and mixed numbers, plus combined operations with and without brackets in real life.',
          'Decimals: terminating vs. recurring decimals, converting recurring decimals to fractions, rounding to decimal places and significant figures, standard form, and combined operations.',
          'Integers: real-life situations (debt, temperature below zero, floors below ground), ordering, adding, and subtracting on a number line.',
          'Squares and square roots: using tables and calculators.',
          'Ratios, rates, percentages, and proportion: simplest form, fraction-ratio conversions, rates (price per kg, km per litre), sharing/changing quantities in a ratio, percentage change, and direct/indirect proportion.',
        ],
      },
      {
        heading: 'What Grade 9 Maths introduces',
        paragraphs: [
          'Grade 9 raises the level of abstraction with sign rules, laws of indices, logarithms, and combined work-rate problems:',
        ],
        bullets: [
          'Integers: adding and subtracting without a number line, multiplying, dividing, and combined operations in the correct order.',
          'Cubes, powers, and indices: cubes, cube roots by factor method, repeated multiplication as powers, laws of indices (multiply, divide, power of a power), zero/negative/fractional indices, and common logarithms of powers of 10.',
          'Proportion and rates of work: compound proportion by the ratio method, rate of work (workers, time, job size), and combined rates (workers or pipes together).',
        ],
      },
      {
        heading: 'The four most common gaps parents see',
        paragraphs: [
          'When a Grade 8 or 9 learner suddenly says "Maths is too hard", it is usually one of these four foundation gaps rather than a lack of ability:',
        ],
        bullets: [
          'Negative signs with integers: confusing subtracting a negative with normal subtraction.',
          'Order of operations: forgetting brackets or mixing steps in combined fraction and decimal problems.',
          'Ratio vs. fraction confusion: mixing up part-to-part ratios with part-to-whole fractions.',
          'Powers and indices: trying to memorise rules like zero and negative indices without seeing why repeated multiplication works.',
        ],
      },
      {
        heading: 'How to catch gaps early without nagging',
        paragraphs: [
          'Let your child practise in short, calm blocks on their own profile and look at the weekly report under "This week". Whenever a topic shows "Likely gap", focus on rebuilding that single step before moving on to harder mixed questions.',
        ],
      },
    ],
    relatedSlugs: [
      'grade-7-cbc-maths-topics-kenya',
      'starting-from-first-missed-topic-beats-past-papers',
      'help-your-child-with-fractions-decimals-ratios-at-home',
    ],
  },
  {
    slug: 'help-your-child-with-fractions-decimals-ratios-at-home',
    title: 'Helping with fractions, decimals & ratios',
    summary: 'Simple everyday ways Kenyan parents can build Maths confidence without teaching.',
    minutes: 5,
    category: 'For parents',
    publishedAt: '2026-12-29',
    updatedAt: '2026-12-29',
    author: EDITORIAL_AUTHOR,
    takeaway:
      'You do not need to remember textbook rules to help your child with fractions, decimals, or ratios. Everyday Kenyan examples — prices per kg, splitting chapati or ugali, and comparing discounts — make those ideas feel concrete.',
    sections: [
      {
        heading: 'Why these three topics belong together',
        paragraphs: [
          'Fractions, decimals, ratios, and percentages are different ways of talking about parts and comparisons. In Grade 7, learners work on comparing, adding, subtracting, multiplying, and dividing fractions alongside decimals. In Grade 8, those exact skills turn into recurring decimals, ratios, rates, percentage change, and proportion.',
        ],
      },
      {
        heading: 'Everyday ways to talk about them at home',
        paragraphs: [
          'You never have to sit down with a red pen or lecture from a textbook. Three quick 2-minute conversations work surprisingly well:',
        ],
        bullets: [
          'Fractions: use sharing at home — if 3 chapatis are shared equally among 4 people, ask whether each person gets more or less than one whole.',
          'Decimals and rates: at the shop or market, compare price per kg or litres of fuel per km to reinforce Grade 8 rate reasoning.',
          'Ratios and percentages: ask simple 10% or 25% questions first (such as 10% of 350 or 25% as a fraction) before moving to percentage increase or decrease.',
        ],
      },
      {
        heading: 'Let the lesson handle the step-by-step method',
        paragraphs: [
          'If your child asks "why do we flip the second fraction when dividing?" or "how do I turn a recurring decimal into a fraction?", it is completely fine to say "let’s check the lesson together." Gradia Minds explains each idea from scratch in short screens so you do not carry the pressure of being the Maths tutor.',
        ],
      },
    ],
    relatedSlugs: [
      'grade-7-cbc-maths-topics-kenya',
      'grade-8-and-9-cbc-maths-common-gaps',
      'how-a-gradia-lesson-works',
    ],
  },
  {
    slug: 'track-your-childs-maths-progress-in-5-minutes-a-week',
    title: 'Track Maths progress in 5 minutes a week',
    summary: 'A calm Monday-to-Sunday check-in routine for busy parents in Kenya.',
    minutes: 4,
    category: 'For parents',
    publishedAt: '2026-12-29',
    updatedAt: '2026-12-29',
    author: EDITORIAL_AUTHOR,
    takeaway:
      'A five-minute weekly check-in works better than daily hovering. Open "This week" on your Gradia Minds parent dashboard, check practice days, notice any "Likely gap" label, and complete the one suggested action.',
    sections: [
      {
        heading: 'Why weekly beats hovering every evening',
        paragraphs: [
          'Checking over your child’s shoulder every night creates stress for both of you and rarely gives a clear picture of long-term progress. A single calm check-in once a week shows genuine patterns without turning your home into a second classroom.',
        ],
      },
      {
        heading: 'A simple 5-minute Sunday routine',
        paragraphs: [
          'Open the Parent area using your secret parent PIN and walk through four quick steps:',
        ],
        bullets: [
          'Minute 1 — Consistency: look at how many days your child practised against their weekly goal. Celebrate showing up, even on short days.',
          'Minute 2 — Topics covered: notice which Grade 7, 8, or 9 lessons they completed this week.',
          'Minute 3 — Spot the signal: check whether topics say On track, Likely gap, or Not enough data yet. Ignore noise and focus on one topic at a time.',
          'Minutes 4–5 — One small step: read the single suggested action, try it with your child, and tap "We did it" or "Not yet".',
        ],
      },
      {
        heading: 'Switch languages whenever it helps',
        paragraphs: [
          'The weekly report can be read in English or Kiswahili, and printed if another caregiver or teacher wants to follow along. If you have more than one child (up to 6 per parent account), each child has their own separate report.',
        ],
      },
    ],
    relatedSlugs: [
      'what-is-in-the-weekly-report',
      'cbc-junior-school-maths-parents-guide-kenya',
      'paying-for-online-learning-with-mpesa',
    ],
  },
  {
    slug: 'starting-from-first-missed-topic-beats-past-papers',
    title: 'First missed topic vs. endless past papers',
    summary: 'Why fixing the root gap works better than rushing into mixed revision papers.',
    minutes: 5,
    category: 'Learning approach',
    publishedAt: '2026-12-29',
    updatedAt: '2026-12-29',
    author: EDITORIAL_AUTHOR,
    takeaway:
      'Past papers are useful for testing timing once topics are already understood — not for teaching a topic your child missed. Rebuilding from the first unlearned topic turns guessing back into real confidence.',
    sections: [
      {
        heading: 'What past papers do well — and what they cannot do',
        paragraphs: [
          'Many families reach for past papers the moment a child’s Maths marks dip. Papers can show which questions a learner gets wrong, and they help practise speed once concepts are already solid.',
          'What a mixed paper cannot do is explain why an answer works or rebuild a missing step from two terms ago. Repeating papers without fixing the underlying idea often teaches a child to memorise tricks that break as soon as the numbers change.',
        ],
      },
      {
        heading: 'How fixing one root topic unlocks several others',
        paragraphs: [
          'In Junior School Maths, one missing skill echoes across multiple chapters. When a learner builds fluency in multiplying and dividing by 10, 100, and 1,000, both decimal operations and Grade 8 standard form suddenly become much clearer.',
          'Starting from the first topic not yet learned removes the overwhelm of a 40-question mixed paper and replaces it with one achievable idea at a time.',
        ],
      },
      {
        heading: 'When to combine both approaches',
        paragraphs: [
          'Let your child use Gradia Minds to work through school topics sequentially with clear explanations and quick checks. Once the weekly report consistently shows topics as "On track", occasional timed practice becomes far more encouraging and productive.',
        ],
      },
    ],
    relatedSlugs: [
      'starting-from-the-first-topic-not-yet-learned',
      'grade-8-and-9-cbc-maths-common-gaps',
      'how-a-gradia-lesson-works',
    ],
  },
  {
    slug: 'cbc-junior-school-maths-parents-guide-kenya',
    title: 'CBC Junior School Maths: a parent’s guide',
    summary: 'Plain-English answers about Grades 7, 8, and 9 Maths and home support in Kenya.',
    minutes: 5,
    category: 'CBC Curriculum',
    publishedAt: '2026-12-29',
    updatedAt: '2026-12-29',
    author: EDITORIAL_AUTHOR,
    takeaway:
      'Junior School under Kenya’s CBC spans Grades 7, 8, and 9. Steady short practice, following topics in school order, and checking weekly progress calmly helps learners build real understanding before moving ahead.',
    sections: [
      {
        heading: 'What changes between primary school and Junior School',
        paragraphs: [
          'In Grades 7, 8, and 9, Maths shifts from straightforward calculation to multi-step reasoning: working with unlike fractions, negative integers, ratios and proportion, powers, indices, and real-life word problems.',
          'Because concepts build faster than in lower primary, small misunderstandings can feel bigger if left unaddressed for a full term.',
        ],
      },
      {
        heading: 'How to set up a realistic home Maths habit',
        paragraphs: [
          'You do not need expensive home tuition or hours of nightly drilling to support a Junior School learner:',
        ],
        bullets: [
          'Aim for short, focused sessions on a phone rather than marathon weekend cramming.',
          'Keep topics in curriculum order so earlier gaps are repaired first.',
          'Look for explanations written plainly from scratch — not just answer keys.',
          'Use a simple weekly check-in to notice progress and one small next step.',
        ],
      },
      {
        heading: 'What Gradia Minds focuses on today',
        paragraphs: [
          'Today, Gradia Minds is open for Grades 7, 8, and 9 CBC Maths, with privacy designed around the Kenya Data Protection Act 2019 (nickname, grade, birth month and year, avatar, PIN, and Maths progress — no photos, school names, or National ID numbers). Other subjects will be added once their lessons are ready.',
        ],
      },
    ],
    relatedSlugs: [
      'grade-7-cbc-maths-topics-kenya',
      'grade-8-and-9-cbc-maths-common-gaps',
      'how-a-gradia-lesson-works',
    ],
  },
  {
    slug: 'paying-for-online-learning-with-mpesa',
    title: 'Paying for learning with M-Pesa',
    summary: 'How the 3-day free trial, family slots, and M-Pesa plans work on Gradia Minds.',
    minutes: 4,
    category: 'For parents',
    publishedAt: '2026-12-29',
    updatedAt: '2026-12-29',
    author: EDITORIAL_AUTHOR,
    takeaway:
      'Every new family gets 3 free days starting when the first child answers their first question — with no money taken up front. When you choose a paid plan later, you pay directly with M-Pesa from your parent account.',
    sections: [
      {
        heading: 'Start with a 3-day free trial first',
        paragraphs: [
          'You should be able to see how your child responds to the lessons before paying anything. When you create a parent account and set up your child’s profile, your 3 free days begin only when your child answers their first question. No money is taken up front.',
        ],
      },
      {
        heading: 'One family account for up to 6 children',
        paragraphs: [
          'Kenyan households often have more than one child in Junior School or joining soon. A single Gradia Minds parent account supports up to 6 child profiles, and when you pick a plan in the parent area you simply choose how many child slots your family needs.',
          'Each child gets their own avatar, Gradia ID, progress record, and secret 4-digit PIN, while your parent area stays locked behind your own parent PIN so children cannot accidentally open payments or settings.',
        ],
      },
      {
        heading: 'How M-Pesa checkout works',
        paragraphs: [
          'Gradia Minds keeps billing simple for parents using M-Pesa:',
        ],
        bullets: [
          'Open Plans inside the signed-in Parent area to see current live plan options and pricing.',
          'Choose your preferred plan and number of child slots.',
          'Confirm the M-Pesa number on your phone and complete the M-Pesa prompt when it arrives.',
          'Your parent dashboard updates automatically once M-Pesa confirms the payment.',
        ],
      },
      {
        heading: 'Only the data needed for billing and updates',
        paragraphs: [
          'Your phone number is used for M-Pesa payments and — only if you opt in — short WhatsApp reminders and important platform messages. Read our full Privacy Notice anytime to see what we keep and how to delete a profile or account.',
        ],
      },
    ],
    relatedSlugs: [
      'track-your-childs-maths-progress-in-5-minutes-a-week',
      'what-is-in-the-weekly-report',
      'how-a-gradia-lesson-works',
    ],
  },
]
