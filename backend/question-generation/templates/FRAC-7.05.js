// FRAC-7.05: generated from concept-brain/lessons/FRAC-7.05.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.05",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.05/s1",
    "FRAC-7.05/s2",
    "FRAC-7.05/s3",
    "FRAC-7.05/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.05/s1",
      "text": "Multiply the tops together",
      "stepDown": "FRAC-7.04"
    },
    {
      "id": "FRAC-7.05/s2",
      "text": "Multiply the bottoms together (do not add them, do not keep one)",
      "stepDown": "stay (FRAC-7.05)"
    },
    {
      "id": "FRAC-7.05/s3",
      "text": "Simplify (cancel common factors, before or after multiplying)",
      "stepDown": "ROOT-fractions-simplify-fractions"
    },
    {
      "id": "FRAC-7.05/s4",
      "text": "Sense-check: the answer is smaller than each fraction",
      "stepDown": "stay (FRAC-7.05)"
    }
  ],
  "mistakes": {
    "FRAC-7.05/m1": {
      "id": "FRAC-7.05/m1",
      "did": "made a common bottom of 20 and added (15/20 + 8/20)",
      "step": "FRAC-7.05/s1",
      "reveals": [
        "FRAC-7.02"
      ],
      "feedback": "23/20 is more than 1. A part of a fraction must be smaller than the fraction. Multiplying does not need a common bottom."
    },
    "FRAC-7.05/m2": {
      "id": "FRAC-7.05/m2",
      "did": "multiplied the tops and kept one bottom (6/4)",
      "step": "FRAC-7.05/s2",
      "reveals": [
        "FRAC-7.05"
      ],
      "feedback": "6/4 is more than 1. Quarters and fifths together make smaller pieces. What do you do with both bottoms?"
    },
    "FRAC-7.05/m3": {
      "id": "FRAC-7.05/m3",
      "did": "multiplied the tops but added the bottoms (6/9)",
      "step": "FRAC-7.05/s2",
      "reveals": [
        "FRAC-7.05"
      ],
      "feedback": "Look at the grid: 4 columns and 5 rows make how many boxes?"
    },
    "FRAC-7.05/m4": {
      "id": "FRAC-7.05/m4",
      "did": "flipped the second fraction and multiplied (3/4 × 5/2)",
      "step": "FRAC-7.05/s1",
      "reveals": [
        "FRAC-7.10"
      ],
      "feedback": "Flipping is for dividing. Here the sign is times, so keep 2/5 as it is."
    }
  },
  "templates": []
};
