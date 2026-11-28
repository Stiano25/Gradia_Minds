// FRAC-7.10: generated from concept-brain/lessons/FRAC-7.10.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.10",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.10/s1",
    "FRAC-7.10/s2",
    "FRAC-7.10/s3",
    "FRAC-7.10/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.10/s1",
      "text": "Keep the first fraction exactly as it is",
      "stepDown": "stay (FRAC-7.10)"
    },
    {
      "id": "FRAC-7.10/s2",
      "text": "Flip the second fraction and change ÷ to ×",
      "stepDown": "FRAC-7.07"
    },
    {
      "id": "FRAC-7.10/s3",
      "text": "Multiply the tops and the bottoms (cancel first if you can)",
      "stepDown": "FRAC-7.05"
    },
    {
      "id": "FRAC-7.10/s4",
      "text": "Simplify; turn an improper fraction into a mixed number",
      "stepDown": "FRAC-7.01"
    }
  ],
  "mistakes": {
    "FRAC-7.10/m1": {
      "id": "FRAC-7.10/m1",
      "did": "did not flip: 3/4 × 2/5 = 6/20 = 3/10",
      "step": "FRAC-7.10/s2",
      "reveals": [
        "FRAC-7.10"
      ],
      "feedback": "2/5 fits into 3/4 more than once, so the answer is bigger than 1. Flip the second fraction."
    },
    "FRAC-7.10/m2": {
      "id": "FRAC-7.10/m2",
      "did": "flipped the wrong fraction: 4/3 × 2/5",
      "step": "FRAC-7.10/s1",
      "reveals": [
        "FRAC-7.07"
      ],
      "feedback": "Keep the first fraction. Only the fraction you divide by is flipped."
    },
    "FRAC-7.10/m3": {
      "id": "FRAC-7.10/m3",
      "did": "flipped both: 4/3 × 5/2 = 20/6 = 10/3",
      "step": "FRAC-7.10/s1",
      "reveals": [
        "FRAC-7.07"
      ],
      "feedback": "Flip only one fraction. Keep 3/4 as it is, then flip 2/5."
    },
    "FRAC-7.10/m4": {
      "id": "FRAC-7.10/m4",
      "did": "multiplied the tops but added the bottoms: 15/(4 + 2)",
      "step": "FRAC-7.10/s3",
      "reveals": [
        "FRAC-7.05"
      ],
      "feedback": "When you multiply fractions, multiply the bottoms too. What is 4 × 2?"
    }
  },
  "templates": []
};
