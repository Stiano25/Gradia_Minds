// INT-9.01: generated from concept-brain/lessons/INT-9.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "INT-9.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "INT-9.01/s1",
    "INT-9.01/s2",
    "INT-9.01/s3",
    "INT-9.01/s4"
  ],
  "stepBoxes": [
    {
      "id": "INT-9.01/s1",
      "text": "Clear double signs: minus a negative becomes plus, minus a positive stays minus",
      "stepDown": "INT-8.04"
    },
    {
      "id": "INT-9.01/s2",
      "text": "Same signs: add the sizes and keep that sign",
      "stepDown": "INT-8.03"
    },
    {
      "id": "INT-9.01/s3",
      "text": "Different signs: take the smaller size away from the bigger size",
      "stepDown": "ROOT-whole-numbers-subtract"
    },
    {
      "id": "INT-9.01/s4",
      "text": "Give the answer the sign of the bigger size",
      "stepDown": "INT-8.03"
    }
  ],
  "mistakes": {
    "INT-9.01/m1": {
      "id": "INT-9.01/m1",
      "did": "read − (−3) as −3, so 4 − 9 − 3",
      "step": "INT-9.01/s1",
      "reveals": [
        "INT-8.04"
      ],
      "feedback": "Taking away a negative makes the answer go up. Is −8 lower than where 4 − 9 already is?"
    },
    "INT-9.01/m2": {
      "id": "INT-9.01/m2",
      "did": "added all the sizes, 4 + 9 + 3",
      "step": "INT-9.01/s3",
      "reveals": [
        "INT-8.03"
      ],
      "feedback": "4 and 9 have different signs. Add only when the signs match."
    },
    "INT-9.01/m3": {
      "id": "INT-9.01/m3",
      "did": "swapped 4 − 9 to 9 − 4 = 5, then took away 3",
      "step": "INT-9.01/s4",
      "reveals": [
        "INT-8.04"
      ],
      "feedback": "4 − 9: you owe more than you have. Is the result above zero?"
    },
    "INT-9.01/m4": {
      "id": "INT-9.01/m4",
      "did": "swapped 4 − 9 to 9 − 4 = 5, then added 3",
      "step": "INT-9.01/s4",
      "reveals": [
        "INT-8.04"
      ],
      "feedback": "The bigger size in 4 − 9 is 9, and it is the minus one. What sign does the answer get?"
    }
  },
  "templates": []
};
