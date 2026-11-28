// FRAC-8.01: generated from concept-brain/lessons/FRAC-8.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-8.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-8.01/s1",
    "FRAC-8.01/s2",
    "FRAC-8.01/s3",
    "FRAC-8.01/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-8.01/s1",
      "text": "Write the number as one fraction (a whole number n is n/1; a mixed number becomes improper)",
      "stepDown": "ROOT-mixed-numbers-to-improper-fractions"
    },
    {
      "id": "FRAC-8.01/s2",
      "text": "Flip it: the top and bottom swap places",
      "stepDown": "FRAC-7.07"
    },
    {
      "id": "FRAC-8.01/s3",
      "text": "Check: the number times its reciprocal must be 1",
      "stepDown": "stay (FRAC-8.01)"
    },
    {
      "id": "FRAC-8.01/s4",
      "text": "To divide by the number, multiply by its reciprocal",
      "stepDown": "FRAC-7.09"
    }
  ],
  "mistakes": {
    "FRAC-8.01/m1": {
      "id": "FRAC-8.01/m1",
      "did": "flipped only the fraction part 3/5 and dropped the whole",
      "step": "FRAC-8.01/s1",
      "reveals": [
        "ROOT-mixed-numbers-to-improper-fractions"
      ],
      "feedback": "The reciprocal of a number bigger than 2 must be small. Is 5/3 small? Write 2 3/5 as one fraction first."
    },
    "FRAC-8.01/m2": {
      "id": "FRAC-8.01/m2",
      "did": "converted to an improper fraction but did not flip",
      "step": "FRAC-8.01/s2",
      "reveals": [
        "FRAC-7.07"
      ],
      "feedback": "13/5 is 2 3/5 again. Flip it so the 5 goes on top."
    },
    "FRAC-8.01/m3": {
      "id": "FRAC-8.01/m3",
      "did": "built the improper fraction as (2 × 3 + 5)/5",
      "step": "FRAC-8.01/s1",
      "reveals": [
        "ROOT-mixed-numbers-to-improper-fractions"
      ],
      "feedback": "Count the fifths: 2 wholes is 10 fifths, not 6. Multiply the whole by the bottom."
    },
    "FRAC-8.01/m4": {
      "id": "FRAC-8.01/m4",
      "did": "added the whole to the top, (2 + 3)/5 = 1, then flipped",
      "step": "FRAC-8.01/s1",
      "reveals": [
        "FRAC-7.06"
      ],
      "feedback": "A reciprocal of 1 would be 1. But 2 3/5 is not 1. Multiply the whole by the bottom, then add the top."
    }
  },
  "templates": []
};
