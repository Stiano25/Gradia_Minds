// RATIO-8.06: generated from concept-brain/lessons/RATIO-8.06.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-8.06",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-8.06/s1",
    "RATIO-8.06/s2",
    "RATIO-8.06/s3",
    "RATIO-8.06/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-8.06/s1",
      "text": "Read the ratio as **new : old** (first number is the new amount, second is the old)",
      "stepDown": "RATIO-8.05"
    },
    {
      "id": "RATIO-8.06/s2",
      "text": "Write the multiplier as the fraction new/old",
      "stepDown": "ROOT-fractions-write-one-number-as-a-fraction-of-another"
    },
    {
      "id": "RATIO-8.06/s3",
      "text": "Multiply the quantity by that fraction",
      "stepDown": "FRAC-7.04"
    },
    {
      "id": "RATIO-8.06/s4",
      "text": "Check: an increase must give a bigger number, a decrease a smaller one",
      "stepDown": "stay (RATIO-8.06)"
    }
  ],
  "mistakes": {
    "RATIO-8.06/m1": {
      "id": "RATIO-8.06/m1",
      "did": "flipped the fraction (60 × 3/5)",
      "step": "RATIO-8.06/s2",
      "reveals": [
        "RATIO-8.06"
      ],
      "feedback": "It says increase. Is 36 bigger than 60? Put the new number on top."
    },
    "RATIO-8.06/m2": {
      "id": "RATIO-8.06/m2",
      "did": "shared 60 in the ratio 5 : 3 and took the first share (8.05 method)",
      "step": "RATIO-8.06/s1",
      "reveals": [
        "RATIO-8.05"
      ],
      "feedback": "Here the ratio compares new with old. 60 is not being shared out."
    },
    "RATIO-8.06/m3": {
      "id": "RATIO-8.06/m3",
      "did": "multiplied by 5 and forgot to divide by 3",
      "step": "RATIO-8.06/s3",
      "reveals": [
        "RATIO-8.06"
      ],
      "feedback": "5/3 means divide by 3 and multiply by 5. Is 300 a sensible increase of 60?"
    },
    "RATIO-8.06/m4": {
      "id": "RATIO-8.06/m4",
      "did": "divided by 3 and forgot to multiply by 5",
      "step": "RATIO-8.06/s3",
      "reveals": [
        "FRAC-7.04"
      ],
      "feedback": "20 is one part. The new amount has 5 parts."
    },
    "RATIO-8.06/m5": {
      "id": "RATIO-8.06/m5",
      "did": "gave the increase (100 − 60) instead of the new amount",
      "step": "RATIO-8.06/s4",
      "reveals": [
        "RATIO-8.06"
      ],
      "feedback": "40 is smaller than 60. The question asks for the new amount after the increase."
    }
  },
  "templates": []
};
