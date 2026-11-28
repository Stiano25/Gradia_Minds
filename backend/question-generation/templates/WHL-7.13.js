// WHL-7.13: generated from concept-brain/lessons/WHL-7.13.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.13",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.13/s1",
    "WHL-7.13/s2",
    "WHL-7.13/s3",
    "WHL-7.13/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.13/s1",
      "text": "Find the smallest prime that divides the number (try 2, 3, 5, 7, 11 ...)",
      "stepDown": "WHL-7.08"
    },
    {
      "id": "WHL-7.13/s2",
      "text": "Divide, write the answer, and repeat on it until you reach 1",
      "stepDown": "ROOT-whole-numbers-divide"
    },
    {
      "id": "WHL-7.13/s3",
      "text": "Check every factor in your list is prime (no 4, 6, 9 ...)",
      "stepDown": "WHL-7.07"
    },
    {
      "id": "WHL-7.13/s4",
      "text": "Write in index form (2 × 2 × 3 = 2² × 3) and multiply back to check",
      "stepDown": "ROOT-multiplication-facts"
    }
  ],
  "mistakes": {
    "WHL-7.13/m1": {
      "id": "WHL-7.13/m1",
      "did": "stopped after one split",
      "step": "WHL-7.13/s2",
      "reveals": [
        "WHL-7.13"
      ],
      "feedback": "Is 66 a prime? It is even, so it divides by 2 again."
    },
    "WHL-7.13/m2": {
      "id": "WHL-7.13/m2",
      "did": "left the composite 4 unsplit",
      "step": "WHL-7.13/s3",
      "reveals": [
        "WHL-7.07"
      ],
      "feedback": "4 = 2 × 2. Every factor must be a prime."
    },
    "WHL-7.13/m3": {
      "id": "WHL-7.13/m3",
      "did": "dropped the 11",
      "step": "WHL-7.13/s2",
      "reveals": [
        "WHL-7.13"
      ],
      "feedback": "Multiply back: 12 is not 132. Where did the 11 go?"
    },
    "WHL-7.13/m4": {
      "id": "WHL-7.13/m4",
      "did": "started at 3 and stopped",
      "step": "WHL-7.13/s1",
      "reveals": [
        "WHL-7.08"
      ],
      "feedback": "Try the smallest prime first. 132 is even, so start with 2."
    },
    "WHL-7.13/m5": {
      "id": "WHL-7.13/m5",
      "did": "added the primes instead of multiplying",
      "step": "WHL-7.13/s4",
      "reveals": [
        "ROOT-multiplication-facts"
      ],
      "feedback": "Factors are multiplied: 2 × 2 × 3 × 11. The sum is 18, not 132."
    }
  },
  "templates": []
};
