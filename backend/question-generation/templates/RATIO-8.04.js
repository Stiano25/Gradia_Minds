// RATIO-8.04: generated from concept-brain/lessons/RATIO-8.04.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-8.04",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-8.04/s1",
    "RATIO-8.04/s2",
    "RATIO-8.04/s3",
    "RATIO-8.04/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-8.04/s1",
      "text": "Find the word \"per\": the quantity after it goes on the bottom (you divide by it)",
      "stepDown": "stay (RATIO-8.04)"
    },
    {
      "id": "RATIO-8.04/s2",
      "text": "Divide the other amount by it to get the amount for ONE unit",
      "stepDown": "ROOT-long-division"
    },
    {
      "id": "RATIO-8.04/s3",
      "text": "Write the answer with both units (KSh per kg, km per litre)",
      "stepDown": "stay (RATIO-8.04)"
    },
    {
      "id": "RATIO-8.04/s4",
      "text": "To use the rate or compare two rates: multiply by the number of units, or compare the \"for one\" amounts",
      "stepDown": "RATIO-8.01"
    }
  ],
  "mistakes": {
    "RATIO-8.04/m1": {
      "id": "RATIO-8.04/m1",
      "did": "divided litres by km, which is litres per km",
      "step": "RATIO-8.04/s1",
      "reveals": [
        "RATIO-8.04"
      ],
      "feedback": "The question asks km per litre. Litres go on the bottom. Divide the km by the litres."
    },
    "RATIO-8.04/m2": {
      "id": "RATIO-8.04/m2",
      "did": "multiplied 100 by 8",
      "step": "RATIO-8.04/s2",
      "reveals": [
        "ROOT-whole-numbers-multiply-and-divide"
      ],
      "feedback": "A car cannot travel 800 km on one litre when 8 litres give only 100 km. For ONE litre, divide."
    },
    "RATIO-8.04/m3": {
      "id": "RATIO-8.04/m3",
      "did": "divided 100 by 8 and dropped the remainder",
      "step": "RATIO-8.04/s2",
      "reveals": [
        "ROOT-long-division"
      ],
      "feedback": "8 × 12 = 96, not 100. There are 4 left over. What is 4 out of 8?"
    },
    "RATIO-8.04/m4": {
      "id": "RATIO-8.04/m4",
      "did": "subtracted 8 from 100",
      "step": "RATIO-8.04/s2",
      "reveals": [
        "ROOT-whole-numbers-subtract"
      ],
      "feedback": "Per litre means share equally, not take away. Check: 8 litres at 92 km each would be far more than 100 km."
    }
  },
  "templates": []
};
