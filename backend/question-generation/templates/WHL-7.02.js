// WHL-7.02: generated from concept-brain/lessons/WHL-7.02.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.02",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.02/s1",
    "WHL-7.02/s2",
    "WHL-7.02/s3",
    "WHL-7.02/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.02/s1",
      "text": "Split the words at \"million\" and \"thousand\": the number is a millions part, a thousands part and a rest part",
      "stepDown": "WHL-7.01"
    },
    {
      "id": "WHL-7.02/s2",
      "text": "Write each part as a group of three digits. An empty place gets a 0",
      "stepDown": "WHL-7.01"
    },
    {
      "id": "WHL-7.02/s3",
      "text": "Join the groups from left to right (millions, thousands, rest)",
      "stepDown": "stay (WHL-7.02)"
    },
    {
      "id": "WHL-7.02/s4",
      "text": "Going the other way (digits to words): name each group, then say its word",
      "stepDown": "WHL-7.01"
    }
  ],
  "mistakes": {
    "WHL-7.02/m1": {
      "id": "WHL-7.02/m1",
      "did": "left out the zero that holds the hundred thousands place",
      "step": "WHL-7.02/s2",
      "reveals": [
        "WHL-7.01"
      ],
      "feedback": "Count the digits. A number with millions has seven digits. Is there a hundreds-of-thousands digit?"
    },
    "WHL-7.02/m2": {
      "id": "WHL-7.02/m2",
      "did": "wrote 26 thousand as 260 thousand",
      "step": "WHL-7.02/s2",
      "reveals": [
        "WHL-7.01"
      ],
      "feedback": "Twenty-six thousand is 26 in the thousands group, which is 026. Not 260."
    },
    "WHL-7.02/m3": {
      "id": "WHL-7.02/m3",
      "did": "added 26 and 8 as plain numbers, ignoring thousand",
      "step": "WHL-7.02/s1",
      "reveals": [
        "WHL-7.02"
      ],
      "feedback": "Thousand means times 1,000. Is 26 as big as twenty-six thousand?"
    },
    "WHL-7.02/m4": {
      "id": "WHL-7.02/m4",
      "did": "put the 8 in the tens place instead of the ones",
      "step": "WHL-7.02/s3",
      "reveals": [
        "WHL-7.02"
      ],
      "feedback": "The last group is 008 (eight ones), not 080. Read your number back."
    }
  },
  "templates": []
};
