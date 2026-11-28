// FRAC-7.04: generated from concept-brain/lessons/FRAC-7.04.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.04",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.04/s1",
    "FRAC-7.04/s2",
    "FRAC-7.04/s3",
    "FRAC-7.04/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.04/s1",
      "text": "Read \"whole × fraction\" as that many lots of the fraction (repeated adding)",
      "stepDown": "ROOT-fraction-of-a-quantity"
    },
    {
      "id": "FRAC-7.04/s2",
      "text": "Multiply the top by the whole number. Keep the bottom.",
      "stepDown": "stay (FRAC-7.04)"
    },
    {
      "id": "FRAC-7.04/s3",
      "text": "Simplify (cancel common factors)",
      "stepDown": "ROOT-fractions-simplify-fractions"
    },
    {
      "id": "FRAC-7.04/s4",
      "text": "If the top is bigger than the bottom, write it as a mixed number",
      "stepDown": "ROOT-mixed-numbers-to-improper-fractions"
    }
  ],
  "mistakes": {
    "FRAC-7.04/m1": {
      "id": "FRAC-7.04/m1",
      "did": "multiplied the top and the bottom by 4",
      "step": "FRAC-7.04/s2",
      "reveals": [
        "FRAC-7.04"
      ],
      "feedback": "12/32 is just 3/8 in different clothes. Four lots must be bigger than one lot. Does the size of the piece change?"
    },
    "FRAC-7.04/m2": {
      "id": "FRAC-7.04/m2",
      "did": "multiplied only the bottom",
      "step": "FRAC-7.04/s2",
      "reveals": [
        "FRAC-7.04"
      ],
      "feedback": "3/32 is smaller than 3/8. Four lots cannot be less than one lot. What happens to the number of pieces?"
    },
    "FRAC-7.04/m3": {
      "id": "FRAC-7.04/m3",
      "did": "added the whole number to the top (3 + 4)",
      "step": "FRAC-7.04/s1",
      "reveals": [
        "ROOT-fraction-of-a-quantity"
      ],
      "feedback": "3/8 is almost a half. Four halves make about 2. Is 7/8 close to that?"
    },
    "FRAC-7.04/m4": {
      "id": "FRAC-7.04/m4",
      "did": "put the 4 beside the fraction as a mixed number",
      "step": "FRAC-7.04/s1",
      "reveals": [
        "ROOT-fraction-of-a-quantity"
      ],
      "feedback": "4 3/8 is 4 plus 3/8. The question says 4 times 3/8. Write it as 3/8 + 3/8 + 3/8 + 3/8."
    }
  },
  "templates": []
};
