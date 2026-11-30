// WHL-7.12: generated from concept-brain/lessons/WHL-7.12.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.12",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.12/s1",
    "WHL-7.12/s2",
    "WHL-7.12/s3",
    "WHL-7.12/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.12/s1",
      "text": "Mark the digits as plus, minus, plus, minus ... from the left",
      "stepDown": "stay (WHL-7.12)"
    },
    {
      "id": "WHL-7.12/s2",
      "text": "Add the plus digits. Add the minus digits.",
      "stepDown": "ROOT-add-several-digits"
    },
    {
      "id": "WHL-7.12/s3",
      "text": "Subtract the two totals",
      "stepDown": "ROOT-add-and-subtract-whole-numbers"
    },
    {
      "id": "WHL-7.12/s4",
      "text": "Is the result 0 or a multiple of 11 (11, 22, -11 ...)? State the verdict.",
      "stepDown": "WHL-7.09"
    }
  ],
  "mistakes": {
    "WHL-7.12/m1": {
      "id": "WHL-7.12/m1",
      "did": "added all the digits and looked for 22 (7 + 8 + 2 + 5 = 22)",
      "step": "WHL-7.12/s1",
      "reveals": [
        "WHL-7.09"
      ],
      "feedback": "That is the digit sum test. For 11 the digits take turns: 7 − d + 2 − 5."
    },
    "WHL-7.12/m2": {
      "id": "WHL-7.12/m2",
      "did": "paired the digits as 7 + d = 2 + 5",
      "step": "WHL-7.12/s1",
      "reveals": [
        "WHL-7.12"
      ],
      "feedback": "Alternate: the first and third digits go together, the second and fourth go together."
    },
    "WHL-7.12/m3": {
      "id": "WHL-7.12/m3",
      "did": "used the test for 3 (7 + 1 + 2 + 5 = 15)",
      "step": "WHL-7.12/s4",
      "reveals": [
        "WHL-7.09"
      ],
      "feedback": "15 is for the 3 times table. For 11, subtract the two totals."
    },
    "WHL-7.12/m4": {
      "id": "WHL-7.12/m4",
      "did": "stopped after adding the plus digits (7 + 2 = 9)",
      "step": "WHL-7.12/s3",
      "reveals": [
        "ROOT-add-and-subtract-whole-numbers"
      ],
      "feedback": "9 is only one total. Subtract the minus digits, d + 5."
    }
  },
  "templates": []
};
