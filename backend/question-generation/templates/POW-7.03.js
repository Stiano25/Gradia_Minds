// POW-7.03: generated from concept-brain/lessons/POW-7.03.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-7.03",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-7.03/s1",
    "POW-7.03/s2",
    "POW-7.03/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-7.03/s1",
      "text": "Ignore the decimal point and square the digits as a whole number (0.4 → 4² = 16)",
      "stepDown": "POW-7.01"
    },
    {
      "id": "POW-7.03/s2",
      "text": "Count the decimal places in the number, then double that count",
      "stepDown": "DEC-7.03"
    },
    {
      "id": "POW-7.03/s3",
      "text": "Put the point in so the answer has that many places (add zeros in front if needed)",
      "stepDown": "DEC-7.03"
    }
  ],
  "mistakes": {
    "POW-7.03/m1": {
      "id": "POW-7.03/m1",
      "did": "multiplied by the index (0.4 × 2)",
      "step": "POW-7.03/s1",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "The small 2 means 0.4 × 0.4, not 0.4 × 2."
    },
    "POW-7.03/m2": {
      "id": "POW-7.03/m2",
      "did": "squared the 4 to get 16, but kept 1 decimal place",
      "step": "POW-7.03/s2",
      "reveals": [
        "DEC-7.03"
      ],
      "feedback": "0.4 is less than 1, so 0.4² is less than 0.4. 1.6 is bigger. How many places should 0.4 × 0.4 have?"
    },
    "POW-7.03/m3": {
      "id": "POW-7.03/m3",
      "did": "squared the digits and forgot the point",
      "step": "POW-7.03/s3",
      "reveals": [
        "DEC-7.03"
      ],
      "feedback": "0.4 × 0.4 is 4 tenths of 4 tenths. Can that be 16?"
    },
    "POW-7.03/m4": {
      "id": "POW-7.03/m4",
      "did": "put 3 decimal places instead of 2",
      "step": "POW-7.03/s3",
      "reveals": [
        "DEC-7.03"
      ],
      "feedback": "1 place doubled is 2 places, not 3. Is 0.4² bigger or smaller than 0.1?"
    }
  },
  "templates": []
};
