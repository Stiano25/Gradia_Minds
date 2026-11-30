// FRAC-7.08: generated from concept-brain/lessons/FRAC-7.08.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "FRAC-7.08",
  "pending": true,
  "source": "lesson",
  "steps": [
    "FRAC-7.08/s1",
    "FRAC-7.08/s2",
    "FRAC-7.08/s3",
    "FRAC-7.08/s4"
  ],
  "stepBoxes": [
    {
      "id": "FRAC-7.08/s1",
      "text": "Write the whole number over 1",
      "stepDown": "FRAC-7.07"
    },
    {
      "id": "FRAC-7.08/s2",
      "text": "Flip the number you divide by (the second one) and change ÷ to ×",
      "stepDown": "FRAC-7.07"
    },
    {
      "id": "FRAC-7.08/s3",
      "text": "Multiply the tops, then multiply the bottoms",
      "stepDown": "FRAC-7.05"
    },
    {
      "id": "FRAC-7.08/s4",
      "text": "Simplify the answer",
      "stepDown": "FRAC-7.01"
    }
  ],
  "mistakes": {
    "FRAC-7.08/m1": {
      "id": "FRAC-7.08/m1",
      "did": "flipped the wrong fraction: 5/6 became 6/5, then × 4",
      "step": "FRAC-7.08/s2",
      "reveals": [
        "FRAC-7.07"
      ],
      "feedback": "24/5 is bigger than 5/6. Sharing into 4 gives less. Flip the 4, not the 5/6."
    },
    "FRAC-7.08/m2": {
      "id": "FRAC-7.08/m2",
      "did": "flipped both fractions: 6/5 × 1/4",
      "step": "FRAC-7.08/s2",
      "reveals": [
        "FRAC-7.07"
      ],
      "feedback": "Keep 5/6 as it is. Only the number you divide by gets flipped."
    },
    "FRAC-7.08/m3": {
      "id": "FRAC-7.08/m3",
      "did": "did not flip: 5/6 × 4",
      "step": "FRAC-7.08/s2",
      "reveals": [
        "FRAC-7.08"
      ],
      "feedback": "10/3 is more than 3, but you started with less than 1. Dividing makes it smaller."
    },
    "FRAC-7.08/m4": {
      "id": "FRAC-7.08/m4",
      "did": "divided the top by 4 and forgot the bottom",
      "step": "FRAC-7.08/s3",
      "reveals": [
        "FRAC-7.05"
      ],
      "feedback": "Each of the 6 parts also gets cut. What happens to the bottom number?"
    }
  },
  "templates": []
};
