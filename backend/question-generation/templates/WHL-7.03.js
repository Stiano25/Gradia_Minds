// WHL-7.03: generated from concept-brain/lessons/WHL-7.03.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.03",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.03/s1",
    "WHL-7.03/s2",
    "WHL-7.03/s3",
    "WHL-7.03/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.03/s1",
      "text": "Underline the digit in the place you are rounding to",
      "stepDown": "WHL-7.01"
    },
    {
      "id": "WHL-7.03/s2",
      "text": "Look at the digit just to its right",
      "stepDown": "WHL-7.01"
    },
    {
      "id": "WHL-7.03/s3",
      "text": "5 or more: add 1 to the underlined digit. 4 or less: leave it",
      "stepDown": "stay (WHL-7.03)"
    },
    {
      "id": "WHL-7.03/s4",
      "text": "Change every digit to the right of it into 0",
      "stepDown": "WHL-7.01"
    }
  ],
  "mistakes": {
    "WHL-7.03/m1": {
      "id": "WHL-7.03/m1",
      "did": "cut the number off and never rounded up",
      "step": "WHL-7.03/s3",
      "reveals": [
        "WHL-7.03"
      ],
      "feedback": "The next digit is 8. Is 6,485,372 nearer 6,400,000 or 6,500,000?"
    },
    "WHL-7.03/m2": {
      "id": "WHL-7.03/m2",
      "did": "rounded to the nearest million, the wrong place",
      "step": "WHL-7.03/s1",
      "reveals": [
        "WHL-7.01"
      ],
      "feedback": "The question asks for hundred thousands. Underline that digit first."
    },
    "WHL-7.03/m3": {
      "id": "WHL-7.03/m3",
      "did": "rounded to the nearest ten thousand, the wrong place",
      "step": "WHL-7.03/s1",
      "reveals": [
        "WHL-7.01"
      ],
      "feedback": "Count the places again: ones, tens, hundreds, thousands, ten thousands, hundred thousands."
    },
    "WHL-7.03/m4": {
      "id": "WHL-7.03/m4",
      "did": "rounded to the nearest thousand, the wrong place",
      "step": "WHL-7.03/s1",
      "reveals": [
        "WHL-7.01"
      ],
      "feedback": "How many zeros should a number rounded to hundred thousands end with?"
    }
  },
  "templates": []
};
