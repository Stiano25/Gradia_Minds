// RATIO-R.01: generated from concept-brain/lessons/RATIO-R.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-R.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-R.01/s1",
    "RATIO-R.01/s2",
    "RATIO-R.01/s3",
    "RATIO-R.01/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-R.01/s1",
      "text": "Write the percentage as a fraction out of 100, then simplify it",
      "stepDown": "ROOT-fractions-simplify-fractions"
    },
    {
      "id": "RATIO-R.01/s2",
      "text": "Divide the quantity by the bottom number of the fraction",
      "stepDown": "ROOT-fraction-of-a-quantity"
    },
    {
      "id": "RATIO-R.01/s3",
      "text": "Multiply that answer by the top number",
      "stepDown": "ROOT-multiplication-facts"
    },
    {
      "id": "RATIO-R.01/s4",
      "text": "Sense check: is it between the easy percentages on either side (10%, 25%, 50%)?",
      "stepDown": "stay (RATIO-R.01)"
    }
  ],
  "mistakes": {
    "RATIO-R.01/m1": {
      "id": "RATIO-R.01/m1",
      "did": "multiplied 350 by 30 and forgot \"out of 100\"",
      "step": "RATIO-R.01/s1",
      "reveals": [
        "RATIO-R.01"
      ],
      "feedback": "A part of 350 cannot be bigger than 350. 30% means 30 out of 100. Divide by 100 too."
    },
    "RATIO-R.01/m2": {
      "id": "RATIO-R.01/m2",
      "did": "wrote 30% as 0.03 instead of 0.30",
      "step": "RATIO-R.01/s1",
      "reveals": [
        "ROOT-decimals-to-hundredths"
      ],
      "feedback": "30% is 30/100. 10% of 350 is already 35, so 30% is more than 35."
    },
    "RATIO-R.01/m3": {
      "id": "RATIO-R.01/m3",
      "did": "divided by 10 and stopped, forgot to multiply by the top number 3",
      "step": "RATIO-R.01/s3",
      "reveals": [
        "ROOT-fraction-of-a-quantity"
      ],
      "feedback": "35 is 10% (one tenth). You need 3 tenths."
    },
    "RATIO-R.01/m4": {
      "id": "RATIO-R.01/m4",
      "did": "took 30 away from 350",
      "step": "RATIO-R.01/s1",
      "reveals": [
        "ROOT-fraction-of-a-quantity"
      ],
      "feedback": "30% of 350 is a part of 350, not 350 minus 30. 30% means 30 out of every 100."
    }
  },
  "templates": []
};
