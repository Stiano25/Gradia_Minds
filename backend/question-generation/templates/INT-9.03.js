// INT-9.03: generated from concept-brain/lessons/INT-9.03.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "INT-9.03",
  "pending": true,
  "source": "lesson",
  "steps": [
    "INT-9.03/s1",
    "INT-9.03/s2",
    "INT-9.03/s3"
  ],
  "stepBoxes": [
    {
      "id": "INT-9.03/s1",
      "text": "Divide the sizes, ignoring the signs (bigger size ÷ smaller size)",
      "stepDown": "ROOT-whole-numbers-divide"
    },
    {
      "id": "INT-9.03/s2",
      "text": "Decide the sign: same signs give +, different signs give −",
      "stepDown": "INT-9.02"
    },
    {
      "id": "INT-9.03/s3",
      "text": "Multiply your answer by the divisor; you must get the first number back",
      "stepDown": "INT-9.02"
    }
  ],
  "mistakes": {
    "INT-9.03/m1": {
      "id": "INT-9.03/m1",
      "did": "two negatives stay negative",
      "step": "INT-9.03/s2",
      "reveals": [
        "INT-9.02"
      ],
      "feedback": "Multiply back: (−8) × (−7) = 56, not −56. What sign makes it work?"
    },
    "INT-9.03/m2": {
      "id": "INT-9.03/m2",
      "did": "took the sizes away, 56 − 7, instead of dividing",
      "step": "INT-9.03/s1",
      "reveals": [
        "ROOT-whole-numbers-divide"
      ],
      "feedback": "Divide asks how many 7s fit into 56. Check: 49 × 7 is far more than 56."
    },
    "INT-9.03/m3": {
      "id": "INT-9.03/m3",
      "did": "multiplied instead of dividing",
      "step": "INT-9.03/s1",
      "reveals": [
        "INT-9.02"
      ],
      "feedback": "The question says divide. Check: 392 × (−7) is far bigger than −56."
    },
    "INT-9.03/m4": {
      "id": "INT-9.03/m4",
      "did": "worked out (−56) − (−7) by mixing up the signs",
      "step": "INT-9.03/s1",
      "reveals": [
        "INT-9.01"
      ],
      "feedback": "Divide means how many 7s are in 56. Subtracting does not answer that. Multiply back to check."
    }
  },
  "templates": []
};
