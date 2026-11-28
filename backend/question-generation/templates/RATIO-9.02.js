// RATIO-9.02: generated from concept-brain/lessons/RATIO-9.02.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-9.02",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-9.02/s1",
    "RATIO-9.02/s2",
    "RATIO-9.02/s3",
    "RATIO-9.02/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-9.02/s1",
      "text": "Find the work one worker does in one day: job size ÷ (workers × days)",
      "stepDown": "ROOT-long-division"
    },
    {
      "id": "RATIO-9.02/s2",
      "text": "Multiply by the new number of workers: the work the group does in one day",
      "stepDown": "ROOT-multiplication-facts"
    },
    {
      "id": "RATIO-9.02/s3",
      "text": "Divide the work still to do by the group's work per day to get the days",
      "stepDown": "stay (RATIO-9.02)"
    },
    {
      "id": "RATIO-9.02/s4",
      "text": "Check: workers × days × one-worker rate gives back the job size",
      "stepDown": "RATIO-9.01"
    }
  ],
  "mistakes": {
    "RATIO-9.02/m1": {
      "id": "RATIO-9.02/m1",
      "did": "divided 960 by the one-worker rate (15), skipping the 8 workers",
      "step": "RATIO-9.02/s2",
      "reveals": [
        "ROOT-multiplication-facts"
      ],
      "feedback": "15 m is what ONE worker does. You have 8 workers. How much do they dig in a day?"
    },
    "RATIO-9.02/m2": {
      "id": "RATIO-9.02/m2",
      "did": "worked out the rate using only the workers, not the days (300 ÷ 5 = 60)",
      "step": "RATIO-9.02/s1",
      "reveals": [
        "ROOT-long-division"
      ],
      "feedback": "Does 300 m take one day? Divide by the workers AND the days."
    },
    "RATIO-9.02/m3": {
      "id": "RATIO-9.02/m3",
      "did": "used worker-days (5 × 4) ÷ 8 and ignored that the job is now 960 m",
      "step": "RATIO-9.02/s3",
      "reveals": [
        "RATIO-9.01"
      ],
      "feedback": "The trench is longer now. Did your answer use 960?"
    },
    "RATIO-9.02/m4": {
      "id": "RATIO-9.02/m4",
      "did": "stopped at the group's work per day",
      "step": "RATIO-9.02/s3",
      "reveals": [
        "RATIO-9.02"
      ],
      "feedback": "120 m is how much they dig in ONE day. How many days for 960 m?"
    },
    "RATIO-9.02/m5": {
      "id": "RATIO-9.02/m5",
      "did": "divided the other way round: 120 ÷ 960",
      "step": "RATIO-9.02/s3",
      "reveals": [
        "RATIO-9.02"
      ],
      "feedback": "Less than 1 day for 960 m when they dig 120 a day? Days = job ÷ per day."
    },
    "RATIO-9.02/m6": {
      "id": "RATIO-9.02/m6",
      "did": "scaled the 4 days by the job only (960 ÷ 300) and ignored the extra workers",
      "step": "RATIO-9.02/s2",
      "reveals": [
        "RATIO-9.01"
      ],
      "feedback": "Eight workers dig faster than five. Did your answer use the 8?"
    }
  },
  "templates": []
};
