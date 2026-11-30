// DEC-7.04: generated from concept-brain/lessons/DEC-7.04.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-7.04",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-7.04/s1",
    "DEC-7.04/s2",
    "DEC-7.04/s3",
    "DEC-7.04/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-7.04/s1",
      "text": "Put the point in the answer straight above the point in the number",
      "stepDown": "DEC-7.01"
    },
    {
      "id": "DEC-7.04/s2",
      "text": "Divide digit by digit as in long division, bringing down every digit (a zero holds a place)",
      "stepDown": "ROOT-long-division"
    },
    {
      "id": "DEC-7.04/s3",
      "text": "If a remainder is left, write zeros after the last digit and keep dividing",
      "stepDown": "WHL-7.04"
    },
    {
      "id": "DEC-7.04/s4",
      "text": "Sense check: multiply your answer by the divisor",
      "stepDown": "stay (DEC-7.04)"
    }
  ],
  "mistakes": {
    "DEC-7.04/m1": {
      "id": "DEC-7.04/m1",
      "did": "divided 756 ÷ 4 and forgot the point",
      "step": "DEC-7.04/s1",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "7.56 is about 8, and 8 ÷ 4 = 2. Is 189 near 2? Put the point above the point."
    },
    "DEC-7.04/m2": {
      "id": "DEC-7.04/m2",
      "did": "put the point one place too far right",
      "step": "DEC-7.04/s1",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "Check: 4 × 18.9 is far bigger than 7.56. The point goes straight above the point in 7.56."
    },
    "DEC-7.04/m3": {
      "id": "DEC-7.04/m3",
      "did": "put the point one place too far left",
      "step": "DEC-7.04/s1",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "Check: 4 × 0.189 is less than 1. 7.56 ÷ 4 is about 2. Place the point above the point."
    },
    "DEC-7.04/m4": {
      "id": "DEC-7.04/m4",
      "did": "divided 7 ÷ 4 = 1 and 56 ÷ 4 = 14 separately",
      "step": "DEC-7.04/s2",
      "reveals": [
        "ROOT-long-division"
      ],
      "feedback": "Bring down the remainder. 7 ÷ 4 leaves 3, so the next digit is 35 ÷ 4."
    }
  },
  "templates": []
};
