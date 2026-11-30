// INT-9.04: generated from concept-brain/lessons/INT-9.04.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "INT-9.04",
  "pending": true,
  "source": "lesson",
  "steps": [
    "INT-9.04/s1",
    "INT-9.04/s2",
    "INT-9.04/s3",
    "INT-9.04/s4"
  ],
  "stepBoxes": [
    {
      "id": "INT-9.04/s1",
      "text": "Underline what goes first: brackets, then × and ÷, then + and −",
      "stepDown": "stay (INT-9.04)"
    },
    {
      "id": "INT-9.04/s2",
      "text": "Work out the underlined × or ÷ with the sign rule",
      "stepDown": "INT-9.02"
    },
    {
      "id": "INT-9.04/s3",
      "text": "Write the sum again with that answer in its place, keeping its sign",
      "stepDown": "stay (INT-9.04)"
    },
    {
      "id": "INT-9.04/s4",
      "text": "Add and subtract from left to right with the sign rules",
      "stepDown": "INT-9.01"
    }
  ],
  "mistakes": {
    "INT-9.04/m1": {
      "id": "INT-9.04/m1",
      "did": "worked left to right: 3 + 2 = 5, then 5 × (−4)",
      "step": "INT-9.04/s1",
      "reveals": [
        "INT-9.04"
      ],
      "feedback": "× goes before +. What is 2 × (−4) on its own?"
    },
    "INT-9.04/m2": {
      "id": "INT-9.04/m2",
      "did": "2 × (−4) came out as +8, so 3 + 8",
      "step": "INT-9.04/s2",
      "reveals": [
        "INT-9.02"
      ],
      "feedback": "Different signs in a product give a negative. What is 2 × (−4)?"
    },
    "INT-9.04/m3": {
      "id": "INT-9.04/m3",
      "did": "got −8, then did 8 − 3 and dropped the sign",
      "step": "INT-9.04/s4",
      "reveals": [
        "INT-9.01"
      ],
      "feedback": "3 + (−8): which size is bigger, and is it positive or negative?"
    },
    "INT-9.04/m4": {
      "id": "INT-9.04/m4",
      "did": "got −8, then added the sizes, 3 + 8, and kept minus",
      "step": "INT-9.04/s4",
      "reveals": [
        "INT-9.01"
      ],
      "feedback": "3 and −8 have different signs. Add sizes only when the signs match."
    }
  },
  "templates": []
};
