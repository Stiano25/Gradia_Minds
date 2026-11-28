// FRAC-7.12: generated from concept-brain/lessons/FRAC-7.12.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.12",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.12/s1",
    "FRAC-7.12/s2",
    "FRAC-7.12/s3",
    "FRAC-7.12/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.12/s1",
      "text": "Find the common difference: later term minus earlier term",
      "stepDown": "FRAC-7.03"
    },
    {
      "id": "FRAC-7.12/s2",
      "text": "Check the same difference works for the next pair",
      "stepDown": "stay (FRAC-7.12)"
    },
    {
      "id": "FRAC-7.12/s3",
      "text": "Add the difference to the last term (subtract it if the terms go down)",
      "stepDown": "FRAC-7.02"
    },
    {
      "id": "FRAC-7.12/s4",
      "text": "Simplify; turn improper into mixed",
      "stepDown": "ROOT-mixed-numbers-to-improper-fractions"
    }
  ],
  "mistakes": {
    "FRAC-7.12/m1": {
      "id": "FRAC-7.12/m1",
      "did": "subtracted tops and bottoms separately, (5-1)/(6-2) = 1, then added 1",
      "step": "FRAC-7.12/s1",
      "reveals": [
        "FRAC-7.03"
      ],
      "feedback": "The terms are about 1, so adding 1 jumps too far. Put 1/2 and 5/6 over the same bottom first."
    },
    "FRAC-7.12/m2": {
      "id": "FRAC-7.12/m2",
      "did": "added the first term 1/2 instead of the difference",
      "step": "FRAC-7.12/s3",
      "reveals": [
        "FRAC-7.12"
      ],
      "feedback": "You add the same jump each time. What is the jump from 1/2 to 5/6?"
    },
    "FRAC-7.12/m3": {
      "id": "FRAC-7.12/m3",
      "did": "treated it as a multiplying sequence: 5/6 ÷ 1/2 = 5/3, then 7/6 × 5/3",
      "step": "FRAC-7.12/s1",
      "reveals": [
        "FRAC-7.12"
      ],
      "feedback": "Check: is 7/6 = 5/6 × 5/3? Look at what is added each time, not multiplied."
    },
    "FRAC-7.12/m4": {
      "id": "FRAC-7.12/m4",
      "did": "subtracted the difference instead of adding (went backwards)",
      "step": "FRAC-7.12/s3",
      "reveals": [
        "FRAC-7.12"
      ],
      "feedback": "The terms are going up. Should the 4th term be smaller than 7/6?"
    },
    "FRAC-7.12/m5": {
      "id": "FRAC-7.12/m5",
      "did": "found the difference as 4/6 = 2/3 (subtracted the tops, forgot to rewrite 1/2 as 3/6)",
      "step": "FRAC-7.12/s1",
      "reveals": [
        "FRAC-7.03"
      ],
      "feedback": "1/2 is not 1/6. How many sixths is 1/2?"
    }
  },
  "templates": []
};
