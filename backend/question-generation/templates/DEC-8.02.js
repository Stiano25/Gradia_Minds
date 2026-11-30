// DEC-8.02: generated from concept-brain/lessons/DEC-8.02.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "DEC-8.02",
  "pending": true,
  "source": "lesson",
  "steps": [
    "DEC-8.02/s1",
    "DEC-8.02/s2",
    "DEC-8.02/s3",
    "DEC-8.02/s4"
  ],
  "stepBoxes": [
    {
      "id": "DEC-8.02/s1",
      "text": "Divide top ÷ bottom as in DEC-8.01 and write down each remainder",
      "stepDown": "DEC-8.01"
    },
    {
      "id": "DEC-8.02/s2",
      "text": "Stop when a remainder appears that you have seen before: the digits repeat from there",
      "stepDown": "ROOT-long-division"
    },
    {
      "id": "DEC-8.02/s3",
      "text": "Write the answer with brackets round only the repeating digits",
      "stepDown": "stay (DEC-8.02)"
    },
    {
      "id": "DEC-8.02/s4",
      "text": "Check: does the bottom (simplest form) have a prime factor other than 2 or 5? Then it recurs",
      "stepDown": "WHL-7.13"
    }
  ],
  "mistakes": {
    "DEC-8.02/m1": {
      "id": "DEC-8.02/m1",
      "did": "stopped dividing and wrote the digits seen (no bracket)",
      "step": "DEC-8.02/s3",
      "reveals": [
        "DEC-8.02"
      ],
      "feedback": "0.83 × 6 = 4.98, not 5. The 3 goes on for ever. Show that with a bracket."
    },
    "DEC-8.02/m2": {
      "id": "DEC-8.02/m2",
      "did": "put both digits in the bracket",
      "step": "DEC-8.02/s2",
      "reveals": [
        "DEC-8.02"
      ],
      "feedback": "50 ÷ 6 = 8 remainder 2, then 20 ÷ 6 = 3 remainder 2. Which remainder came back? Only the 3 repeats."
    },
    "DEC-8.02/m3": {
      "id": "DEC-8.02/m3",
      "did": "saw the repeat and lost the 8",
      "step": "DEC-8.02/s3",
      "reveals": [
        "DEC-8.02"
      ],
      "feedback": "0.(3) is 1/3. Is 5/6 as small as 1/3? Write the 8 before the bracket."
    },
    "DEC-8.02/m4": {
      "id": "DEC-8.02/m4",
      "did": "bracketed the first digit instead of the repeating one",
      "step": "DEC-8.02/s2",
      "reveals": [
        "DEC-8.02"
      ],
      "feedback": "Check the remainders. The remainder 2 comes after the 8 and again after the 3, so the 3 is the digit that repeats."
    },
    "DEC-8.02/m5": {
      "id": "DEC-8.02/m5",
      "did": "divided the bottom by the top (6 ÷ 5)",
      "step": "DEC-8.02/s1",
      "reveals": [
        "DEC-8.01"
      ],
      "feedback": "5/6 is less than 1. Top ÷ bottom, not bottom ÷ top."
    },
    "DEC-8.02/m6": {
      "id": "DEC-8.02/m6",
      "did": "put the top and the bottom either side of a point",
      "step": "DEC-8.02/s1",
      "reveals": [
        "DEC-7.01"
      ],
      "feedback": "5/6 is more than 0.6. Check it is more than 0.5 and do the division."
    }
  },
  "templates": []
};
