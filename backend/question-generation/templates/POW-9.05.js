// POW-9.05: generated from concept-brain/lessons/POW-9.05.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-9.05",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-9.05/s1",
    "POW-9.05/s2",
    "POW-9.05/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-9.05/s1",
      "text": "Check the bases are the same",
      "stepDown": "stay (POW-9.05)"
    },
    {
      "id": "POW-9.05/s2",
      "text": "Subtract the indices: top index minus bottom index (a letter on its own has index 1)",
      "stepDown": "POW-9.03"
    },
    {
      "id": "POW-9.05/s3",
      "text": "Keep the base. Divide any numbers in front.",
      "stepDown": "ROOT-whole-numbers-divide"
    }
  ],
  "mistakes": {
    "POW-9.05/m1": {
      "id": "POW-9.05/m1",
      "did": "added the indices (used the multiply law)",
      "step": "POW-9.05/s2",
      "reveals": [
        "POW-9.04"
      ],
      "feedback": "Dividing cancels p's. Should there be more p's than the p⁷ you started with?"
    },
    "POW-9.05/m2": {
      "id": "POW-9.05/m2",
      "did": "divided the indices",
      "step": "POW-9.05/s2",
      "reveals": [
        "POW-9.03"
      ],
      "feedback": "Cancel three p's from seven p's. How many are left?"
    },
    "POW-9.05/m3": {
      "id": "POW-9.05/m3",
      "did": "subtracted the other way round (3 − 7)",
      "step": "POW-9.05/s2",
      "reveals": [
        "INT-9.01"
      ],
      "feedback": "There are more p's on top than on the bottom. Top index minus bottom index."
    },
    "POW-9.05/m4": {
      "id": "POW-9.05/m4",
      "did": "subtracted correctly but dropped the base",
      "step": "POW-9.05/s3",
      "reveals": [
        "POW-9.05"
      ],
      "feedback": "The 4 counts how many p's are left. Write the p with the 4 above it."
    }
  },
  "templates": []
};
