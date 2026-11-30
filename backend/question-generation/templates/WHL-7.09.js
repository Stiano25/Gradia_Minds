// WHL-7.09: generated from concept-brain/lessons/WHL-7.09.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.09",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.09/s1",
    "WHL-7.09/s2",
    "WHL-7.09/s3",
    "WHL-7.09/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.09/s1",
      "text": "Add all the digits of the number (the digit sum).",
      "stepDown": "ROOT-add-several-digits"
    },
    {
      "id": "WHL-7.09/s2",
      "text": "Divisible by 3 if the digit sum is in the 3 times table (3, 6, 9, 12, 15, 18 ...).",
      "stepDown": "ROOT-multiplication-facts"
    },
    {
      "id": "WHL-7.09/s3",
      "text": "Divisible by 9 only if the digit sum is in the 9 times table (9, 18, 27 ...). A number can pass 3 and fail 9.",
      "stepDown": "stay (WHL-7.09)"
    },
    {
      "id": "WHL-7.09/s4",
      "text": "For a missing digit: work out the digit sum you need, then subtract the digits you can see.",
      "stepDown": "stay (WHL-7.09)"
    }
  ],
  "mistakes": {
    "WHL-7.09/m1": {
      "id": "WHL-7.09/m1",
      "did": "used the 3 test (digit sum 12) for the 9 question",
      "step": "WHL-7.09/s3",
      "reveals": [
        "WHL-7.09",
        "ROOT-multiplication-facts"
      ],
      "feedback": "12 is in the 3 table but not the 9 table. For 9 you need 9, 18, 27 ..."
    },
    "WHL-7.09/m2": {
      "id": "WHL-7.09/m2",
      "did": "thought the missing digit must be 9 because the number is divisible by 9",
      "step": "WHL-7.09/s4",
      "reveals": [
        "WHL-7.09"
      ],
      "feedback": "Add the digits of 479: is it in the 9 table? The digit sum is what matters."
    },
    "WHL-7.09/m3": {
      "id": "WHL-7.09/m3",
      "did": "typed the digit sum needed, not the missing digit",
      "step": "WHL-7.09/s4",
      "reveals": [
        "WHL-7.09",
        "ROOT-add-several-digits"
      ],
      "feedback": "18 is the target for all the digits together. What do you add to 4 + 7 to get 18?"
    },
    "WHL-7.09/m4": {
      "id": "WHL-7.09/m4",
      "did": "took 9 away from the digit sum (11 − 9)",
      "step": "WHL-7.09/s4",
      "reveals": [
        "WHL-7.09",
        "ROOT-add-several-digits"
      ],
      "feedback": "Add the digits of 472. Do you reach 18?"
    }
  },
  "templates": []
};
