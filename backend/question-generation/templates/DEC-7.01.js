// DEC-7.01: generated from concept-brain/lessons/DEC-7.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-7.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-7.01/s1",
    "DEC-7.01/s2",
    "DEC-7.01/s3",
    "DEC-7.01/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-7.01/s1",
      "text": "Write the column names after the point: tenths, hundredths, thousandths, ten-thousandths",
      "stepDown": "ROOT-decimals-to-hundredths"
    },
    {
      "id": "DEC-7.01/s2",
      "text": "Count from the point (left to right) to the digit, including zeros",
      "stepDown": "stay (DEC-7.01)"
    },
    {
      "id": "DEC-7.01/s3",
      "text": "Total value = the digit × the value of its column",
      "stepDown": "ROOT-multiplication-facts"
    },
    {
      "id": "DEC-7.01/s4",
      "text": "Sense check: the first place after the point is the biggest",
      "stepDown": "stay (DEC-7.01)"
    }
  ],
  "mistakes": {
    "DEC-7.01/m1": {
      "id": "DEC-7.01/m1",
      "did": "skipped the zero and called the 7 tenths",
      "step": "DEC-7.01/s2",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "The 0 is in the tenths place. Count it. The 7 is the second place after the point."
    },
    "DEC-7.01/m2": {
      "id": "DEC-7.01/m2",
      "did": "counted places from the right end of the number",
      "step": "DEC-7.01/s2",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "Start counting from the decimal point, not from the last digit."
    },
    "DEC-7.01/m3": {
      "id": "DEC-7.01/m3",
      "did": "gave the digit instead of its total value",
      "step": "DEC-7.01/s3",
      "reveals": [
        "ROOT-place-value-of-4-6-digit-numbers"
      ],
      "feedback": "7 is only the digit. In which column is it? What is that column worth?"
    },
    "DEC-7.01/m4": {
      "id": "DEC-7.01/m4",
      "did": "mixed up hundredths with hundreds (7 × 100)",
      "step": "DEC-7.01/s1",
      "reveals": [
        "ROOT-decimals-to-hundredths"
      ],
      "feedback": "Hundredths are parts of 1, not lots of 100. They are after the point."
    }
  },
  "templates": []
};
