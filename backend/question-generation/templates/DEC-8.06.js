// DEC-8.06: generated from concept-brain/lessons/DEC-8.06.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-8.06",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-8.06/s1",
    "DEC-8.06/s2",
    "DEC-8.06/s3",
    "DEC-8.06/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-8.06/s1",
      "text": "Put the point after the first digit that is not zero (a number from 1 up to 10)",
      "stepDown": "DEC-8.05"
    },
    {
      "id": "DEC-8.06/s2",
      "text": "Count how many places the point moved",
      "stepDown": "DEC-R.01"
    },
    {
      "id": "DEC-8.06/s3",
      "text": "Big number (10 or more): power is positive. Small number (below 1): power is negative",
      "stepDown": "stay (DEC-8.06)"
    },
    {
      "id": "DEC-8.06/s4",
      "text": "Write the number from s1, then x 10, then the power",
      "stepDown": "DEC-R.01"
    }
  ],
  "mistakes": {
    "DEC-8.06/m1": {
      "id": "DEC-8.06/m1",
      "did": "right first number, wrong sign on the power",
      "step": "DEC-8.06/s3",
      "reveals": [
        "DEC-8.06"
      ],
      "feedback": "5.2 x 10^4 is 52000. Is 0.00052 that big? A small number needs a negative power."
    },
    "DEC-8.06/m2": {
      "id": "DEC-8.06/m2",
      "did": "counted the zeros after the point (3)",
      "step": "DEC-8.06/s2",
      "reveals": [
        "DEC-R.01"
      ],
      "feedback": "Count how many places the point moves to get to 5.2, not just the zeros."
    },
    "DEC-8.06/m3": {
      "id": "DEC-8.06/m3",
      "did": "counted all the digits after the point (5)",
      "step": "DEC-8.06/s2",
      "reveals": [
        "DEC-R.01"
      ],
      "feedback": "Count the places from the point to just after the 5. Digits after the 5 do not count."
    },
    "DEC-8.06/m4": {
      "id": "DEC-8.06/m4",
      "did": "stopped the point after the 2 digits, so the first number is not between 1 and 10",
      "step": "DEC-8.06/s1",
      "reveals": [
        "DEC-8.06"
      ],
      "feedback": "The first number must be from 1 up to 10. 52 is too big. Move the point once more."
    },
    "DEC-8.06/m5": {
      "id": "DEC-8.06/m5",
      "did": "stopped the point before the first digit that is not zero",
      "step": "DEC-8.06/s1",
      "reveals": [
        "DEC-8.05"
      ],
      "feedback": "0.52 is below 1. The point goes right after the 5."
    }
  },
  "templates": []
};
