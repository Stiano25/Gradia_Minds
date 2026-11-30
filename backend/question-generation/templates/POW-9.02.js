// POW-9.02: generated from concept-brain/lessons/POW-9.02.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "POW-9.02",
  "pending": true,
  "source": "lesson",
  "steps": [
    "POW-9.02/s1",
    "POW-9.02/s2",
    "POW-9.02/s3"
  ],
  "stepBoxes": [
    {
      "id": "POW-9.02/s1",
      "text": "Write the number as a product of primes in index form",
      "stepDown": "WHL-7.13"
    },
    {
      "id": "POW-9.02/s2",
      "text": "Divide each index by 3 (group each prime in threes)",
      "stepDown": "POW-9.01"
    },
    {
      "id": "POW-9.02/s3",
      "text": "Multiply the primes that are left, using the new indices",
      "stepDown": "ROOT-multiplication-facts"
    }
  ],
  "mistakes": {
    "POW-9.02/m1": {
      "id": "POW-9.02/m1",
      "did": "divided the number by 3",
      "step": "POW-9.02/s2",
      "reveals": [
        "POW-9.01"
      ],
      "feedback": "∛1728 is the number that, multiplied by itself three times, makes 1728. Is 576 × 576 × 576 close?"
    },
    "POW-9.02/m2": {
      "id": "POW-9.02/m2",
      "did": "kept each prime once and ignored the indices (2 × 3)",
      "step": "POW-9.02/s2",
      "reveals": [
        "WHL-7.13"
      ],
      "feedback": "2⁶ has six 2s, so more than one 2 goes in each group. Divide the index by 3."
    },
    "POW-9.02/m3": {
      "id": "POW-9.02/m3",
      "did": "halved the indices, as for a square root (2³ × 3)",
      "step": "POW-9.02/s2",
      "reveals": [
        "POW-9.01"
      ],
      "feedback": "For a cube root the indices are divided by 3, not 2. Try 24 × 24 × 24."
    },
    "POW-9.02/m4": {
      "id": "POW-9.02/m4",
      "did": "worked out 2² and dropped the 3",
      "step": "POW-9.02/s3",
      "reveals": [
        "POW-9.02"
      ],
      "feedback": "3³ also gives a group: one 3. Multiply every prime you kept."
    },
    "POW-9.02/m5": {
      "id": "POW-9.02/m5",
      "did": "squared the 2 and the 3 instead of dividing the indices (2² × 3²)",
      "step": "POW-9.02/s2",
      "reveals": [
        "POW-9.01"
      ],
      "feedback": "Divide each index by 3. 3³ becomes 3¹, not 3²."
    }
  },
  "templates": []
};
