// DEC-8.03: generated from concept-brain/lessons/DEC-8.03.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-8.03",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-8.03/s1",
    "DEC-8.03/s2",
    "DEC-8.03/s3",
    "DEC-8.03/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-8.03/s1",
      "text": "Write x = the decimal and count the digits in the repeating block",
      "stepDown": "DEC-8.02"
    },
    {
      "id": "DEC-8.03/s2",
      "text": "Multiply x by 10 (one-digit block) or 100 (two-digit block) so the repeats line up. If digits come before the repeat, first multiply so the repeat starts just after the point",
      "stepDown": "DEC-7.01"
    },
    {
      "id": "DEC-8.03/s3",
      "text": "Subtract the smaller line from the bigger line: the endless tail cancels",
      "stepDown": "ROOT-decimals-add-and-subtract"
    },
    {
      "id": "DEC-8.03/s4",
      "text": "Solve for x and simplify",
      "stepDown": "LINEQ-7.02"
    }
  ],
  "mistakes": {
    "DEC-8.03/m1": {
      "id": "DEC-8.03/m1",
      "did": "treated 0.(45) as 45/100 and simplified",
      "step": "DEC-8.03/s2",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "45/100 is exactly 0.45 and stops. 0.(45) goes on, so it is bigger. Multiply by 100 and subtract."
    },
    "DEC-8.03/m2": {
      "id": "DEC-8.03/m2",
      "did": "divided by 9 instead of 99 (one nine for a two-digit block)",
      "step": "DEC-8.03/s2",
      "reveals": [
        "DEC-8.03"
      ],
      "feedback": "5 is bigger than 1, but 0.(45) is less than 1. Two digits repeat, so multiply by 100, not 10."
    },
    "DEC-8.03/m3": {
      "id": "DEC-8.03/m3",
      "did": "used three nines (999) for a two-digit block",
      "step": "DEC-8.03/s3",
      "reveals": [
        "DEC-8.03"
      ],
      "feedback": "100x − x = 99x. How many x are left?"
    },
    "DEC-8.03/m4": {
      "id": "DEC-8.03/m4",
      "did": "stopped before simplifying",
      "step": "DEC-8.03/s4",
      "reveals": [
        "ROOT-fractions-simplify-fractions"
      ],
      "feedback": "That is the right fraction. Divide the top and bottom by 9."
    },
    "DEC-8.03/m5": {
      "id": "DEC-8.03/m5",
      "did": "turned the fraction upside down (99 ÷ 45)",
      "step": "DEC-8.03/s4",
      "reveals": [
        "LINEQ-7.02"
      ],
      "feedback": "11/5 is more than 1. In 99x = 45, x is 45 ÷ 99."
    },
    "DEC-8.03/m6": {
      "id": "DEC-8.03/m6",
      "did": "thought only the 5 repeats (read the number as 0.4(5))",
      "step": "DEC-8.03/s1",
      "reveals": [
        "DEC-8.02"
      ],
      "feedback": "Look at the pattern again: 45, 45, 45. Which digits repeat together?"
    }
  },
  "templates": []
};
