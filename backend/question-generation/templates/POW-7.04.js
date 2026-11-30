// POW-7.04: generated from concept-brain/lessons/POW-7.04.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-7.04",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-7.04/s1",
    "POW-7.04/s2",
    "POW-7.04/s3",
    "POW-7.04/s4"
  ],
  "stepBoxes": [
    {
      "id": "POW-7.04/s1",
      "text": "Ask: which number multiplied by itself gives this one? (√ undoes squaring)",
      "stepDown": "POW-7.01"
    },
    {
      "id": "POW-7.04/s2",
      "text": "Find it: use a square you know, or split into prime factors and take one number from each pair",
      "stepDown": "WHL-7.13"
    },
    {
      "id": "POW-7.04/s3",
      "text": "Multiply the numbers you took from the pairs",
      "stepDown": "ROOT-multiplication-facts"
    },
    {
      "id": "POW-7.04/s4",
      "text": "Check: square your answer. It must give the number back.",
      "stepDown": "POW-7.01"
    }
  ],
  "mistakes": {
    "POW-7.04/m1": {
      "id": "POW-7.04/m1",
      "did": "halved the number (81 ÷ 2)",
      "step": "POW-7.04/s1",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "Square 40.5. Do you get 81? The root is the number that multiplies by itself to give 81."
    },
    "POW-7.04/m2": {
      "id": "POW-7.04/m2",
      "did": "squared the number instead of rooting (81 × 81)",
      "step": "POW-7.04/s1",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "√ goes the other way from squaring. The root of 81 must be smaller than 81."
    },
    "POW-7.04/m3": {
      "id": "POW-7.04/m3",
      "did": "split 81 into 3 × 3 × 3 × 3 and took only one 3 from the pairs",
      "step": "POW-7.04/s3",
      "reveals": [
        "WHL-7.13"
      ],
      "feedback": "You took one 3 from each pair. There are two pairs. Multiply both 3s."
    },
    "POW-7.04/m4": {
      "id": "POW-7.04/m4",
      "did": "picked a square next door (8 is near 9) and did not check",
      "step": "POW-7.04/s4",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "Square your answer. 8 × 8 = 64. Is that 81?"
    }
  },
  "templates": []
};
