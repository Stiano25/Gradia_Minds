// DEC-R.01: generated from concept-brain/lessons/DEC-R.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-R.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-R.01/s1",
    "DEC-R.01/s2",
    "DEC-R.01/s3",
    "DEC-R.01/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-R.01/s1",
      "text": "Count the zeros in 10, 100 or 1000",
      "stepDown": "ROOT-place-value-of-4-6-digit-numbers"
    },
    {
      "id": "DEC-R.01/s2",
      "text": "To multiply, move the point that many places to the right (fill gaps with zeros)",
      "stepDown": "ROOT-decimals-to-hundredths"
    },
    {
      "id": "DEC-R.01/s3",
      "text": "To divide, move the point that many places to the left",
      "stepDown": "ROOT-decimals-to-hundredths"
    },
    {
      "id": "DEC-R.01/s4",
      "text": "Sense check: multiplying makes it bigger, dividing makes it smaller",
      "stepDown": "stay (DEC-R.01)"
    }
  ],
  "mistakes": {
    "DEC-R.01/m1": {
      "id": "DEC-R.01/m1",
      "did": "moved the point 1 place, as if × 10",
      "step": "DEC-R.01/s1",
      "reveals": [
        "ROOT-place-value-of-4-6-digit-numbers"
      ],
      "feedback": "100 has two zeros. Move the point two places."
    },
    "DEC-R.01/m2": {
      "id": "DEC-R.01/m2",
      "did": "moved the point 3 places, as if × 1000",
      "step": "DEC-R.01/s1",
      "reveals": [
        "ROOT-place-value-of-4-6-digit-numbers"
      ],
      "feedback": "Count the zeros in 100: there are 2, not 3."
    },
    "DEC-R.01/m3": {
      "id": "DEC-R.01/m3",
      "did": "added zeros after the point (6.700)",
      "step": "DEC-R.01/s2",
      "reveals": [
        "DEC-R.01"
      ],
      "feedback": "6.700 is the same as 6.7. Multiplying by 100 must make it bigger. Slide the digits instead."
    },
    "DEC-R.01/m4": {
      "id": "DEC-R.01/m4",
      "did": "moved the point left instead of right (6.7 ÷ 100)",
      "step": "DEC-R.01/s2",
      "reveals": [
        "ROOT-decimals-to-hundredths"
      ],
      "feedback": "Times makes it bigger. Which way does the point go to make it bigger?"
    }
  },
  "templates": []
};
