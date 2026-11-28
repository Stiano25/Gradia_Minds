// POW-9.07: generated from concept-brain/lessons/POW-9.07.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-9.07",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-9.07/s1",
    "POW-9.07/s2",
    "POW-9.07/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-9.07/s1",
      "text": "Find what the 0 belongs to: only the one thing directly before it (a bracket counts as one thing)",
      "stepDown": "stay (POW-9.07)"
    },
    {
      "id": "POW-9.07/s2",
      "text": "Replace that part by 1 (a number or letter to the power 0 is 1)",
      "stepDown": "POW-9.05"
    },
    {
      "id": "POW-9.07/s3",
      "text": "Finish the rest of the sum with the 1 in place (multiply, add)",
      "stepDown": "ROOT-multiplication-facts"
    }
  ],
  "mistakes": {
    "POW-9.07/m1": {
      "id": "POW-9.07/m1",
      "did": "took a number to the power 0 as 0",
      "step": "POW-9.07/s2",
      "reveals": [
        "POW-9.05"
      ],
      "feedback": "Try 2³ ÷ 2³. What do you get with plain division? The law gives 2⁰."
    },
    "POW-9.07/m2": {
      "id": "POW-9.07/m2",
      "did": "ignored the 0 index and kept the base (3 × 2 + 4)",
      "step": "POW-9.07/s2",
      "reveals": [
        "POW-9.05"
      ],
      "feedback": "2⁰ is not 2. Divide 2 by 2, then write that as a power."
    },
    "POW-9.07/m3": {
      "id": "POW-9.07/m3",
      "did": "spread the 0 over 3 × 2, giving (3 × 2)⁰ = 1, and then added 1",
      "step": "POW-9.07/s1",
      "reveals": [
        "POW-9.07"
      ],
      "feedback": "The 0 touches only the 2. Is there a bracket round 3 × 2?"
    },
    "POW-9.07/m4": {
      "id": "POW-9.07/m4",
      "did": "found 3 × 2⁰ = 3 and dropped the + 4⁰",
      "step": "POW-9.07/s3",
      "reveals": [
        "POW-9.07"
      ],
      "feedback": "There are two parts to add. What is 4⁰?"
    }
  },
  "templates": []
};
