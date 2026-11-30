// DEC-8.05: generated from concept-brain/lessons/DEC-8.05.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-8.05",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-8.05/s1",
    "DEC-8.05/s2",
    "DEC-8.05/s3",
    "DEC-8.05/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-8.05/s1",
      "text": "Find the first significant figure: the first digit from the left that is not zero",
      "stepDown": "DEC-7.01"
    },
    {
      "id": "DEC-8.05/s2",
      "text": "Count the figures you must keep, starting at that digit (zeros after it do count)",
      "stepDown": "stay (DEC-8.05)"
    },
    {
      "id": "DEC-8.05/s3",
      "text": "Look at the next digit: 5 or more, round up; 4 or less, keep",
      "stepDown": "DEC-8.04"
    },
    {
      "id": "DEC-8.05/s4",
      "text": "Fill the gap: keep the place values (zeros at the front, zeros at the end of a whole number)",
      "stepDown": "WHL-7.03"
    }
  ],
  "mistakes": {
    "DEC-8.05/m1": {
      "id": "DEC-8.05/m1",
      "did": "counted 2 decimal places instead of 2 significant figures",
      "step": "DEC-8.05/s1",
      "reveals": [
        "DEC-8.04"
      ],
      "feedback": "That is 2 decimal places. A significant figure starts at the first digit that is not zero."
    },
    "DEC-8.05/m2": {
      "id": "DEC-8.05/m2",
      "did": "kept the right two figures but cut off without rounding up",
      "step": "DEC-8.05/s3",
      "reveals": [
        "DEC-8.05"
      ],
      "feedback": "Look at the next digit. It is 6. Does the 0 stay?"
    },
    "DEC-8.05/m3": {
      "id": "DEC-8.05/m3",
      "did": "kept 3 figures",
      "step": "DEC-8.05/s2",
      "reveals": [
        "DEC-8.05"
      ],
      "feedback": "Count again from the 4. You were asked for 2 figures."
    },
    "DEC-8.05/m4": {
      "id": "DEC-8.05/m4",
      "did": "lost one zero at the front when writing the answer",
      "step": "DEC-8.05/s4",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "Your answer is 10 times too big. Count the zeros after the point again."
    },
    "DEC-8.05/m5": {
      "id": "DEC-8.05/m5",
      "did": "kept only 1 figure",
      "step": "DEC-8.05/s2",
      "reveals": [
        "DEC-8.05"
      ],
      "feedback": "You must keep 4 and 0. Keep both."
    }
  },
  "templates": []
};
