// POW-8.01: generated from concept-brain/lessons/POW-8.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-8.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-8.01/s1",
    "POW-8.01/s2",
    "POW-8.01/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-8.01/s1",
      "text": "Write the number as A × 10^n so that A is in the table (1 to 10 for a square; 1 to 100 with n even for a root)",
      "stepDown": "DEC-8.06"
    },
    {
      "id": "POW-8.01/s2",
      "text": "Find A in the table: the row is the first two digits, the column is the third digit, the add column is the fourth",
      "stepDown": "stay (POW-8.01)"
    },
    {
      "id": "POW-8.01/s3",
      "text": "Scale back: for a square, 10^n becomes 10^(2n); for a root, 10^n becomes 10^(n/2)",
      "stepDown": "DEC-R.01"
    }
  ],
  "mistakes": {
    "POW-8.01/m1": {
      "id": "POW-8.01/m1",
      "did": "squared 4.37 but multiplied by 10 only",
      "step": "POW-8.01/s3",
      "reveals": [
        "DEC-R.01"
      ],
      "feedback": "43.7² is about 40 × 40 = 1600. Squaring a number also squares its 10. How many times 10 is that?"
    },
    "POW-8.01/m2": {
      "id": "POW-8.01/m2",
      "did": "gave the table value and forgot to scale back",
      "step": "POW-8.01/s3",
      "reveals": [
        "DEC-8.06"
      ],
      "feedback": "19.1 is the square of 4.37. 43.7 is ten times bigger, so the answer is much bigger than 19.1."
    },
    "POW-8.01/m3": {
      "id": "POW-8.01/m3",
      "did": "read row 4.7 and column 3 instead of row 4.3 and column 7",
      "step": "POW-8.01/s2",
      "reveals": [
        "POW-8.01"
      ],
      "feedback": "43.7 starts with 4.3. The first two digits give the row, the third digit gives the column."
    },
    "POW-8.01/m4": {
      "id": "POW-8.01/m4",
      "did": "doubled the number instead of squaring it",
      "step": "POW-8.01/s2",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "43.7² means 43.7 times itself, not 43.7 times 2. Estimate: 40 × 40."
    },
    "POW-8.01/m5": {
      "id": "POW-8.01/m5",
      "did": "moved the decimal point the wrong way when scaling back",
      "step": "POW-8.01/s3",
      "reveals": [
        "DEC-R.01"
      ],
      "feedback": "Squaring 43.7 makes a number much bigger than 43.7. Does 0.191 look bigger?"
    }
  },
  "templates": []
};
