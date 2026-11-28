// POW-7.01: generated from concept-brain/lessons/POW-7.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-7.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-7.01/s1",
    "POW-7.01/s2",
    "POW-7.01/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-7.01/s1",
      "text": "Read the small 2: it says how many copies of the number to multiply (two copies)",
      "stepDown": "stay (POW-7.01)"
    },
    {
      "id": "POW-7.01/s2",
      "text": "Write the number twice with × between: n × n",
      "stepDown": "stay (POW-7.01)"
    },
    {
      "id": "POW-7.01/s3",
      "text": "Multiply, using a multiplication fact",
      "stepDown": "ROOT-multiplication-facts"
    }
  ],
  "mistakes": {
    "POW-7.01/m1": {
      "id": "POW-7.01/m1",
      "did": "multiplied the number by the index (7 × 2)",
      "step": "POW-7.01/s1",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "The small 2 says how many 7s to multiply. 7 × 7 is a square of 7 rows of 7."
    },
    "POW-7.01/m2": {
      "id": "POW-7.01/m2",
      "did": "added the number and the index (7 + 2)",
      "step": "POW-7.01/s1",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "The small 2 is not added. It means two copies of 7 are multiplied."
    },
    "POW-7.01/m3": {
      "id": "POW-7.01/m3",
      "did": "wrote the index next to the number",
      "step": "POW-7.01/s2",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "7² is not 7 and 2 side by side. Write 7 × 7 first."
    },
    "POW-7.01/m4": {
      "id": "POW-7.01/m4",
      "did": "wrote 7 × 7 but used the wrong multiplication fact (7 × 6)",
      "step": "POW-7.01/s3",
      "reveals": [
        "ROOT-multiplication-facts"
      ],
      "feedback": "Check 7 × 7 on the table. 7 × 6 is the one before."
    }
  },
  "templates": []
};
