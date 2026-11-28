// DEC-7.02: generated from concept-brain/lessons/DEC-7.02.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-7.02",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-7.02/s1",
    "DEC-7.02/s2",
    "DEC-7.02/s3",
    "DEC-7.02/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-7.02/s1",
      "text": "Ignore the point and multiply as whole numbers",
      "stepDown": "WHL-7.04"
    },
    {
      "id": "DEC-7.02/s2",
      "text": "Count the decimal places in the decimal",
      "stepDown": "DEC-7.01"
    },
    {
      "id": "DEC-7.02/s3",
      "text": "Put the point so the answer has the same number of places",
      "stepDown": "DEC-7.01"
    },
    {
      "id": "DEC-7.02/s4",
      "text": "Sense check by rounding",
      "stepDown": "stay (DEC-7.02)"
    }
  ],
  "mistakes": {
    "DEC-7.02/m1": {
      "id": "DEC-7.02/m1",
      "did": "multiplied only the whole part: 3 × 6 and kept 0.45",
      "step": "DEC-7.02/s1",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "The 0.45 is multiplied too. 6 lots of 0.45 is more than 2."
    },
    "DEC-7.02/m2": {
      "id": "DEC-7.02/m2",
      "did": "forgot to put the point back",
      "step": "DEC-7.02/s3",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "3.45 is about 3, so 6 lots is about 18. Is 2070 near 18?"
    },
    "DEC-7.02/m3": {
      "id": "DEC-7.02/m3",
      "did": "put the point one place too far left (3 places)",
      "step": "DEC-7.02/s2",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "Count the places in 3.45: there are 2, so the answer needs 2 places after multiplying 345 × 6."
    },
    "DEC-7.02/m4": {
      "id": "DEC-7.02/m4",
      "did": "forgot to carry in 345 × 6, got 1840",
      "step": "DEC-7.02/s1",
      "reveals": [
        "WHL-7.04"
      ],
      "feedback": "Recheck 345 × 6. Carry the 3 from 5 × 6 = 30."
    }
  },
  "templates": []
};
