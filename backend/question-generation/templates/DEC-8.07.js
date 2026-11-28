// DEC-8.07: generated from concept-brain/lessons/DEC-8.07.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-8.07",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-8.07/s1",
    "DEC-8.07/s2",
    "DEC-8.07/s3",
    "DEC-8.07/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-8.07/s1",
      "text": "Do the brackets first",
      "stepDown": "stay (DEC-8.07)"
    },
    {
      "id": "DEC-8.07/s2",
      "text": "Then multiply and divide, left to right, using the decimal rules",
      "stepDown": "DEC-7.03"
    },
    {
      "id": "DEC-8.07/s3",
      "text": "Then add and subtract, left to right",
      "stepDown": "DEC-7.01"
    },
    {
      "id": "DEC-8.07/s4",
      "text": "Round only at the end, as asked, and sense-check by rounding",
      "stepDown": "DEC-8.04"
    }
  ],
  "mistakes": {
    "DEC-8.07/m1": {
      "id": "DEC-8.07/m1",
      "did": "worked left to right: (8.4 − 0.6) × 2.5",
      "step": "DEC-8.07/s2",
      "reveals": [
        "DEC-8.07"
      ],
      "feedback": "Multiply comes before subtract. Is 0.6 x 2.5 bigger or smaller than 8.4?"
    },
    "DEC-8.07/m2": {
      "id": "DEC-8.07/m2",
      "did": "forgot the point in the product: 0.6 × 2.5 = 15",
      "step": "DEC-8.07/s2",
      "reveals": [
        "DEC-7.03"
      ],
      "feedback": "0.6 of 2.5 is less than 2.5. Is 15 reasonable?"
    },
    "DEC-8.07/m3": {
      "id": "DEC-8.07/m3",
      "did": "counted only 2 places in the product: 0.6 × 2.5 = 0.15",
      "step": "DEC-8.07/s2",
      "reveals": [
        "DEC-7.03"
      ],
      "feedback": "Count the places in both numbers: 1 + 1 = 2. 6 × 25 = 150, so 1.50."
    },
    "DEC-8.07/m4": {
      "id": "DEC-8.07/m4",
      "did": "subtracted the wrong way round: 1.5 − 8.4",
      "step": "DEC-8.07/s3",
      "reveals": [
        "DEC-8.07"
      ],
      "feedback": "You start with 8.4 and take 1.5 away. Is the answer bigger or smaller than 8.4?"
    },
    "DEC-8.07/m5": {
      "id": "DEC-8.07/m5",
      "did": "added the product instead of subtracting it",
      "step": "DEC-8.07/s3",
      "reveals": [
        "DEC-8.07"
      ],
      "feedback": "Read the sign between 8.4 and 0.6 x 2.5. Is it + or −?"
    }
  },
  "templates": []
};
