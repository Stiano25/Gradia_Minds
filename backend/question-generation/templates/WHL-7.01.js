// WHL-7.01: generated from concept-brain/lessons/WHL-7.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.01/s1",
    "WHL-7.01/s2",
    "WHL-7.01/s3"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.01/s1",
      "text": "Split the number into groups of three from the right and name the groups (ones, thousands, millions)",
      "stepDown": "ROOT-place-value-of-4-6-digit-numbers"
    },
    {
      "id": "WHL-7.01/s2",
      "text": "Find the place of the digit: count from the right (ones, tens, hundreds, then the next group)",
      "stepDown": "ROOT-place-value-of-4-6-digit-numbers"
    },
    {
      "id": "WHL-7.01/s3",
      "text": "Total value = the digit × the place value (write the digit, then the zeros)",
      "stepDown": "ROOT-multiplication-facts"
    }
  ],
  "mistakes": {
    "WHL-7.01/m1": {
      "id": "WHL-7.01/m1",
      "did": "gave the digit itself as its value",
      "step": "WHL-7.01/s3",
      "reveals": [
        "ROOT-place-value-of-4-6-digit-numbers"
      ],
      "feedback": "5 is the digit. The question asks what it is worth here. Which column is it in?"
    },
    "WHL-7.01/m2": {
      "id": "WHL-7.01/m2",
      "did": "counted the 5 as the tens place, ignoring the commas",
      "step": "WHL-7.01/s2",
      "reveals": [
        "WHL-7.01"
      ],
      "feedback": "Is 50 as big as 8,452,630 suggests? Count the places from the right again."
    },
    "WHL-7.01/m3": {
      "id": "WHL-7.01/m3",
      "did": "stopped at the thousands group and took the 5 as thousands",
      "step": "WHL-7.01/s1",
      "reveals": [
        "WHL-7.01"
      ],
      "feedback": "The 5 is in the thousands group, but not the thousands place. Which place inside 452 is it?"
    },
    "WHL-7.01/m4": {
      "id": "WHL-7.01/m4",
      "did": "counted one place too far and named hundred thousands",
      "step": "WHL-7.01/s2",
      "reveals": [
        "WHL-7.01"
      ],
      "feedback": "Count the places from the right: ones, tens, hundreds, thousands, ten thousands. Which one is the 5?"
    }
  },
  "templates": []
};
