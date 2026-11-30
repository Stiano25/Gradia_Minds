// DEC-8.04: generated from concept-brain/lessons/DEC-8.04.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-8.04",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-8.04/s1",
    "DEC-8.04/s2",
    "DEC-8.04/s3",
    "DEC-8.04/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-8.04/s1",
      "text": "Count the wanted decimal places and mark the last digit you keep",
      "stepDown": "DEC-7.01"
    },
    {
      "id": "DEC-8.04/s2",
      "text": "Look at the next digit only (the decider)",
      "stepDown": "WHL-7.03"
    },
    {
      "id": "DEC-8.04/s3",
      "text": "Decider 5 or more: add 1 to the kept digit (carry if it is 9). Decider 4 or less: keep it",
      "stepDown": "WHL-7.03"
    },
    {
      "id": "DEC-8.04/s4",
      "text": "Drop every digit after it, but keep a zero at the end if the places are asked for (4.70, not 4.7)",
      "stepDown": "stay (DEC-8.04)"
    }
  ],
  "mistakes": {
    "DEC-8.04/m1": {
      "id": "DEC-8.04/m1",
      "did": "cut off after 2 places without rounding",
      "step": "DEC-8.04/s3",
      "reveals": [
        "DEC-8.04"
      ],
      "feedback": "Look at the next digit, 7. Is it 5 or more? Then the 9 goes up."
    },
    "DEC-8.04/m2": {
      "id": "DEC-8.04/m2",
      "did": "rounded to 1 d.p. or dropped the final zero",
      "step": "DEC-8.04/s4",
      "reveals": [
        "DEC-8.04"
      ],
      "feedback": "4.7 has 1 place. Two decimal places needs two digits after the point."
    },
    "DEC-8.04/m3": {
      "id": "DEC-8.04/m3",
      "did": "wrote 0 for the 9 that became 10 but forgot to carry the 1",
      "step": "DEC-8.04/s3",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "9 + 1 = 10. Write 0 and add the 1 to the 6 next to it."
    },
    "DEC-8.04/m4": {
      "id": "DEC-8.04/m4",
      "did": "kept 3 places (counted one place too many)",
      "step": "DEC-8.04/s1",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "Count the places you want: 2. Which digit is second after the point?"
    },
    "DEC-8.04/m5": {
      "id": "DEC-8.04/m5",
      "did": "rounded to the nearest whole number",
      "step": "DEC-8.04/s1",
      "reveals": [
        "WHL-7.03"
      ],
      "feedback": "The question asks for 2 decimal places, not whole numbers. How many digits after the point?"
    }
  },
  "templates": []
};
