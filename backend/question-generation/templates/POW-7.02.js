// POW-7.02: generated from concept-brain/lessons/POW-7.02.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-7.02",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-7.02/s1",
    "POW-7.02/s2",
    "POW-7.02/s3",
    "POW-7.02/s4"
  ],
  "stepBoxes": [
    {
      "id": "POW-7.02/s1",
      "text": "Write the number as one fraction (a mixed number becomes an improper fraction)",
      "stepDown": "ROOT-mixed-numbers-to-improper-fractions"
    },
    {
      "id": "POW-7.02/s2",
      "text": "Square the top number",
      "stepDown": "POW-7.01"
    },
    {
      "id": "POW-7.02/s3",
      "text": "Square the bottom number too, and keep it as the bottom",
      "stepDown": "FRAC-7.05"
    },
    {
      "id": "POW-7.02/s4",
      "text": "Simplify if the top and bottom share a factor",
      "stepDown": "ROOT-fractions-simplify-fractions"
    }
  ],
  "mistakes": {
    "POW-7.02/m1": {
      "id": "POW-7.02/m1",
      "did": "squared the top and left the bottom as 3",
      "step": "POW-7.02/s3",
      "reveals": [
        "FRAC-7.05"
      ],
      "feedback": "Is 4/3 smaller than 2/3? Multiplying by a fraction below 1 gives less. The bottom is squared too."
    },
    "POW-7.02/m2": {
      "id": "POW-7.02/m2",
      "did": "left the top and squared only the bottom",
      "step": "POW-7.02/s2",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "2/3 times 2/3 has 2 × 2 on top, not 2."
    },
    "POW-7.02/m3": {
      "id": "POW-7.02/m3",
      "did": "squared the top but doubled the bottom (3 × 2)",
      "step": "POW-7.02/s3",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "The small 2 means 3 × 3, not 3 × 2."
    },
    "POW-7.02/m4": {
      "id": "POW-7.02/m4",
      "did": "multiplied top and bottom by 3 (used the bottom as the multiplier)",
      "step": "POW-7.02/s2",
      "reveals": [
        "FRAC-7.05"
      ],
      "feedback": "Multiply 2/3 by 2/3: top times top, bottom times bottom."
    }
  },
  "templates": []
};
