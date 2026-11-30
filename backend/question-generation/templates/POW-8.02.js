// POW-8.02: generated from concept-brain/lessons/POW-8.02.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-8.02",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-8.02/s1",
    "POW-8.02/s2",
    "POW-8.02/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-8.02/s1",
      "text": "Choose the key that matches the sign: x² to square, √ to take a root",
      "stepDown": "POW-7.04"
    },
    {
      "id": "POW-8.02/s2",
      "text": "Press √ first, key everything that sits under the root sign, then close the bracket",
      "stepDown": "stay (POW-8.02)"
    },
    {
      "id": "POW-8.02/s3",
      "text": "Press = , copy the display, and round only at the end, as the question says",
      "stepDown": "DEC-8.04"
    }
  ],
  "mistakes": {
    "POW-8.02/m1": {
      "id": "POW-8.02/m1",
      "did": "the root covered only 8², then added 15² outside it (8 + 225)",
      "step": "POW-8.02/s2",
      "reveals": [
        "POW-7.04"
      ],
      "feedback": "Everything that is under the root sign goes inside the bracket. Did 15² go inside?"
    },
    "POW-8.02/m2": {
      "id": "POW-8.02/m2",
      "did": "worked out 8² + 15² and never pressed the root key",
      "step": "POW-8.02/s1",
      "reveals": [
        "POW-7.04"
      ],
      "feedback": "289 is the square of the answer. What key takes you back to the side?"
    },
    "POW-8.02/m3": {
      "id": "POW-8.02/m3",
      "did": "pressed x² on 289 instead of √",
      "step": "POW-8.02/s1",
      "reveals": [
        "POW-7.04"
      ],
      "feedback": "The answer should be smaller than 289. Which key makes a number smaller here?"
    },
    "POW-8.02/m4": {
      "id": "POW-8.02/m4",
      "did": "took a root of each term separately (√64 + √225)",
      "step": "POW-8.02/s2",
      "reveals": [
        "POW-7.04"
      ],
      "feedback": "A root does not split over a plus sign. Add first, then take one root."
    }
  },
  "templates": []
};
