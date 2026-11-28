// RATIO-8.03: generated from concept-brain/lessons/RATIO-8.03.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-8.03",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-8.03/s1",
    "RATIO-8.03/s2",
    "RATIO-8.03/s3",
    "RATIO-8.03/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-8.03/s1",
      "text": "Write each ratio as a fraction: first part over second part, the same way round every time",
      "stepDown": "ROOT-fractions-write-one-number-as-a-fraction-of-another"
    },
    {
      "id": "RATIO-8.03/s2",
      "text": "Give all the fractions the same bottom number (use the LCM of the bottoms)",
      "stepDown": "FRAC-7.01"
    },
    {
      "id": "RATIO-8.03/s3",
      "text": "Compare the top numbers: the bigger top is the bigger ratio",
      "stepDown": "FRAC-7.01"
    },
    {
      "id": "RATIO-8.03/s4",
      "text": "Write the original ratios in the order the question asks (smallest first or biggest first)",
      "stepDown": "stay (RATIO-8.03)"
    }
  ],
  "mistakes": {
    "RATIO-8.03/m1": {
      "id": "RATIO-8.03/m1",
      "did": "ordered by the first number only",
      "step": "RATIO-8.03/s2",
      "reveals": [
        "FRAC-7.01"
      ],
      "feedback": "Bigger numbers do not mean a bigger ratio. Put all three over 84 and compare."
    },
    "RATIO-8.03/m2": {
      "id": "RATIO-8.03/m2",
      "did": "ordered by the second number only",
      "step": "RATIO-8.03/s2",
      "reveals": [
        "FRAC-7.01"
      ],
      "feedback": "4 : 7 has the biggest second number, but 4/7 is smaller than 3/4. Same bottom first."
    },
    "RATIO-8.03/m3": {
      "id": "RATIO-8.03/m3",
      "did": "found the right order but listed biggest first",
      "step": "RATIO-8.03/s4",
      "reveals": [
        "RATIO-8.03"
      ],
      "feedback": "The question says smallest first. Read it again."
    },
    "RATIO-8.03/m4": {
      "id": "RATIO-8.03/m4",
      "did": "wrote 3 : 4 as 4/3 but the others the right way up",
      "step": "RATIO-8.03/s1",
      "reveals": [
        "ROOT-fractions-write-one-number-as-a-fraction-of-another"
      ],
      "feedback": "3 : 4 is 3/4, not 4/3. Write every ratio as first over second."
    }
  },
  "templates": []
};
