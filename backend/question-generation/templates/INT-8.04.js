// INT-8.04: generated from concept-brain/lessons/INT-8.04.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "INT-8.04",
  "pending": true,
  "source": "lesson",
  "steps": [
    "INT-8.04/s1",
    "INT-8.04/s2",
    "INT-8.04/s3",
    "INT-8.04/s4"
  ],
  "stepBoxes": [
    {
      "id": "INT-8.04/s1",
      "text": "Put a dot at the first number, on its own side of 0",
      "stepDown": "INT-8.02"
    },
    {
      "id": "INT-8.04/s2",
      "text": "Look at the sign of the number you take away: take away a positive, move left; take away a negative, move right",
      "stepDown": "INT-8.03"
    },
    {
      "id": "INT-8.04/s3",
      "text": "Move that many steps (count the jumps, not the dots)",
      "stepDown": "ROOT-whole-number-line"
    },
    {
      "id": "INT-8.04/s4",
      "text": "Read the number you land on, with its sign",
      "stepDown": "INT-8.02"
    }
  ],
  "mistakes": {
    "INT-8.04/m1": {
      "id": "INT-8.04/m1",
      "did": "treated it as 4 − 3, or moved right from −3",
      "step": "INT-8.04/s2",
      "reveals": [
        "INT-8.03",
        "INT-9.01"
      ],
      "feedback": "You take away 4, a positive. Which way does that move you?"
    },
    "INT-8.04/m2": {
      "id": "INT-8.04/m2",
      "did": "ignored the minus on 3 and worked out 3 − 4",
      "step": "INT-8.04/s1",
      "reveals": [
        "INT-8.02"
      ],
      "feedback": "Where does the dot start? Is −3 left or right of 0?"
    },
    "INT-8.04/m3": {
      "id": "INT-8.04/m3",
      "did": "added the sizes 3 + 4 and lost the sign",
      "step": "INT-8.04/s4",
      "reveals": [
        "INT-8.02"
      ],
      "feedback": "Which side of 0 did you finish? Is your answer less than −3?"
    },
    "INT-8.04/m4": {
      "id": "INT-8.04/m4",
      "did": "counted the starting dot as step 1, so moved only 3 steps",
      "step": "INT-8.04/s3",
      "reveals": [
        "ROOT-whole-number-line"
      ],
      "feedback": "Count jumps, not dots. 4 jumps left from −3 lands where?"
    }
  },
  "templates": []
};
