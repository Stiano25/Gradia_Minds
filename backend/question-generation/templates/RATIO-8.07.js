// RATIO-8.07: generated from concept-brain/lessons/RATIO-8.07.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-8.07",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-8.07/s1",
    "RATIO-8.07/s2",
    "RATIO-8.07/s3"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-8.07/s1",
      "text": "Find the change: bigger number minus smaller number",
      "stepDown": "ROOT-whole-numbers-subtract"
    },
    {
      "id": "RATIO-8.07/s2",
      "text": "Divide the change by the **original** (the number you started from)",
      "stepDown": "RATIO-R.01"
    },
    {
      "id": "RATIO-8.07/s3",
      "text": "Multiply by 100 and write % with the word increase or decrease",
      "stepDown": "RATIO-R.01"
    }
  ],
  "mistakes": {
    "RATIO-8.07/m1": {
      "id": "RATIO-8.07/m1",
      "did": "divided the change by the new value (10 ÷ 50)",
      "step": "RATIO-8.07/s2",
      "reveals": [
        "RATIO-8.07"
      ],
      "feedback": "Which number did the price start at? Divide by that."
    },
    "RATIO-8.07/m2": {
      "id": "RATIO-8.07/m2",
      "did": "divided new by old and never took the change",
      "step": "RATIO-8.07/s1",
      "reveals": [
        "RATIO-8.07"
      ],
      "feedback": "125% is the whole new price. How much extra is there?"
    },
    "RATIO-8.07/m3": {
      "id": "RATIO-8.07/m3",
      "did": "forgot to multiply by 100",
      "step": "RATIO-8.07/s3",
      "reveals": [
        "RATIO-R.01"
      ],
      "feedback": "A percentage is out of 100. What is 0.25 as a percentage?"
    },
    "RATIO-8.07/m4": {
      "id": "RATIO-8.07/m4",
      "did": "wrote the change itself as the percentage",
      "step": "RATIO-8.07/s2",
      "reveals": [
        "RATIO-R.01"
      ],
      "feedback": "10 is a number of shillings. Compare it with 40 first."
    },
    "RATIO-8.07/m5": {
      "id": "RATIO-8.07/m5",
      "did": "divided old by new (40 ÷ 50)",
      "step": "RATIO-8.07/s2",
      "reveals": [
        "RATIO-8.07"
      ],
      "feedback": "The price went up. Can the increase be 80%? Put the original underneath."
    }
  },
  "templates": []
};
