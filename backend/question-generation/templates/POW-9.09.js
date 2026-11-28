// POW-9.09: generated from concept-brain/lessons/POW-9.09.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-9.09",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-9.09/s1",
    "POW-9.09/s2",
    "POW-9.09/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-9.09/s1",
      "text": "Read the index m/n: the bottom n is the root (2 is a square root, 3 is a cube root), the top m is the power",
      "stepDown": "stay (POW-9.09)"
    },
    {
      "id": "POW-9.09/s2",
      "text": "Take the root first",
      "stepDown": "POW-9.02"
    },
    {
      "id": "POW-9.09/s3",
      "text": "Then raise the answer to the top power m (m = 1 needs nothing more)",
      "stepDown": "POW-9.03"
    }
  ],
  "mistakes": {
    "POW-9.09/m1": {
      "id": "POW-9.09/m1",
      "did": "took the cube root and forgot the power 2",
      "step": "POW-9.09/s3",
      "reveals": [
        "POW-9.09"
      ],
      "feedback": "The index is 2/3, two jobs. You did the bottom job. What about the top number?"
    },
    "POW-9.09/m2": {
      "id": "POW-9.09/m2",
      "did": "squared 64 and forgot the root",
      "step": "POW-9.09/s2",
      "reveals": [
        "POW-9.02"
      ],
      "feedback": "64² is a huge number. The bottom of the index says to take a root first."
    },
    "POW-9.09/m3": {
      "id": "POW-9.09/m3",
      "did": "swapped top and bottom: square root first (8), then cubed",
      "step": "POW-9.09/s1",
      "reveals": [
        "POW-9.09"
      ],
      "feedback": "The bottom is the root. 3 on the bottom means cube root."
    },
    "POW-9.09/m4": {
      "id": "POW-9.09/m4",
      "did": "read 2/3 as \"two thirds of\" 64 (64 × 2/3)",
      "step": "POW-9.09/s1",
      "reveals": [
        "POW-9.06"
      ],
      "feedback": "An index is not a number to multiply by. Square your answer: do you get 64?"
    }
  },
  "templates": []
};
