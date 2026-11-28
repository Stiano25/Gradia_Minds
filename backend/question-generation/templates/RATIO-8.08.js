// RATIO-8.08: generated from concept-brain/lessons/RATIO-8.08.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-8.08",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-8.08/s1",
    "RATIO-8.08/s2",
    "RATIO-8.08/s3",
    "RATIO-8.08/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-8.08/s1",
      "text": "Write the known pair with labels: for example 5 kg ↔ KSh 600",
      "stepDown": "RATIO-8.04"
    },
    {
      "id": "RATIO-8.08/s2",
      "text": "Divide to find the value of **one** unit",
      "stepDown": "RATIO-8.04"
    },
    {
      "id": "RATIO-8.08/s3",
      "text": "Multiply the one-unit value by the number you want",
      "stepDown": "ROOT-multiplication-facts"
    },
    {
      "id": "RATIO-8.08/s4",
      "text": "Check: more in must give more out (both numbers grow together)",
      "stepDown": "stay (RATIO-8.08)"
    }
  ],
  "mistakes": {
    "RATIO-8.08/m1": {
      "id": "RATIO-8.08/m1",
      "did": "multiplied by 5/8 (treated it as indirect, flipped the fraction)",
      "step": "RATIO-8.08/s1",
      "reveals": [
        "RATIO-8.09"
      ],
      "feedback": "More sugar costs more. Is 375 more than 600?"
    },
    "RATIO-8.08/m2": {
      "id": "RATIO-8.08/m2",
      "did": "stopped after finding one kg",
      "step": "RATIO-8.08/s3",
      "reveals": [
        "RATIO-8.08"
      ],
      "feedback": "120 is the cost of 1 kg. You want 8 kg."
    },
    "RATIO-8.08/m3": {
      "id": "RATIO-8.08/m3",
      "did": "added the difference in kg (8 − 5 = 3) to the cost",
      "step": "RATIO-8.08/s3",
      "reveals": [
        "RATIO-8.04"
      ],
      "feedback": "3 more kg does not cost 3 more shillings. What does 1 kg cost?"
    },
    "RATIO-8.08/m4": {
      "id": "RATIO-8.08/m4",
      "did": "multiplied the total cost by 8",
      "step": "RATIO-8.08/s2",
      "reveals": [
        "RATIO-8.08"
      ],
      "feedback": "5 kg cost 600, so 8 kg cannot cost 4,800. Find the cost of 1 kg first."
    }
  },
  "templates": []
};
