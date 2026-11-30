// WHL-7.10: generated from concept-brain/lessons/WHL-7.10.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.10",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.10/s1",
    "WHL-7.10/s2",
    "WHL-7.10/s3",
    "WHL-7.10/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.10/s1",
      "text": "Cut off the end of the number: the last two digits for 4, the last three digits for 8.",
      "stepDown": "WHL-7.01"
    },
    {
      "id": "WHL-7.10/s2",
      "text": "Test for 4: is the number from the last two digits in the 4 table? (halve it twice)",
      "stepDown": "WHL-7.08"
    },
    {
      "id": "WHL-7.10/s3",
      "text": "Test for 8: is the number from the last three digits in the 8 table? (halve it three times)",
      "stepDown": "stay (WHL-7.10)"
    },
    {
      "id": "WHL-7.10/s4",
      "text": "Give the verdict for each. Divisible by 8 means divisible by 4, but divisible by 4 does not mean divisible by 8.",
      "stepDown": "stay (WHL-7.10)"
    }
  ],
  "mistakes": {
    "WHL-7.10/m1": {
      "id": "WHL-7.10/m1",
      "did": "saw 12 is divisible by 4 and stopped, so called 5 012 divisible by 8",
      "step": "WHL-7.10/s3",
      "reveals": [
        "WHL-7.10"
      ],
      "feedback": "5 012 passes the test for 4. Does 8 go into 5 012? Look at the last three digits, 012."
    },
    "WHL-7.10/m2": {
      "id": "WHL-7.10/m2",
      "did": "wanted an even number, using the test for 2",
      "step": "WHL-7.10/s2",
      "reveals": [
        "WHL-7.10",
        "WHL-7.08"
      ],
      "feedback": "Even is only the start. For 8, test the last three digits: is 212 in the 8 table?"
    },
    "WHL-7.10/m3": {
      "id": "WHL-7.10/m3",
      "did": "put the digit 4 because the number is tested for 4",
      "step": "WHL-7.10/s3",
      "reveals": [
        "WHL-7.10"
      ],
      "feedback": "The digit goes in the hundreds place of the last three digits. Is 412 in the 8 table?"
    },
    "WHL-7.10/m4": {
      "id": "WHL-7.10/m4",
      "did": "put the digit 8 because the test is for 8",
      "step": "WHL-7.10/s3",
      "reveals": [
        "WHL-7.10",
        "WHL-7.01"
      ],
      "feedback": "812 ÷ 8 leaves a remainder. Try each digit and halve 3 times."
    }
  },
  "templates": []
};
