// POW-9.08: generated from concept-brain/lessons/POW-9.08.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-9.08",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-9.08/s1",
    "POW-9.08/s2",
    "POW-9.08/s3",
    "POW-9.08/s4"
  ],
  "stepBoxes": [
    {
      "id": "POW-9.08/s1",
      "text": "Find the base the negative index belongs to (only the part directly before it)",
      "stepDown": "stay (POW-9.08)"
    },
    {
      "id": "POW-9.08/s2",
      "text": "Flip it: write 1 over the base and make the index positive (a⁻ⁿ = 1/aⁿ)",
      "stepDown": "FRAC-8.01"
    },
    {
      "id": "POW-9.08/s3",
      "text": "Work out the power on the bottom (aⁿ means n copies of a, not a × n)",
      "stepDown": "POW-9.03"
    },
    {
      "id": "POW-9.08/s4",
      "text": "Multiply any number in front by the fraction, then simplify",
      "stepDown": "FRAC-7.04"
    }
  ],
  "mistakes": {
    "POW-9.08/m1": {
      "id": "POW-9.08/m1",
      "did": "worked out 2⁴ and ignored the minus (no flip)",
      "step": "POW-9.08/s2",
      "reveals": [
        "FRAC-8.01"
      ],
      "feedback": "Multiply your answer by 2⁴. Do you get 1? A negative index means flip."
    },
    "POW-9.08/m2": {
      "id": "POW-9.08/m2",
      "did": "put the minus on the answer",
      "step": "POW-9.08/s2",
      "reveals": [
        "POW-9.08"
      ],
      "feedback": "The minus belongs to the index, and it says flip. Is 2⁻⁴ below zero, or a small share of 1?"
    },
    "POW-9.08/m3": {
      "id": "POW-9.08/m3",
      "did": "worked out 2 × 4 = 8 for the bottom instead of 2⁴",
      "step": "POW-9.08/s3",
      "reveals": [
        "POW-9.03"
      ],
      "feedback": "2⁴ means four 2s multiplied: 2 × 2 × 2 × 2."
    },
    "POW-9.08/m4": {
      "id": "POW-9.08/m4",
      "did": "multiplied the base by the negative index (2 × −4)",
      "step": "POW-9.08/s3",
      "reveals": [
        "POW-9.03"
      ],
      "feedback": "The index counts copies of 2. It is not a number to multiply by."
    },
    "POW-9.08/m5": {
      "id": "POW-9.08/m5",
      "did": "flipped, but kept the minus on the fraction",
      "step": "POW-9.08/s2",
      "reveals": [
        "POW-9.08"
      ],
      "feedback": "After the flip, the index is positive and so is the fraction. 1/16 is above 0."
    }
  },
  "templates": []
};
