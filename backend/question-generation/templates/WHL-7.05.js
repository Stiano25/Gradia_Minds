// WHL-7.05: generated from concept-brain/lessons/WHL-7.05.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.05",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.05/s1",
    "WHL-7.05/s2",
    "WHL-7.05/s3",
    "WHL-7.05/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.05/s1",
      "text": "Find the gap between each pair of neighbours (subtract the earlier from the later)",
      "stepDown": "ROOT-number-patterns"
    },
    {
      "id": "WHL-7.05/s2",
      "text": "Check the gap is the same for every pair. If not, try dividing",
      "stepDown": "stay (WHL-7.05)"
    },
    {
      "id": "WHL-7.05/s3",
      "text": "Say the rule in words, for example \"add 7\"",
      "stepDown": "ROOT-number-patterns"
    },
    {
      "id": "WHL-7.05/s4",
      "text": "Use the rule to find the term you want",
      "stepDown": "WHL-7.04"
    }
  ],
  "mistakes": {
    "WHL-7.05/m1": {
      "id": "WHL-7.05/m1",
      "did": "kept adding the first term, 4",
      "step": "WHL-7.05/s1",
      "reveals": [
        "ROOT-number-patterns"
      ],
      "feedback": "Is 25 + 4 the same jump as 18 to 25? Work out the gap between neighbours."
    },
    "WHL-7.05/m2": {
      "id": "WHL-7.05/m2",
      "did": "guessed doubling without testing it",
      "step": "WHL-7.05/s2",
      "reveals": [
        "WHL-7.05"
      ],
      "feedback": "Does 4 doubled give 11? Check the rule on the first pair."
    },
    "WHL-7.05/m3": {
      "id": "WHL-7.05/m3",
      "did": "let the gap grow each time (8, then 9)",
      "step": "WHL-7.05/s3",
      "reveals": [
        "ROOT-number-patterns"
      ],
      "feedback": "The gaps so far are 7, 7, 7. Why would the next one change?"
    },
    "WHL-7.05/m4": {
      "id": "WHL-7.05/m4",
      "did": "jumped a whole gap twice, skipping a term",
      "step": "WHL-7.05/s4",
      "reveals": [
        "WHL-7.05"
      ],
      "feedback": "The next term is one step after 25. How many steps did you take?"
    }
  },
  "templates": []
};
