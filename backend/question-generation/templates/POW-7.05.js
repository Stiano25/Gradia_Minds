// POW-7.05: generated from concept-brain/lessons/POW-7.05.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-7.05",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-7.05/s1",
    "POW-7.05/s2",
    "POW-7.05/s3",
    "POW-7.05/s4"
  ],
  "stepBoxes": [
    {
      "id": "POW-7.05/s1",
      "text": "Read √ as \"multiply by itself to give this\". It undoes squaring: not halving, not squaring.",
      "stepDown": "POW-7.04"
    },
    {
      "id": "POW-7.05/s2",
      "text": "Fraction: take the root of the top and the root of the bottom. Decimal: take the root of the digits as a whole number.",
      "stepDown": "POW-7.04"
    },
    {
      "id": "POW-7.05/s3",
      "text": "Fraction: root of top over root of bottom. Decimal: put the point so the answer has half as many places.",
      "stepDown": "POW-7.03"
    },
    {
      "id": "POW-7.05/s4",
      "text": "Check: square your answer. It must give the number back.",
      "stepDown": "POW-7.02"
    }
  ],
  "mistakes": {
    "POW-7.05/m1": {
      "id": "POW-7.05/m1",
      "did": "squared the top and bottom instead of rooting",
      "step": "POW-7.05/s1",
      "reveals": [
        "POW-7.02"
      ],
      "feedback": "√ goes the opposite way from squaring. Is the root of a fraction below 1 bigger than the fraction?"
    },
    "POW-7.05/m2": {
      "id": "POW-7.05/m2",
      "did": "took the root of the top and left the bottom",
      "step": "POW-7.05/s2",
      "reveals": [
        "POW-7.04"
      ],
      "feedback": "The bottom is also a perfect square. What is √49?"
    },
    "POW-7.05/m3": {
      "id": "POW-7.05/m3",
      "did": "left the top and took the root of the bottom",
      "step": "POW-7.05/s2",
      "reveals": [
        "POW-7.04"
      ],
      "feedback": "The top is a perfect square too. What is √16?"
    },
    "POW-7.05/m4": {
      "id": "POW-7.05/m4",
      "did": "put the roots the wrong way up",
      "step": "POW-7.05/s3",
      "reveals": [
        "POW-7.04"
      ],
      "feedback": "The top of the answer comes from the top of the question."
    }
  },
  "templates": []
};
