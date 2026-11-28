// WHL-7.06: generated from concept-brain/lessons/WHL-7.06.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.06",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.06/s1",
    "WHL-7.06/s2",
    "WHL-7.06/s3",
    "WHL-7.06/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.06/s1",
      "text": "Look at the ones digit only. Ignore every other digit.",
      "stepDown": "ROOT-skip-counting-in-2s"
    },
    {
      "id": "WHL-7.06/s2",
      "text": "Ones digit 0, 2, 4, 6 or 8 means even. Ones digit 1, 3, 5, 7 or 9 means odd.",
      "stepDown": "ROOT-skip-counting-in-2s"
    },
    {
      "id": "WHL-7.06/s3",
      "text": "For sums and products use the rules: even + even = even, odd + odd = even, odd + even = odd, odd × odd = odd, anything × even = even.",
      "stepDown": "stay (WHL-7.06)"
    },
    {
      "id": "WHL-7.06/s4",
      "text": "To get the next even number: add 1 to an odd number, add 2 to an even number. Then check the ones digit of your answer.",
      "stepDown": "stay (WHL-7.06)"
    }
  ],
  "mistakes": {
    "WHL-7.06/m1": {
      "id": "WHL-7.06/m1",
      "did": "added 2 to the odd number, as in skip counting",
      "step": "WHL-7.06/s4",
      "reveals": [
        "WHL-7.06",
        "ROOT-skip-counting-in-2s"
      ],
      "feedback": "Adding 2 to an odd number gives another odd number. Check the ones digit of 4 839: is it even?"
    },
    "WHL-7.06/m2": {
      "id": "WHL-7.06/m2",
      "did": "went to the even number below, not after",
      "step": "WHL-7.06/s4",
      "reveals": [
        "WHL-7.06"
      ],
      "feedback": "4 836 comes before 4 837. 'After' means bigger. Which even number is bigger?"
    },
    "WHL-7.06/m3": {
      "id": "WHL-7.06/m3",
      "did": "thought only numbers ending in 0 are even",
      "step": "WHL-7.06/s2",
      "reveals": [
        "WHL-7.06",
        "ROOT-skip-counting-in-2s"
      ],
      "feedback": "Does 4 838 end in 0, 2, 4, 6 or 8? Then it is even, and it comes sooner."
    },
    "WHL-7.06/m4": {
      "id": "WHL-7.06/m4",
      "did": "halved the number instead of looking at the ones digit",
      "step": "WHL-7.06/s1",
      "reveals": [
        "WHL-7.06"
      ],
      "feedback": "You only need the ones digit. Which digit is in the ones place of 4 837?"
    }
  },
  "templates": []
};
