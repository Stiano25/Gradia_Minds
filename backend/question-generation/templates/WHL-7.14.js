// WHL-7.14: generated from concept-brain/lessons/WHL-7.14.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.14",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.14/s1",
    "WHL-7.14/s2",
    "WHL-7.14/s3",
    "WHL-7.14/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.14/s1",
      "text": "Write each number as a product of primes (index form)",
      "stepDown": "WHL-7.13"
    },
    {
      "id": "WHL-7.14/s2",
      "text": "List only the primes that appear in **every** number",
      "stepDown": "WHL-7.13"
    },
    {
      "id": "WHL-7.14/s3",
      "text": "For each of those primes, keep its **lowest** power",
      "stepDown": "stay (WHL-7.14)"
    },
    {
      "id": "WHL-7.14/s4",
      "text": "Multiply the kept powers",
      "stepDown": "ROOT-multiplication-facts"
    }
  ],
  "mistakes": {
    "WHL-7.14/m1": {
      "id": "WHL-7.14/m1",
      "did": "took the highest powers (the LCM)",
      "step": "WHL-7.14/s3",
      "reveals": [
        "WHL-7.14"
      ],
      "feedback": "72 is bigger than 24. Can a factor of 24 be bigger than 24?"
    },
    "WHL-7.14/m2": {
      "id": "WHL-7.14/m2",
      "did": "multiplied the numbers",
      "step": "WHL-7.14/s3",
      "reveals": [
        "WHL-7.14"
      ],
      "feedback": "A factor of 24 must be 24 or smaller. Which primes do they share?"
    },
    "WHL-7.14/m3": {
      "id": "WHL-7.14/m3",
      "did": "kept each shared prime once (2 × 3) and ignored the powers",
      "step": "WHL-7.14/s3",
      "reveals": [
        "WHL-7.14"
      ],
      "feedback": "24 and 36 both divide by 12. Is 6 the biggest? Compare 2³ and 2²."
    },
    "WHL-7.14/m4": {
      "id": "WHL-7.14/m4",
      "did": "kept only 2² and lost the shared 3",
      "step": "WHL-7.14/s2",
      "reveals": [
        "WHL-7.13"
      ],
      "feedback": "3 is in both 24 and 36. Did it make your list?"
    },
    "WHL-7.14/m5": {
      "id": "WHL-7.14/m5",
      "did": "stopped after the first shared prime",
      "step": "WHL-7.14/s2",
      "reveals": [
        "WHL-7.13"
      ],
      "feedback": "List every prime that is in both numbers, then take the lowest power of each."
    }
  },
  "templates": []
};
