// Picture "why" choices (docs/activity-and-learner-ui-design.md 2.8): 3 pictures with very short labels, keyed by the step's why decision.
// `picture` names an inline drawing in the player. Only decisions listed here get the picture card; the others keep the text question.

const sortRule = {
  correct: 'colour',
  pictures: [
    { id: 'colour', label: 'Same colour', picture: 'colour' },
    { id: 'size', label: 'Same size', picture: 'size' },
    { id: 'shape', label: 'Same shape', picture: 'shape' }
  ],
  reasons: {
    colour: 'Yes. We put the same colour together.',
    size: 'The balls are all one size. We sorted by colour.',
    shape: 'The balls are all round. We sorted by colour.'
  }
};

export const WHY_PICTURES = { sort_rule: sortRule };

/** The picture choices for a step's why question (grade 1 sorting only for now), or null. */
export const whyPicturesFor = (step) => (step?.grade === 1 && WHY_PICTURES[step.why?.decision]) || null;
