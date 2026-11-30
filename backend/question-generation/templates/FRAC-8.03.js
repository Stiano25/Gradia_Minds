// FRAC-8.03: generated from concept-brain/lessons/FRAC-8.03.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-8.03",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-8.03/s1",
    "FRAC-8.03/s2",
    "FRAC-8.03/s3",
    "FRAC-8.03/s4",
    "FRAC-8.03/s5"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-8.03/s1",
      "text": "Write every mixed number as an improper fraction (and turn the story into a sum, with brackets for what happens first)",
      "stepDown": "ROOT-mixed-numbers-to-improper-fractions"
    },
    {
      "id": "FRAC-8.03/s2",
      "text": "Work out the brackets first",
      "stepDown": "FRAC-8.02"
    },
    {
      "id": "FRAC-8.03/s3",
      "text": "Then multiply or divide (flip the second fraction to divide)",
      "stepDown": "FRAC-7.11"
    },
    {
      "id": "FRAC-8.03/s4",
      "text": "Then add or subtract left to right with a common denominator",
      "stepDown": "FRAC-7.02"
    },
    {
      "id": "FRAC-8.03/s5",
      "text": "Simplify, turn into a mixed number, add the units",
      "stepDown": "stay (FRAC-8.03)"
    }
  ],
  "mistakes": {
    "FRAC-8.03/m1": {
      "id": "FRAC-8.03/m1",
      "did": "ignored the brackets: divided 1 1/4 by 3/4 first, then subtracted from 3 1/2",
      "step": "FRAC-8.03/s2",
      "reveals": [
        "FRAC-8.02"
      ],
      "feedback": "The brackets say subtract first. What is 3 1/2 - 1 1/4?"
    },
    "FRAC-8.03/m2": {
      "id": "FRAC-8.03/m2",
      "did": "worked the bracket (9/4) but multiplied by 3/4 instead of flipping it",
      "step": "FRAC-8.03/s3",
      "reveals": [
        "FRAC-7.10"
      ],
      "feedback": "The sign is ÷. Flip the second fraction and multiply. Is 27/16 bigger than 9/4?"
    },
    "FRAC-8.03/m3": {
      "id": "FRAC-8.03/m3",
      "did": "flipped the wrong fraction: 4/9 × 3/4",
      "step": "FRAC-8.03/s3",
      "reveals": [
        "FRAC-7.10"
      ],
      "feedback": "Only the fraction after the ÷ flips. Which one is that?"
    },
    "FRAC-8.03/m4": {
      "id": "FRAC-8.03/m4",
      "did": "changed 3 1/2 to 4/2 (whole + top over bottom), so the bracket became 4/2 - 5/4 = 3/4",
      "step": "FRAC-8.03/s1",
      "reveals": [
        "ROOT-mixed-numbers-to-improper-fractions"
      ],
      "feedback": "3 1/2 is 3 wholes and a half. How many halves is that? Multiply the whole by the bottom first."
    }
  },
  "templates": []
};
