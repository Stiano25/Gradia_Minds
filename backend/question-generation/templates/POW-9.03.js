// POW-9.03: generated from concept-brain/lessons/POW-9.03.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-9.03",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-9.03/s1",
    "POW-9.03/s2",
    "POW-9.03/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-9.03/s1",
      "text": "Find the repeated factor: this is the base",
      "stepDown": "ROOT-multiplication-as-repeated-addition"
    },
    {
      "id": "POW-9.03/s2",
      "text": "Count how many times it is written: this is the index",
      "stepDown": "POW-7.01"
    },
    {
      "id": "POW-9.03/s3",
      "text": "Write the base with the index as a small raised number (base^index); write each different factor as its own power",
      "stepDown": "POW-9.01"
    }
  ],
  "mistakes": {
    "POW-9.03/m1": {
      "id": "POW-9.03/m1",
      "did": "multiplied the base by how many there are (3 × 5)",
      "step": "POW-9.03/s3",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "3 × 5 adds five 3s. This is five 3s multiplied together. Count them, then raise the index."
    },
    "POW-9.03/m2": {
      "id": "POW-9.03/m2",
      "did": "swapped the base and the index",
      "step": "POW-9.03/s3",
      "reveals": [
        "POW-9.01"
      ],
      "feedback": "The thing repeated is the base. What is written five times, 3 or 5?"
    },
    "POW-9.03/m3": {
      "id": "POW-9.03/m3",
      "did": "counted the × signs instead of the 3s",
      "step": "POW-9.03/s2",
      "reveals": [
        "POW-7.01"
      ],
      "feedback": "Count the 3s, not the signs between them. How many 3s?"
    },
    "POW-9.03/m4": {
      "id": "POW-9.03/m4",
      "did": "wrote the base and the count side by side",
      "step": "POW-9.03/s3",
      "reveals": [
        "POW-9.01"
      ],
      "feedback": "Write the 5 small and raised above the 3. 35 would mean thirty-five."
    }
  },
  "templates": []
};
