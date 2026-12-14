export interface Post {
  slug: string
  title: string
  summary: string
  minutes: number
  body: string[]
}

export const POSTS: Post[] = [
  {
    slug: 'how-a-gradia-lesson-works',
    title: 'How a Gradia lesson works',
    summary: 'Short screens, one idea each, and a quick question before the next one.',
    minutes: 2,
    body: [
      'A Gradia lesson is split into short screens. Each screen teaches one idea, often with a picture or a diagram, and the learner taps Next when they are ready.',
      'Between screens there is a quick question about the idea that was just shown. The learner answers it before moving on, so the lesson keeps checking that the idea has landed.',
      'The explanations are written for a learner who has not met the idea before, so they start at the beginning of it. Nobody has to sit beside the learner and teach the topic.',
      'Lessons follow the school topics in order. Today they cover Maths for Grades 7, 8 and 9. Other subjects will be added once their lessons are ready.',
    ],
  },
  {
    slug: 'what-is-in-the-weekly-report',
    title: 'What is in the weekly report',
    summary: 'The four things a parent sees each week, and the one thing to do next.',
    minutes: 2,
    body: [
      'Every child on a parent account has a weekly report. It covers Monday to Sunday and sits on the parent dashboard under "This week".',
      'It starts with what the child worked on and how many days they practised, shown against a goal for the week.',
      'Each topic is marked as On track, Likely gap, or Not enough data yet. Likely gap means the child needs more practice on that topic. Not enough data means they have not done enough of it for Gradia to say.',
      'The report ends with one small thing the parent can do. Afterwards the parent taps "We did it" or "Not yet", so the next week starts from what actually happened.',
      'The report can be read in English or Kiswahili, and it can be printed.',
    ],
  },
  {
    slug: 'starting-from-the-first-topic-not-yet-learned',
    title: 'Starting from the first topic not yet learned',
    summary: 'What happens when a learner has missed topics, and where they begin.',
    minutes: 2,
    body: [
      'Learners miss topics. A term of illness, a change of school or a teacher who was away can leave a gap that later topics quietly depend on.',
      'Gradia keeps its lessons in the order of the school topics, and a learner works through them in that order. A new lesson opens once the one before it has been done.',
      'So the learner does not need to choose where to start. Gradia takes them to the first lesson they have not completed, and they carry on from there.',
      'Each idea is explained from the beginning, so a learner who missed a topic is not expected to already know it.',
    ],
  },
]
