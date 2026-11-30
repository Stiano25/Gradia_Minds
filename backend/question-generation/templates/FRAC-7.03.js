// FRAC-7.03: generated from concept-brain/lessons/FRAC-7.03.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.03",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.03/s1",
    "FRAC-7.03/s2",
    "FRAC-7.03/s3",
    "FRAC-7.03/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.03/s1",
      "text": "Find a common denominator (the LCM of the bottoms)",
      "stepDown": "WHL-7.15"
    },
    {
      "id": "FRAC-7.03/s2",
      "text": "Rewrite each fraction with it (same number on top and bottom)",
      "stepDown": "FRAC-7.01"
    },
    {
      "id": "FRAC-7.03/s3",
      "text": "Subtract the tops. Keep the bottom.",
      "stepDown": "stay (FRAC-7.03)"
    },
    {
      "id": "FRAC-7.03/s4",
      "text": "Simplify. For mixed numbers: if the top fraction is too small, borrow one whole, then subtract wholes and fractions.",
      "stepDown": "ROOT-mixed-numbers-to-improper-fractions"
    }
  ],
  "mistakes": {
    "FRAC-7.03/m1": {
      "id": "FRAC-7.03/m1",
      "did": "subtracted the tops and subtracted the bottoms",
      "step": "FRAC-7.03/s1",
      "reveals": [
        "FRAC-7.02"
      ],
      "feedback": "4/2 is 2. Is 2 smaller than 5/6? Taking away cannot make it bigger."
    },
    "FRAC-7.03/m2": {
      "id": "FRAC-7.03/m2",
      "did": "found 12 but did not rescale the tops (5 − 1 = 4)",
      "step": "FRAC-7.03/s2",
      "reveals": [
        "FRAC-7.01"
      ],
      "feedback": "5/6 is not 5/12. What do you multiply top and bottom of 5/6 by to get twelfths?"
    },
    "FRAC-7.03/m3": {
      "id": "FRAC-7.03/m3",
      "did": "rescaled 5/6 to 10/12 but left 1/4 as 1/12",
      "step": "FRAC-7.03/s2",
      "reveals": [
        "FRAC-7.01"
      ],
      "feedback": "Both fractions need the same bottom. What is 1/4 in twelfths?"
    },
    "FRAC-7.03/m4": {
      "id": "FRAC-7.03/m4",
      "did": "added the tops instead of subtracting",
      "step": "FRAC-7.03/s3",
      "reveals": [
        "FRAC-7.03"
      ],
      "feedback": "The sign is a minus. 13/12 is more than 5/6. Should taking away give more?"
    }
  },
  "templates": []
};
