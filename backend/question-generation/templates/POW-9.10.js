// POW-9.10: generated from concept-brain/lessons/POW-9.10.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-9.10",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-9.10/s1",
    "POW-9.10/s2",
    "POW-9.10/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-9.10/s1",
      "text": "Write the number as a power of 10 (a number below 1 gives a negative index)",
      "stepDown": "POW-9.08"
    },
    {
      "id": "POW-9.10/s2",
      "text": "The log is the index: log of 10ⁿ is n (log asks \"10 to what power gives this number?\")",
      "stepDown": "stay (POW-9.10)"
    },
    {
      "id": "POW-9.10/s3",
      "text": "If the question has several logs, find each log first, then add or subtract the answers",
      "stepDown": "INT-9.01"
    }
  ],
  "mistakes": {
    "POW-9.10/m1": {
      "id": "POW-9.10/m1",
      "did": "wrote 0.001 as 10³ (lost the minus)",
      "step": "POW-9.10/s1",
      "reveals": [
        "POW-9.08"
      ],
      "feedback": "10³ is 1000. 0.001 is a thousandth, below 1. Which index flips it to 1/1000?"
    },
    "POW-9.10/m2": {
      "id": "POW-9.10/m2",
      "did": "counted the zeros after the point (two)",
      "step": "POW-9.10/s1",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "0.001 = 1/1000. How many 10s are in 1000?"
    },
    "POW-9.10/m3": {
      "id": "POW-9.10/m3",
      "did": "counted all four digits of 0.001 (0, 0, 0, 1)",
      "step": "POW-9.10/s1",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "10⁻⁴ is 0.0001, one zero too many. Which power gives 0.001?"
    },
    "POW-9.10/m4": {
      "id": "POW-9.10/m4",
      "did": "took the reciprocal of the log of 1000 instead of a negative index",
      "step": "POW-9.10/s2",
      "reveals": [
        "POW-9.08"
      ],
      "feedback": "The index of 1/10³ is −3, not 1/3. The log is the index."
    }
  },
  "templates": []
};
