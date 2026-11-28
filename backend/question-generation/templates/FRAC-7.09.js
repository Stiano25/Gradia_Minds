// FRAC-7.09: generated from concept-brain/lessons/FRAC-7.09.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.09",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.09/s1",
    "FRAC-7.09/s2",
    "FRAC-7.09/s3",
    "FRAC-7.09/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.09/s1",
      "text": "Say it as \"how many pieces fit?\" and guess: more or less than the whole number?",
      "stepDown": "FRAC-7.08"
    },
    {
      "id": "FRAC-7.09/s2",
      "text": "Flip the fraction you divide by (the second one) and change ÷ to ×",
      "stepDown": "FRAC-7.07"
    },
    {
      "id": "FRAC-7.09/s3",
      "text": "Multiply the whole number by the new top, then divide by the new bottom",
      "stepDown": "FRAC-7.04"
    },
    {
      "id": "FRAC-7.09/s4",
      "text": "Sense-check: dividing by a fraction less than 1 gives a bigger answer",
      "stepDown": "stay (FRAC-7.09)"
    }
  ],
  "mistakes": {
    "FRAC-7.09/m1": {
      "id": "FRAC-7.09/m1",
      "did": "did not flip: 6 × 2/3",
      "step": "FRAC-7.09/s2",
      "reveals": [
        "FRAC-7.09"
      ],
      "feedback": "4 is smaller than 6. Pieces smaller than 1 fit more than 6 times. Flip the 2/3."
    },
    "FRAC-7.09/m2": {
      "id": "FRAC-7.09/m2",
      "did": "flipped the wrong one: 1/6 × 2/3",
      "step": "FRAC-7.09/s2",
      "reveals": [
        "FRAC-7.07"
      ],
      "feedback": "1/9 is tiny. How many pieces of 2/3 fit into 6? Flip the fraction, not the 6."
    },
    "FRAC-7.09/m3": {
      "id": "FRAC-7.09/m3",
      "did": "flipped both: 1/6 × 3/2",
      "step": "FRAC-7.09/s2",
      "reveals": [
        "FRAC-7.07"
      ],
      "feedback": "Only the second number is flipped. The 6 stays as it is."
    },
    "FRAC-7.09/m4": {
      "id": "FRAC-7.09/m4",
      "did": "divided 6 by the top number 2 and ignored the bottom",
      "step": "FRAC-7.09/s3",
      "reveals": [
        "FRAC-7.04"
      ],
      "feedback": "6 ÷ 2 ignores the 3. Each whole holds 3 thirds. What does that do to the answer?"
    }
  },
  "templates": []
};
