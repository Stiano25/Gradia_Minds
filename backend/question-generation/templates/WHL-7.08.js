// WHL-7.08: generated from concept-brain/lessons/WHL-7.08.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.08",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.08/s1",
    "WHL-7.08/s2",
    "WHL-7.08/s3",
    "WHL-7.08/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.08/s1",
      "text": "Look at the ones digit only.",
      "stepDown": "WHL-7.06"
    },
    {
      "id": "WHL-7.08/s2",
      "text": "Divisible by 2: the ones digit is 0, 2, 4, 6 or 8.",
      "stepDown": "WHL-7.06"
    },
    {
      "id": "WHL-7.08/s3",
      "text": "Divisible by 5: the ones digit is 0 or 5. Divisible by 10: the ones digit is 0.",
      "stepDown": "stay (WHL-7.08)"
    },
    {
      "id": "WHL-7.08/s4",
      "text": "For \"smallest number bigger than n\" start at n + 1 and move up (for \"largest smaller than\" start at n - 1 and move down), and stop at the first number that passes the test.",
      "stepDown": "stay (WHL-7.08)"
    }
  ],
  "mistakes": {
    "WHL-7.08/m1": {
      "id": "WHL-7.08/m1",
      "did": "thought a number divisible by 5 must end in 0, so mixed 5 with 10",
      "step": "WHL-7.08/s3",
      "reveals": [
        "WHL-7.08"
      ],
      "feedback": "3 865 ends in 5 and 5 passes the test for 5. Is there a smaller one that works?"
    },
    "WHL-7.08/m2": {
      "id": "WHL-7.08/m2",
      "did": "took the next even number, using the test for 2",
      "step": "WHL-7.08/s2",
      "reveals": [
        "WHL-7.08",
        "WHL-7.06"
      ],
      "feedback": "3 864 ends in 4. Does 5 go into it exactly? Check 3 864 ÷ 5."
    },
    "WHL-7.08/m3": {
      "id": "WHL-7.08/m3",
      "did": "added 5 to the number",
      "step": "WHL-7.08/s3",
      "reveals": [
        "WHL-7.08"
      ],
      "feedback": "Adding 5 does not keep you on the 5 table. Look for a 0 or 5 at the end."
    },
    "WHL-7.08/m4": {
      "id": "WHL-7.08/m4",
      "did": "went down to a number ending in 0",
      "step": "WHL-7.08/s4",
      "reveals": [
        "WHL-7.08"
      ],
      "feedback": "3 860 is smaller than 3 862. The question asks for bigger."
    }
  },
  "templates": []
};
