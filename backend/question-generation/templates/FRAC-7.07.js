// FRAC-7.07: generated from concept-brain/lessons/FRAC-7.07.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.07",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.07/s1",
    "FRAC-7.07/s2",
    "FRAC-7.07/s3",
    "FRAC-7.07/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.07/s1",
      "text": "Swap the top and the bottom",
      "stepDown": "FRAC-7.05"
    },
    {
      "id": "FRAC-7.07/s2",
      "text": "For a whole number, write it over 1 first, then swap",
      "stepDown": "ROOT-fraction-of-a-quantity"
    },
    {
      "id": "FRAC-7.07/s3",
      "text": "Check: the number times its reciprocal must be 1",
      "stepDown": "FRAC-7.05"
    },
    {
      "id": "FRAC-7.07/s4",
      "text": "A reciprocal of 1/n is the whole number n",
      "stepDown": "stay (FRAC-7.07)"
    }
  ],
  "mistakes": {
    "FRAC-7.07/m1": {
      "id": "FRAC-7.07/m1",
      "did": "did not flip (wrote the same fraction)",
      "step": "FRAC-7.07/s1",
      "reveals": [
        "FRAC-7.07"
      ],
      "feedback": "Multiply 3/8 by 3/8. Do you get 1? Swap the top and bottom."
    },
    "FRAC-7.07/m2": {
      "id": "FRAC-7.07/m2",
      "did": "took 1 minus the fraction (the other part of a whole)",
      "step": "FRAC-7.07/s3",
      "reveals": [
        "FRAC-7.07"
      ],
      "feedback": "Multiply 3/8 by 5/8. Is it 1? A reciprocal is not 'what is left'."
    },
    "FRAC-7.07/m3": {
      "id": "FRAC-7.07/m3",
      "did": "changed the sign (confused reciprocal with opposite)",
      "step": "FRAC-7.07/s3",
      "reveals": [
        "FRAC-7.07"
      ],
      "feedback": "A reciprocal keeps the sign. Which number times 3/8 gives 1?"
    },
    "FRAC-7.07/m4": {
      "id": "FRAC-7.07/m4",
      "did": "put 1 over the top only",
      "step": "FRAC-7.07/s1",
      "reveals": [
        "FRAC-7.05"
      ],
      "feedback": "Check: 3/8 × 1/3 = 3/24, not 1. Swap both numbers."
    }
  },
  "templates": []
};
