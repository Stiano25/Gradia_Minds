// INT-8.02: generated from concept-brain/lessons/INT-8.02.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "INT-8.02",
  "pending": true,
  "source": "lesson",
  "steps": [
    "INT-8.02/s1",
    "INT-8.02/s2",
    "INT-8.02/s3",
    "INT-8.02/s4"
  ],
  "stepBoxes": [
    {
      "id": "INT-8.02/s1",
      "text": "Draw the line: mark 0, positives to the right, negatives to the left, equal gaps",
      "stepDown": "ROOT-whole-number-line"
    },
    {
      "id": "INT-8.02/s2",
      "text": "Place each number by its distance from 0, on its own side",
      "stepDown": "INT-8.01"
    },
    {
      "id": "INT-8.02/s3",
      "text": "Read left to right: further left means smaller",
      "stepDown": "stay (INT-8.02)"
    },
    {
      "id": "INT-8.02/s4",
      "text": "Write the answer in the order asked (smallest first, or largest first, or with < and >)",
      "stepDown": "stay (INT-8.02)"
    }
  ],
  "mistakes": {
    "INT-8.02/m1": {
      "id": "INT-8.02/m1",
      "did": "thought −5 is bigger than −2 because 5 is bigger than 2",
      "step": "INT-8.02/s3",
      "reveals": [
        "INT-8.02"
      ],
      "feedback": "Which is further left, −5 or −2? Which is colder?"
    },
    "INT-8.02/m2": {
      "id": "INT-8.02/m2",
      "did": "picked the number with the smallest size, ignoring signs",
      "step": "INT-8.02/s3",
      "reveals": [
        "INT-8.02"
      ],
      "feedback": "Is any number on your line to the left of 0?"
    },
    "INT-8.02/m3": {
      "id": "INT-8.02/m3",
      "did": "read the line from the right and chose the largest",
      "step": "INT-8.02/s3",
      "reveals": [
        "INT-8.02"
      ],
      "feedback": "Smallest is on the left. Which end did you read from?"
    },
    "INT-8.02/m4": {
      "id": "INT-8.02/m4",
      "did": "placed −5 on the right side of 0 (dropped the sign)",
      "step": "INT-8.02/s2",
      "reveals": [
        "INT-8.01"
      ],
      "feedback": "Is −5 above zero or below zero? Which side does it go?"
    }
  },
  "templates": []
};
