// RATIO-8.09: generated from concept-brain/lessons/RATIO-8.09.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-8.09",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-8.09/s1",
    "RATIO-8.09/s2",
    "RATIO-8.09/s3",
    "RATIO-8.09/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-8.09/s1",
      "text": "Ask: when one goes up, does the other go **down**? If yes, it is indirect",
      "stepDown": "RATIO-8.08"
    },
    {
      "id": "RATIO-8.09/s2",
      "text": "Multiply the known pair to get the constant total (for example workers × days)",
      "stepDown": "ROOT-multiplication-facts"
    },
    {
      "id": "RATIO-8.09/s3",
      "text": "Divide that total by the new number",
      "stepDown": "ROOT-long-division"
    },
    {
      "id": "RATIO-8.09/s4",
      "text": "Check: more workers must give fewer days (the answer moves the opposite way)",
      "stepDown": "stay (RATIO-8.09)"
    }
  ],
  "mistakes": {
    "RATIO-8.09/m1": {
      "id": "RATIO-8.09/m1",
      "did": "used direct proportion: more workers, more days (12 × 9 ÷ 6)",
      "step": "RATIO-8.09/s1",
      "reveals": [
        "RATIO-8.08"
      ],
      "feedback": "More workers finish sooner. Is 18 days more or fewer than 12?"
    },
    "RATIO-8.09/m2": {
      "id": "RATIO-8.09/m2",
      "did": "stopped after multiplying 6 × 12",
      "step": "RATIO-8.09/s3",
      "reveals": [
        "RATIO-8.09"
      ],
      "feedback": "72 is the total work. Divide by the 9 workers."
    },
    "RATIO-8.09/m3": {
      "id": "RATIO-8.09/m3",
      "did": "added the 3 extra workers to the days (12 + 3)",
      "step": "RATIO-8.09/s2",
      "reveals": [
        "RATIO-8.09"
      ],
      "feedback": "3 more workers do not add 3 days. What stays the same each time?"
    },
    "RATIO-8.09/m4": {
      "id": "RATIO-8.09/m4",
      "did": "divided the total by the old days (72 ÷ 12) instead of by the new workers",
      "step": "RATIO-8.09/s3",
      "reveals": [
        "RATIO-8.09"
      ],
      "feedback": "You are finding days for 9 workers. Divide the total by 9."
    }
  },
  "templates": []
};
