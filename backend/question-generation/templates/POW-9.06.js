// POW-9.06: generated from concept-brain/lessons/POW-9.06.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-9.06",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-9.06/s1",
    "POW-9.06/s2",
    "POW-9.06/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-9.06/s1",
      "text": "Give the outside index to every part of the bracket (number and letter)",
      "stepDown": "stay (POW-9.06)"
    },
    {
      "id": "POW-9.06/s2",
      "text": "For each letter, multiply its index by the outside index",
      "stepDown": "POW-9.04"
    },
    {
      "id": "POW-9.06/s3",
      "text": "For a number in the bracket, work out the number to the outside index",
      "stepDown": "POW-9.03"
    }
  ],
  "mistakes": {
    "POW-9.06/m1": {
      "id": "POW-9.06/m1",
      "did": "added the indices (2 + 5)",
      "step": "POW-9.06/s2",
      "reveals": [
        "POW-9.04"
      ],
      "feedback": "(p²)⁵ is p² written five times. How many p's is that in total?"
    },
    "POW-9.06/m2": {
      "id": "POW-9.06/m2",
      "did": "worked out 2⁵ instead of 2 × 5",
      "step": "POW-9.06/s2",
      "reveals": [
        "POW-9.03"
      ],
      "feedback": "The indices are multiplied: 2 × 5. They are not a power of each other."
    },
    "POW-9.06/m3": {
      "id": "POW-9.06/m3",
      "did": "worked out 5² instead of 2 × 5",
      "step": "POW-9.06/s2",
      "reveals": [
        "POW-9.03"
      ],
      "feedback": "Do not raise one index to the other. Two groups of five is 2 × 5."
    },
    "POW-9.06/m4": {
      "id": "POW-9.06/m4",
      "did": "multiplied the indices but wrote the answer as a coefficient",
      "step": "POW-9.06/s2",
      "reveals": [
        "POW-9.03"
      ],
      "feedback": "The 10 counts how many p's, so it is a small number above p."
    }
  },
  "templates": []
};
