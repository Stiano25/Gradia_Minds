// DEC-7.05: generated from concept-brain/lessons/DEC-7.05.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-7.05",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-7.05/s1",
    "DEC-7.05/s2",
    "DEC-7.05/s3",
    "DEC-7.05/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-7.05/s1",
      "text": "Decide how many places to move: count the decimal places in the number you divide by",
      "stepDown": "DEC-R.01"
    },
    {
      "id": "DEC-7.05/s2",
      "text": "Move the point that many places right in both numbers (add zeros if needed)",
      "stepDown": "DEC-7.01"
    },
    {
      "id": "DEC-7.05/s3",
      "text": "Divide the new numbers as in 7.04",
      "stepDown": "DEC-7.04"
    },
    {
      "id": "DEC-7.05/s4",
      "text": "Sense check: dividing by less than 1 makes the answer bigger",
      "stepDown": "stay (DEC-7.05)"
    }
  ],
  "mistakes": {
    "DEC-7.05/m1": {
      "id": "DEC-7.05/m1",
      "did": "moved the point in 0.06 only, then divided 7.2 ÷ 6",
      "step": "DEC-7.05/s2",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "Move the point in both numbers by the same number of places."
    },
    "DEC-7.05/m2": {
      "id": "DEC-7.05/m2",
      "did": "moved the point 2 places in 0.06 but only 1 place in 7.2 (72 ÷ 6)",
      "step": "DEC-7.05/s2",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "Both numbers move 2 places: 7.2 becomes 720."
    },
    "DEC-7.05/m3": {
      "id": "DEC-7.05/m3",
      "did": "moved the point left instead of right (0.72 ÷ 6)",
      "step": "DEC-7.05/s2",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "Moving right makes a number bigger. 7.2 must become 720."
    },
    "DEC-7.05/m4": {
      "id": "DEC-7.05/m4",
      "did": "multiplied instead of dividing (7.2 × 0.06)",
      "step": "DEC-7.05/s1",
      "reveals": [
        "DEC-7.03"
      ],
      "feedback": "The question says divide. 0.06 is tiny, so many fit into 7.2."
    }
  },
  "templates": []
};
