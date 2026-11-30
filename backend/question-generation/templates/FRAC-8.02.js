// FRAC-8.02: generated from concept-brain/lessons/FRAC-8.02.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-8.02",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-8.02/s1",
    "FRAC-8.02/s2",
    "FRAC-8.02/s3",
    "FRAC-8.02/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-8.02/s1",
      "text": "Spot the × and ÷ parts and do them before any + or -",
      "stepDown": "stay (FRAC-8.02)"
    },
    {
      "id": "FRAC-8.02/s2",
      "text": "Work each × or ÷ part: multiply across, or flip the second fraction to divide",
      "stepDown": "FRAC-7.10"
    },
    {
      "id": "FRAC-8.02/s3",
      "text": "Then add and subtract left to right, using a common denominator",
      "stepDown": "FRAC-7.02"
    },
    {
      "id": "FRAC-8.02/s4",
      "text": "Simplify; turn improper into mixed",
      "stepDown": "ROOT-mixed-numbers-to-improper-fractions"
    }
  ],
  "mistakes": {
    "FRAC-8.02/m1": {
      "id": "FRAC-8.02/m1",
      "did": "worked left to right: (2/3 + 1/2) × 3/4",
      "step": "FRAC-8.02/s1",
      "reveals": [
        "FRAC-8.02"
      ],
      "feedback": "Multiply goes before add. Which part of the sum is the multiplication?"
    },
    "FRAC-8.02/m2": {
      "id": "FRAC-8.02/m2",
      "did": "worked 1/2 × 3/4 correctly, then added 2/3 + 3/8 by adding tops and adding bottoms",
      "step": "FRAC-8.02/s3",
      "reveals": [
        "FRAC-7.02"
      ],
      "feedback": "Is 5/11 more than 2/3? Adding can't make a number smaller. Use a common bottom."
    },
    "FRAC-8.02/m3": {
      "id": "FRAC-8.02/m3",
      "did": "flipped the wrong way: did 3/4 ÷ 1/2 instead of 1/2 × 3/4",
      "step": "FRAC-8.02/s2",
      "reveals": [
        "FRAC-7.05"
      ],
      "feedback": "The sign is ×, so there is nothing to flip. Just multiply the tops and the bottoms."
    },
    "FRAC-8.02/m4": {
      "id": "FRAC-8.02/m4",
      "did": "multiplied 1/2 × 3/4 and stopped, forgetting to add 2/3",
      "step": "FRAC-8.02/s3",
      "reveals": [
        "FRAC-8.02"
      ],
      "feedback": "You did the first step. What is still left in the sum?"
    }
  },
  "templates": []
};
