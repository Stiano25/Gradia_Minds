// DEC-8.01: generated from concept-brain/lessons/DEC-8.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-8.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-8.01/s1",
    "DEC-8.01/s2",
    "DEC-8.01/s3",
    "DEC-8.01/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-8.01/s1",
      "text": "Read the fraction as top ÷ bottom (3/8 means 3 ÷ 8)",
      "stepDown": "stay (DEC-8.01)"
    },
    {
      "id": "DEC-8.01/s2",
      "text": "Divide: write the top as a decimal (3.000), put the point straight up into the answer",
      "stepDown": "DEC-7.04"
    },
    {
      "id": "DEC-8.01/s3",
      "text": "Keep dividing, adding zeros, until the remainder is 0",
      "stepDown": "ROOT-long-division"
    },
    {
      "id": "DEC-8.01/s4",
      "text": "Sense check: compare with 1/2 (0.5) and with 1",
      "stepDown": "stay (DEC-8.01)"
    }
  ],
  "mistakes": {
    "DEC-8.01/m1": {
      "id": "DEC-8.01/m1",
      "did": "put the top and the bottom either side of a point",
      "step": "DEC-8.01/s1",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "3/8 is less than a half. Is 0.38 less than 0.5? Now do 3 ÷ 8 properly."
    },
    "DEC-8.01/m2": {
      "id": "DEC-8.01/m2",
      "did": "divided the bottom by the top (8 ÷ 3) and rounded",
      "step": "DEC-8.01/s1",
      "reveals": [
        "DEC-8.01"
      ],
      "feedback": "3/8 is less than 1, but 2.67 is more than 1. Top ÷ bottom, not bottom ÷ top."
    },
    "DEC-8.01/m3": {
      "id": "DEC-8.01/m3",
      "did": "worked out 1/8 and forgot to multiply by the top 3",
      "step": "DEC-8.01/s2",
      "reveals": [
        "DEC-8.01"
      ],
      "feedback": "1/8 is 0.125. 3/8 is three of those."
    },
    "DEC-8.01/m4": {
      "id": "DEC-8.01/m4",
      "did": "put the point one place too far right",
      "step": "DEC-8.01/s2",
      "reveals": [
        "DEC-7.04"
      ],
      "feedback": "3/8 is less than 1. Where does the point go straight up from 3.000?"
    },
    "DEC-8.01/m5": {
      "id": "DEC-8.01/m5",
      "did": "put the point one place too far left",
      "step": "DEC-8.01/s2",
      "reveals": [
        "DEC-7.04"
      ],
      "feedback": "3/8 is nearly a half. 0.0375 is tiny. Check the first digit again."
    },
    "DEC-8.01/m6": {
      "id": "DEC-8.01/m6",
      "did": "stopped dividing while a remainder was left",
      "step": "DEC-8.01/s3",
      "reveals": [
        "DEC-7.04"
      ],
      "feedback": "You had a remainder of 4. Add another zero and divide again."
    }
  },
  "templates": []
};
