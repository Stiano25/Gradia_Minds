// FRAC-7.01: generated from concept-brain/lessons/FRAC-7.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.01/s1",
    "FRAC-7.01/s2",
    "FRAC-7.01/s3",
    "FRAC-7.01/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.01/s1",
      "text": "Find a common denominator (the LCM of the bottoms)",
      "stepDown": "WHL-7.15"
    },
    {
      "id": "FRAC-7.01/s2",
      "text": "Rewrite each fraction with it (same number on top and bottom)",
      "stepDown": "ROOT-equivalent-fractions"
    },
    {
      "id": "FRAC-7.01/s3",
      "text": "Compare the tops: the bigger top is the bigger fraction",
      "stepDown": "stay (FRAC-7.01)"
    },
    {
      "id": "FRAC-7.01/s4",
      "text": "Give the answer as the original fraction, not the rewritten one",
      "stepDown": "stay (FRAC-7.01)"
    }
  ],
  "mistakes": {
    "FRAC-7.01/m1": {
      "id": "FRAC-7.01/m1",
      "did": "compared the tops and the bottoms (3 is more than 2, 5 is more than 3) without a common bottom",
      "step": "FRAC-7.01/s1",
      "reveals": [
        "ROOT-equivalent-fractions"
      ],
      "feedback": "Fifths and thirds are different-sized pieces. Cut both into the same size first. What do 3 and 5 both go into?"
    },
    "FRAC-7.01/m2": {
      "id": "FRAC-7.01/m2",
      "did": "rewrote both correctly but picked the smaller top",
      "step": "FRAC-7.01/s3",
      "reveals": [
        "FRAC-7.01"
      ],
      "feedback": "10/15 and 9/15: which has more pieces of the same size?"
    },
    "FRAC-7.01/m3": {
      "id": "FRAC-7.01/m3",
      "did": "worked out how much bigger instead of which is bigger",
      "step": "FRAC-7.01/s4",
      "reveals": [
        "FRAC-7.01"
      ],
      "feedback": "1/15 is the gap between them. The question asks for the bigger fraction itself."
    },
    "FRAC-7.01/m4": {
      "id": "FRAC-7.01/m4",
      "did": "cross-multiplied (2 × 5) and typed the product",
      "step": "FRAC-7.01/s4",
      "reveals": [
        "FRAC-7.01"
      ],
      "feedback": "10 is a whole number. Which fraction does the 10 belong to? Type that fraction."
    }
  },
  "templates": []
};
