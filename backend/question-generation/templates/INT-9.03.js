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
      "did": "divided the smaller size by the bigger, 7 ÷ 56",
      "step": "INT-9.03/s1",
      "reveals": [
        "ROOT-whole-numbers-divide"
      ],
      "feedback": "How many 7s fit into 56? Divide the bigger size by the smaller."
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
      "did": "added the two numbers",
      "step": "INT-9.03/s1",
      "reveals": [
        "INT-9.01"
      ],
      "feedback": "Divide means how many 7s are in 56. Adding makes it bigger than 56."
    }
  },
  "templates": []
};
