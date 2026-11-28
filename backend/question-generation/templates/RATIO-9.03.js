// RATIO-9.03: generated from concept-brain/lessons/RATIO-9.03.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "RATIO-9.03",
  "pending": true,
  "source": "lesson",
  "steps": [
    "RATIO-9.03/s1",
    "RATIO-9.03/s2",
    "RATIO-9.03/s3",
    "RATIO-9.03/s4"
  ],
  "stepBoxes": [
    {
      "id": "RATIO-9.03/s1",
      "text": "Turn each time into a rate: the fraction of the job done in one hour (1 ÷ time)",
      "stepDown": "RATIO-9.02"
    },
    {
      "id": "RATIO-9.03/s2",
      "text": "Add the rates of those who help (subtract the rate of one that undoes the job)",
      "stepDown": "FRAC-7.02"
    },
    {
      "id": "RATIO-9.03/s3",
      "text": "Flip the combined rate to get the time for the whole job: 1 ÷ rate",
      "stepDown": "stay (RATIO-9.03)"
    },
    {
      "id": "RATIO-9.03/s4",
      "text": "Check: together must be quicker than the quickest one alone (slower if one drains)",
      "stepDown": "stay (RATIO-9.03)"
    }
  ],
  "mistakes": {
    "RATIO-9.03/m1": {
      "id": "RATIO-9.03/m1",
      "did": "added the times, 10 + 15",
      "step": "RATIO-9.03/s1",
      "reveals": [
        "RATIO-9.03"
      ],
      "feedback": "Pipe A alone takes 10 hours. Can two pipes together take 25?"
    },
    "RATIO-9.03/m2": {
      "id": "RATIO-9.03/m2",
      "did": "added the fractions as 1/10 + 1/15 = 2/25 (tops added, bottoms added) then flipped",
      "step": "RATIO-9.03/s2",
      "reveals": [
        "FRAC-7.02"
      ],
      "feedback": "You need the same denominator first. What is the smallest number both 10 and 15 go into?"
    },
    "RATIO-9.03/m3": {
      "id": "RATIO-9.03/m3",
      "did": "stopped at the combined rate and did not flip",
      "step": "RATIO-9.03/s3",
      "reveals": [
        "RATIO-9.03"
      ],
      "feedback": "1/6 is the fraction filled in ONE hour. How many hours to fill the whole tank?"
    },
    "RATIO-9.03/m4": {
      "id": "RATIO-9.03/m4",
      "did": "stopped at the common denominator",
      "step": "RATIO-9.03/s2",
      "reveals": [
        "FRAC-7.02"
      ],
      "feedback": "30 is the denominator, not the time. Add 3/30 and 2/30 first."
    },
    "RATIO-9.03/m5": {
      "id": "RATIO-9.03/m5",
      "did": "read 5/30 and took the top number as the answer",
      "step": "RATIO-9.03/s3",
      "reveals": [
        "RATIO-9.03"
      ],
      "feedback": "5/30 of the tank in one hour is slow. Is the tank full in 5 hours?"
    }
  },
  "templates": []
};
