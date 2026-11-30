// RATIO-8.01: generated from concept-brain/lessons/RATIO-8.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-8.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-8.01/s1",
    "RATIO-8.01/s2",
    "RATIO-8.01/s3",
    "RATIO-8.01/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-8.01/s1",
      "text": "Write both quantities in the same unit (skip if they already are)",
      "stepDown": "ROOT-grams-and-kilograms"
    },
    {
      "id": "RATIO-8.01/s2",
      "text": "Find the GCD of the two numbers",
      "stepDown": "WHL-7.14"
    },
    {
      "id": "RATIO-8.01/s3",
      "text": "Divide both numbers by the GCD, keeping the order of the question",
      "stepDown": "ROOT-whole-numbers-divide"
    },
    {
      "id": "RATIO-8.01/s4",
      "text": "Check that the two new numbers share no common factor",
      "stepDown": "stay (RATIO-8.01)"
    }
  ],
  "mistakes": {
    "RATIO-8.01/m1": {
      "id": "RATIO-8.01/m1",
      "did": "divided 600 and 2 by 2 without changing the units",
      "step": "RATIO-8.01/s1",
      "reveals": [
        "ROOT-grams-and-kilograms"
      ],
      "feedback": "One part is grams and one is kilograms. Write 2 kg in grams first."
    },
    "RATIO-8.01/m2": {
      "id": "RATIO-8.01/m2",
      "did": "changed 2 kg to 20 g instead of 2000 g",
      "step": "RATIO-8.01/s1",
      "reveals": [
        "ROOT-grams-and-kilograms"
      ],
      "feedback": "1 kg is 1000 g. So how many grams is 2 kg?"
    },
    "RATIO-8.01/m3": {
      "id": "RATIO-8.01/m3",
      "did": "divided both by 100, missing that they share a bigger factor",
      "step": "RATIO-8.01/s2",
      "reveals": [
        "WHL-7.14"
      ],
      "feedback": "6 and 20 both divide by 2. Look for the GCD of 600 and 2000, not just any common factor."
    },
    "RATIO-8.01/m4": {
      "id": "RATIO-8.01/m4",
      "did": "divided both by 2 once and stopped",
      "step": "RATIO-8.01/s4",
      "reveals": [
        "WHL-7.14"
      ],
      "feedback": "300 and 1000 still share factors. Check the two numbers again."
    },
    "RATIO-8.01/m5": {
      "id": "RATIO-8.01/m5",
      "did": "wrote the parts in the wrong order",
      "step": "RATIO-8.01/s3",
      "reveals": [
        "RATIO-8.01"
      ],
      "feedback": "The question says grams first. Which number goes first?"
    }
  },
  "templates": []
};
