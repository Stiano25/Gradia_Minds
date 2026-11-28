// WHL-7.04: generated from concept-brain/lessons/WHL-7.04.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.04",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.04/s1",
    "WHL-7.04/s2",
    "WHL-7.04/s3",
    "WHL-7.04/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.04/s1",
      "text": "Underline each number and decide the operation each sentence needs",
      "stepDown": "stay (WHL-7.04)"
    },
    {
      "id": "WHL-7.04/s2",
      "text": "Do the multiplying or adding first to get the total",
      "stepDown": "ROOT-multiplication-facts"
    },
    {
      "id": "WHL-7.04/s3",
      "text": "Do the sharing or grouping step (divide)",
      "stepDown": "ROOT-long-division"
    },
    {
      "id": "WHL-7.04/s4",
      "text": "Sense-check by rounding the numbers and estimating",
      "stepDown": "WHL-7.03"
    }
  ],
  "mistakes": {
    "WHL-7.04/m1": {
      "id": "WHL-7.04/m1",
      "did": "stopped after the total and never divided into bags",
      "step": "WHL-7.04/s3",
      "reveals": [
        "ROOT-long-division"
      ],
      "feedback": "81,000 is kilograms. The question asks for bags. How many 90 kg fit in 81,000?"
    },
    "WHL-7.04/m2": {
      "id": "WHL-7.04/m2",
      "did": "divided one day by 90 and forgot the 18 days",
      "step": "WHL-7.04/s1",
      "reveals": [
        "WHL-7.04"
      ],
      "feedback": "The maize is collected for 18 days. Did your calculation use all the days?"
    },
    "WHL-7.04/m3": {
      "id": "WHL-7.04/m3",
      "did": "divided 4,500 by 18 instead of multiplying",
      "step": "WHL-7.04/s1",
      "reveals": [
        "WHL-7.04"
      ],
      "feedback": "Each day gives 4,500 kg. Over 18 days, is the total bigger or smaller than 4,500?"
    },
    "WHL-7.04/m4": {
      "id": "WHL-7.04/m4",
      "did": "divided by 9 instead of 90, losing a zero",
      "step": "WHL-7.04/s3",
      "reveals": [
        "ROOT-long-division"
      ],
      "feedback": "Round to check: 81,000 is about 80,000. Bags of 90 are about 100 kg. Is 9,000 bags sensible?"
    }
  },
  "templates": []
};
