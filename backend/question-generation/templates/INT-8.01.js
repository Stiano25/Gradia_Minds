// INT-8.01: generated from concept-brain/lessons/INT-8.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "INT-8.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "INT-8.01/s1",
    "INT-8.01/s2",
    "INT-8.01/s3"
  ],
  "stepBoxes": [
    {
      "id": "INT-8.01/s1",
      "text": "Name the zero point of the situation (ground floor, 0 °C, \"no money, no debt\")",
      "stepDown": "stay (INT-8.01)"
    },
    {
      "id": "INT-8.01/s2",
      "text": "Find the size: how far from zero? (subtract if two amounts are given)",
      "stepDown": "ROOT-whole-number-line-and-subtraction"
    },
    {
      "id": "INT-8.01/s3",
      "text": "Above zero or below zero? Write + (or nothing) for above, − for below",
      "stepDown": "stay (INT-8.01)"
    }
  ],
  "mistakes": {
    "INT-8.01/m1": {
      "id": "INT-8.01/m1",
      "did": "found the size but left off the minus sign",
      "step": "INT-8.01/s3",
      "reveals": [
        "INT-8.01"
      ],
      "feedback": "Does Amina have more than she owes, or less? Which side of zero is that?"
    },
    "INT-8.01/m2": {
      "id": "INT-8.01/m2",
      "did": "added the two amounts instead of finding the gap",
      "step": "INT-8.01/s2",
      "reveals": [
        "ROOT-whole-number-line-and-subtraction"
      ],
      "feedback": "Her KSh 200 pays back part of the debt. How much is left to pay?"
    },
    "INT-8.01/m3": {
      "id": "INT-8.01/m3",
      "did": "added the amounts, then put a minus on the total",
      "step": "INT-8.01/s2",
      "reveals": [
        "ROOT-whole-number-line-and-subtraction"
      ],
      "feedback": "Her KSh 200 is not extra debt. It cancels part of it."
    },
    "INT-8.01/m4": {
      "id": "INT-8.01/m4",
      "did": "used only the debt and forgot the money she has",
      "step": "INT-8.01/s2",
      "reveals": [
        "INT-8.01"
      ],
      "feedback": "She has KSh 200 too. Use both amounts."
    },
    "INT-8.01/m5": {
      "id": "INT-8.01/m5",
      "did": "used only the money she has and forgot the debt",
      "step": "INT-8.01/s1",
      "reveals": [
        "INT-8.01"
      ],
      "feedback": "Zero means no money and no debt. Where is she compared with that?"
    }
  },
  "templates": []
};
