// FRAC-7.11: generated from concept-brain/lessons/FRAC-7.11.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.11",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.11/s1",
    "FRAC-7.11/s2",
    "FRAC-7.11/s3",
    "FRAC-7.11/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.11/s1",
      "text": "Turn every mixed number (and whole number) into an improper fraction",
      "stepDown": "ROOT-mixed-numbers-to-improper-fractions"
    },
    {
      "id": "FRAC-7.11/s2",
      "text": "Keep the first, flip the second, change ÷ to ×",
      "stepDown": "FRAC-7.10"
    },
    {
      "id": "FRAC-7.11/s3",
      "text": "Cancel, then multiply the tops and the bottoms",
      "stepDown": "FRAC-7.06"
    },
    {
      "id": "FRAC-7.11/s4",
      "text": "Simplify; turn the answer back into a mixed number",
      "stepDown": "FRAC-7.01"
    }
  ],
  "mistakes": {
    "FRAC-7.11/m1": {
      "id": "FRAC-7.11/m1",
      "did": "divided the wholes (2 ÷ 1) and the fractions (1/3 ÷ 3/4) separately",
      "step": "FRAC-7.11/s1",
      "reveals": [
        "ROOT-mixed-numbers-to-improper-fractions"
      ],
      "feedback": "1 3/4 goes into 2 1/3 about once, not twice. Turn both into improper fractions first."
    },
    "FRAC-7.11/m2": {
      "id": "FRAC-7.11/m2",
      "did": "did not flip: 7/3 × 7/4 = 49/12",
      "step": "FRAC-7.11/s2",
      "reveals": [
        "FRAC-7.10"
      ],
      "feedback": "49/12 is more than 4, but 2 1/3 is only a bit more than 1 3/4. Flip the second fraction."
    },
    "FRAC-7.11/m3": {
      "id": "FRAC-7.11/m3",
      "did": "flipped the wrong fraction: 3/7 × 7/4",
      "step": "FRAC-7.11/s2",
      "reveals": [
        "FRAC-7.10"
      ],
      "feedback": "3/4 is smaller than 1, but 2 1/3 is bigger than 1 3/4. Keep the first fraction."
    },
    "FRAC-7.11/m4": {
      "id": "FRAC-7.11/m4",
      "did": "flipped both: 3/7 × 4/7",
      "step": "FRAC-7.11/s2",
      "reveals": [
        "FRAC-7.10"
      ],
      "feedback": "12/49 is far less than 1. Flip only the second fraction."
    }
  },
  "templates": []
};
