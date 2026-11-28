// FRAC-7.06: generated from concept-brain/lessons/FRAC-7.06.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.06",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.06/s1",
    "FRAC-7.06/s2",
    "FRAC-7.06/s3",
    "FRAC-7.06/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.06/s1",
      "text": "Change each mixed number to an improper fraction (whole × bottom + top, over the bottom)",
      "stepDown": "ROOT-mixed-numbers-to-improper-fractions"
    },
    {
      "id": "FRAC-7.06/s2",
      "text": "Multiply the tops and multiply the bottoms (cancel first if you can)",
      "stepDown": "FRAC-7.05"
    },
    {
      "id": "FRAC-7.06/s3",
      "text": "Simplify",
      "stepDown": "ROOT-fractions-simplify-fractions"
    },
    {
      "id": "FRAC-7.06/s4",
      "text": "Write the answer as a mixed number and sense-check it",
      "stepDown": "ROOT-mixed-numbers-to-improper-fractions"
    }
  ],
  "mistakes": {
    "FRAC-7.06/m1": {
      "id": "FRAC-7.06/m1",
      "did": "multiplied the wholes (2 × 1) and the fractions (1/2 × 1/3) separately",
      "step": "FRAC-7.06/s1",
      "reveals": [
        "FRAC-7.06"
      ],
      "feedback": "2 1/2 lots of 1 1/3 must be more than 2 1/2. Is 2 1/6 bigger than 2 1/2? Change both to improper fractions first."
    },
    "FRAC-7.06/m2": {
      "id": "FRAC-7.06/m2",
      "did": "changed 2 1/2 to 3/2 and 1 1/3 to 2/3 (added the whole to the top)",
      "step": "FRAC-7.06/s1",
      "reveals": [
        "ROOT-mixed-numbers-to-improper-fractions"
      ],
      "feedback": "2 1/2 is 5 halves, not 3. How many halves in 2 wholes?"
    },
    "FRAC-7.06/m3": {
      "id": "FRAC-7.06/m3",
      "did": "changed 2 1/2 to 5/2 but dropped the whole of the second number (used only 1/3)",
      "step": "FRAC-7.06/s1",
      "reveals": [
        "FRAC-7.06"
      ],
      "feedback": "1 1/3 is more than 1, so the answer must be bigger than 2 1/2. How many thirds are in 1 1/3?"
    },
    "FRAC-7.06/m4": {
      "id": "FRAC-7.06/m4",
      "did": "changed both correctly (5/2 and 4/3) but kept one bottom when multiplying (20/2)",
      "step": "FRAC-7.06/s2",
      "reveals": [
        "FRAC-7.05"
      ],
      "feedback": "10 is far too big: 2 1/2 × 1 1/3 is about 3. Multiply the bottoms as well as the tops."
    }
  },
  "templates": []
};
