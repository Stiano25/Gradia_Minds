// WHL-7.07: generated from concept-brain/lessons/WHL-7.07.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.07",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.07/s1",
    "WHL-7.07/s2",
    "WHL-7.07/s3",
    "WHL-7.07/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.07/s1",
      "text": "Rule out the easy ones: an even number bigger than 2 is composite.",
      "stepDown": "WHL-7.06"
    },
    {
      "id": "WHL-7.07/s2",
      "text": "Test the number with the primes 2, 3, 5, 7 ... one at a time. Stop when the prime times itself is bigger than the number. If one divides exactly, the number is composite.",
      "stepDown": "ROOT-factors-of-a-number"
    },
    {
      "id": "WHL-7.07/s3",
      "text": "If none divides, it is prime. Remember: 1 is neither prime nor composite, and 2 is the only even prime.",
      "stepDown": "stay (WHL-7.07)"
    },
    {
      "id": "WHL-7.07/s4",
      "text": "For \"smallest prime bigger than n\": start at n + 1, move up one number at a time, test each with the steps above, and stop at the first prime.",
      "stepDown": "stay (WHL-7.07)"
    }
  ],
  "mistakes": {
    "WHL-7.07/m1": {
      "id": "WHL-7.07/m1",
      "did": "thought 91 looks prime because it is odd and not in the 2, 3 or 5 tables",
      "step": "WHL-7.07/s2",
      "reveals": [
        "WHL-7.07",
        "ROOT-factors-of-a-number"
      ],
      "feedback": "Try 7 × 13. Did you test 7?"
    },
    "WHL-7.07/m2": {
      "id": "WHL-7.07/m2",
      "did": "took the next odd number as prime",
      "step": "WHL-7.07/s2",
      "reveals": [
        "WHL-7.07",
        "WHL-7.06"
      ],
      "feedback": "Add the digits of 93: 12. Is that in the 3 table? Odd does not mean prime."
    },
    "WHL-7.07/m3": {
      "id": "WHL-7.07/m3",
      "did": "ruled out 2 and 3 but forgot 5",
      "step": "WHL-7.07/s2",
      "reveals": [
        "WHL-7.07",
        "ROOT-factors-of-a-number"
      ],
      "feedback": "95 ends in 5. What does that tell you about dividing by 5?"
    },
    "WHL-7.07/m4": {
      "id": "WHL-7.07/m4",
      "did": "gave a prime below 90",
      "step": "WHL-7.07/s4",
      "reveals": [
        "WHL-7.07"
      ],
      "feedback": "89 is prime, but is it bigger than 90? Read the question again."
    }
  },
  "templates": []
};
