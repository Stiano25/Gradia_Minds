// RATIO-9.01: generated from concept-brain/lessons/RATIO-9.01.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-9.01",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-9.01/s1",
    "RATIO-9.01/s2",
    "RATIO-9.01/s3",
    "RATIO-9.01/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-9.01/s1",
      "text": "List every quantity that changes (old value and new value) and mark the one you want as x",
      "stepDown": "stay (RATIO-9.01)"
    },
    {
      "id": "RATIO-9.01/s2",
      "text": "For each changing quantity ask: if it goes up, does x go up (direct) or down (indirect)?",
      "stepDown": "RATIO-8.09"
    },
    {
      "id": "RATIO-9.01/s3",
      "text": "Write its factor: direct is new ÷ old, indirect is old ÷ new",
      "stepDown": "RATIO-8.08"
    },
    {
      "id": "RATIO-9.01/s4",
      "text": "Multiply the starting value by all the factors, cancelling before you multiply",
      "stepDown": "FRAC-7.04"
    }
  ],
  "mistakes": {
    "RATIO-9.01/m1": {
      "id": "RATIO-9.01/m1",
      "did": "treated both quantities as direct (new ÷ old for each)",
      "step": "RATIO-9.01/s2",
      "reveals": [
        "RATIO-8.09"
      ],
      "feedback": "More tractors should finish the field sooner. Is 18 days more or less than 12?"
    },
    "RATIO-9.01/m2": {
      "id": "RATIO-9.01/m2",
      "did": "only changed for the tractors and ignored the hours",
      "step": "RATIO-9.01/s1",
      "reveals": [
        "RATIO-9.01"
      ],
      "feedback": "Did the hours per day change? List every quantity that changes."
    },
    "RATIO-9.01/m3": {
      "id": "RATIO-9.01/m3",
      "did": "only changed for the hours and ignored the tractors",
      "step": "RATIO-9.01/s1",
      "reveals": [
        "RATIO-9.01"
      ],
      "feedback": "6 tractors is one more than 5. Did that change the days?"
    },
    "RATIO-9.01/m4": {
      "id": "RATIO-9.01/m4",
      "did": "flipped the tractors as direct but the hours as indirect",
      "step": "RATIO-9.01/s2",
      "reveals": [
        "RATIO-8.09"
      ],
      "feedback": "Ask the same question for tractors: more of them, more days or fewer?"
    },
    "RATIO-9.01/m5": {
      "id": "RATIO-9.01/m5",
      "did": "got the tractors right but treated the hours as direct",
      "step": "RATIO-9.01/s2",
      "reveals": [
        "RATIO-8.09"
      ],
      "feedback": "Longer hours each day: does the field take more days or fewer?"
    },
    "RATIO-9.01/m6": {
      "id": "RATIO-9.01/m6",
      "did": "multiplied the two factors and forgot the starting 12 days",
      "step": "RATIO-9.01/s4",
      "reveals": [
        "FRAC-7.04"
      ],
      "feedback": "2/3 of what? The factors scale the 12 days you started with."
    }
  },
  "templates": []
};
