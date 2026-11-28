// WHL-7.11: generated from concept-brain/lessons/WHL-7.11.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.11",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.11/s1",
    "WHL-7.11/s2",
    "WHL-7.11/s3",
    "WHL-7.11/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.11/s1",
      "text": "Look at the last digit: is it even (0, 2, 4, 6, 8)?",
      "stepDown": "WHL-7.08"
    },
    {
      "id": "WHL-7.11/s2",
      "text": "Add all the digits to get the digit sum",
      "stepDown": "ROOT-add-several-digits"
    },
    {
      "id": "WHL-7.11/s3",
      "text": "Is the digit sum in the 3 times table?",
      "stepDown": "WHL-7.09"
    },
    {
      "id": "WHL-7.11/s4",
      "text": "Divisible by 6 only if both tests pass. State the verdict.",
      "stepDown": "stay (WHL-7.11)"
    }
  ],
  "mistakes": {
    "WHL-7.11/m1": {
      "id": "WHL-7.11/m1",
      "did": "used only the digit sum test (7 + 4 + 7 = 18) and skipped the even check",
      "step": "WHL-7.11/s1",
      "reveals": [
        "WHL-7.08"
      ],
      "feedback": "747 ends in 7. Is it even? 6 is in the 2 times table, so the number must be even."
    },
    "WHL-7.11/m2": {
      "id": "WHL-7.11/m2",
      "did": "picked the biggest even digit and never added the digits",
      "step": "WHL-7.11/s3",
      "reveals": [
        "WHL-7.09"
      ],
      "feedback": "748: add the digits, 7 + 4 + 8 = 19. Is 19 in the 3 times table?"
    },
    "WHL-7.11/m3": {
      "id": "WHL-7.11/m3",
      "did": "thought the last digit must be 6",
      "step": "WHL-7.11/s4",
      "reveals": [
        "WHL-7.11"
      ],
      "feedback": "The 6 times table ends in 6, 2, 8, 4, 0. Test for 2 and for 3 instead."
    },
    "WHL-7.11/m4": {
      "id": "WHL-7.11/m4",
      "did": "found the digit for the 3 test and forgot the even check",
      "step": "WHL-7.11/s1",
      "reveals": [
        "WHL-7.08"
      ],
      "feedback": "741 is odd. Is an odd number ever in the 6 times table?"
    },
    "WHL-7.11/m5": {
      "id": "WHL-7.11/m5",
      "did": "took 0 as even and 'divisible by everything' without adding digits",
      "step": "WHL-7.11/s2",
      "reveals": [
        "ROOT-add-several-digits"
      ],
      "feedback": "740: 7 + 4 + 0 = 11. Is 11 in the 3 times table?"
    }
  },
  "templates": []
};
