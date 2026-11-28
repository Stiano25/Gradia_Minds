// RATIO-8.02: generated from concept-brain/lessons/RATIO-8.02.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-8.02",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-8.02/s1",
    "RATIO-8.02/s2",
    "RATIO-8.02/s3",
    "RATIO-8.02/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-8.02/s1",
      "text": "Ratio to fraction: add the ratio numbers to get the total parts",
      "stepDown": "ROOT-add-whole-numbers"
    },
    {
      "id": "RATIO-8.02/s2",
      "text": "Put the part you want over the total parts",
      "stepDown": "ROOT-fractions-write-one-number-as-a-fraction-of-another"
    },
    {
      "id": "RATIO-8.02/s3",
      "text": "Fraction to ratio: subtract the top from the bottom to find the rest, then write part : rest",
      "stepDown": "ROOT-fractions-subtract-from-1"
    },
    {
      "id": "RATIO-8.02/s4",
      "text": "Simplify the fraction or the ratio",
      "stepDown": "RATIO-8.01"
    }
  ],
  "mistakes": {
    "RATIO-8.02/m1": {
      "id": "RATIO-8.02/m1",
      "did": "wrote girls over boys instead of over the whole class",
      "step": "RATIO-8.02/s2",
      "reveals": [
        "ROOT-fractions-write-one-number-as-a-fraction-of-another"
      ],
      "feedback": "5/3 is more than 1 whole. Girls cannot be more than the whole class. How many parts is the whole class?"
    },
    "RATIO-8.02/m2": {
      "id": "RATIO-8.02/m2",
      "did": "picked the boys' part instead of the girls' part",
      "step": "RATIO-8.02/s2",
      "reveals": [
        "RATIO-8.02"
      ],
      "feedback": "3 is the boys' part. Which number belongs to girls?"
    },
    "RATIO-8.02/m3": {
      "id": "RATIO-8.02/m3",
      "did": "forgot to add the parts, used the other part as the bottom",
      "step": "RATIO-8.02/s1",
      "reveals": [
        "ROOT-add-whole-numbers"
      ],
      "feedback": "The class is boys and girls together. Add 3 + 5 first."
    },
    "RATIO-8.02/m4": {
      "id": "RATIO-8.02/m4",
      "did": "put the whole on top",
      "step": "RATIO-8.02/s2",
      "reveals": [
        "ROOT-fractions-write-one-number-as-a-fraction-of-another"
      ],
      "feedback": "The part goes on top and the whole on the bottom. Girls are less than the whole class."
    }
  },
  "templates": []
};
