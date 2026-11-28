// POW-9.01: generated from concept-brain/lessons/POW-9.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-9.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-9.01/s1",
    "POW-9.01/s2",
    "POW-9.01/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-9.01/s1",
      "text": "Write the number as three factors: n × n × n (not n × 3)",
      "stepDown": "POW-7.01"
    },
    {
      "id": "POW-9.01/s2",
      "text": "Multiply the first two: n × n, which is the square",
      "stepDown": "ROOT-multiplication-facts"
    },
    {
      "id": "POW-9.01/s3",
      "text": "Multiply that result by n once more, and stop",
      "stepDown": "stay (POW-9.01)"
    }
  ],
  "mistakes": {
    "POW-9.01/m1": {
      "id": "POW-9.01/m1",
      "did": "multiplied the base by the index (7 × 3)",
      "step": "POW-9.01/s1",
      "reveals": [
        "POW-9.03"
      ],
      "feedback": "7³ means three 7s multiplied together, not 7 times 3. Write 7 × 7 × 7."
    },
    "POW-9.01/m2": {
      "id": "POW-9.01/m2",
      "did": "stopped after the square",
      "step": "POW-9.01/s3",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "49 is 7². A cube needs one more 7. Multiply 49 by 7."
    },
    "POW-9.01/m3": {
      "id": "POW-9.01/m3",
      "did": "multiplied the square by itself (49 × 49)",
      "step": "POW-9.01/s3",
      "reveals": [
        "POW-9.03"
      ],
      "feedback": "7³ has three 7s. 49 × 49 uses four. Multiply 49 by just one more 7."
    },
    "POW-9.01/m4": {
      "id": "POW-9.01/m4",
      "did": "added the base and the index (7 + 3)",
      "step": "POW-9.01/s1",
      "reveals": [
        "POW-9.03"
      ],
      "feedback": "The small 3 counts how many 7s to multiply. Write them out."
    }
  },
  "templates": []
};
