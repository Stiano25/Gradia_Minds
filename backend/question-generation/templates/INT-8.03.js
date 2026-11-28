// INT-8.03: generated from concept-brain/lessons/INT-8.03.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "INT-8.03",
  "pending": true,
  "source": "lesson",
  "steps": [
    "INT-8.03/s1",
    "INT-8.03/s2",
    "INT-8.03/s3",
    "INT-8.03/s4"
  ],
  "stepBoxes": [
    {
      "id": "INT-8.03/s1",
      "text": "Put a dot at the first number, on its own side of 0",
      "stepDown": "INT-8.02"
    },
    {
      "id": "INT-8.03/s2",
      "text": "Look at the sign of the number you add: plus moves right, minus moves left",
      "stepDown": "stay (INT-8.03)"
    },
    {
      "id": "INT-8.03/s3",
      "text": "Move that many steps (count the jumps, not the dots)",
      "stepDown": "ROOT-whole-number-line"
    },
    {
      "id": "INT-8.03/s4",
      "text": "Read the number you land on, with its sign",
      "stepDown": "INT-8.02"
    }
  ],
  "mistakes": {
    "INT-8.03/m1": {
      "id": "INT-8.03/m1",
      "did": "ignored the minus and started at +5",
      "step": "INT-8.03/s1",
      "reveals": [
        "INT-8.02"
      ],
      "feedback": "Where is −5 on the line, left or right of 0?"
    },
    "INT-8.03/m2": {
      "id": "INT-8.03/m2",
      "did": "moved left for the 3, so both moves went left",
      "step": "INT-8.03/s2",
      "reveals": [
        "INT-8.03"
      ],
      "feedback": "You are adding +3. Which way does a plus move you?"
    },
    "INT-8.03/m3": {
      "id": "INT-8.03/m3",
      "did": "found the gap 5 − 3 = 2 and wrote it without the sign",
      "step": "INT-8.03/s4",
      "reveals": [
        "INT-8.02"
      ],
      "feedback": "Did you finish left or right of 0? Check your landing point."
    },
    "INT-8.03/m4": {
      "id": "INT-8.03/m4",
      "did": "counted the starting dot as step 1, so moved only 2 steps",
      "step": "INT-8.03/s3",
      "reveals": [
        "ROOT-whole-number-line"
      ],
      "feedback": "Count jumps, not dots. 3 jumps from −5 is where?"
    }
  },
  "templates": []
};
