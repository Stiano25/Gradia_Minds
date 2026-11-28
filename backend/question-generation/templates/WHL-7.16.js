// WHL-7.16: generated from concept-brain/lessons/WHL-7.16.md by build-modules.js. Do not edit by hand.
export default {
  "nodeId": "WHL-7.16",
  "pending": true,
  "source": "lesson",
  "steps": [
    "WHL-7.16/s1",
    "WHL-7.16/s2",
    "WHL-7.16/s3",
    "WHL-7.16/s4"
  ],
  "stepBoxes": [
    {
      "id": "WHL-7.16/s1",
      "text": "Circle what is asked and underline the key words",
      "stepDown": "stay (WHL-7.16)"
    },
    {
      "id": "WHL-7.16/s2",
      "text": "Decide: splitting or cutting into equal parts = GCD; \"together again\" = LCM. Say why.",
      "stepDown": "WHL-7.14"
    },
    {
      "id": "WHL-7.16/s3",
      "text": "Work it out with prime factors",
      "stepDown": "WHL-7.15"
    },
    {
      "id": "WHL-7.16/s4",
      "text": "Answer in words with the unit, and check it fits the story",
      "stepDown": "stay (WHL-7.16)"
    }
  ],
  "mistakes": {
    "WHL-7.16/m1": {
      "id": "WHL-7.16/m1",
      "did": "found the LCM instead of the GCD",
      "step": "WHL-7.16/s2",
      "reveals": [
        "WHL-7.15"
      ],
      "feedback": "216 bracelets would need 216 red beads. He has 72. Is this a splitting story?"
    },
    "WHL-7.16/m2": {
      "id": "WHL-7.16/m2",
      "did": "multiplied 72 × 108",
      "step": "WHL-7.16/s3",
      "reveals": [
        "WHL-7.15"
      ],
      "feedback": "Far more bracelets than beads is impossible. Use shared prime factors."
    },
    "WHL-7.16/m3": {
      "id": "WHL-7.16/m3",
      "did": "kept 2² × 3 and lost a shared 3",
      "step": "WHL-7.16/s3",
      "reveals": [
        "WHL-7.14"
      ],
      "feedback": "72 and 108 both divide by 3 twice. Check: can 12 bracelets use all 72 red beads?"
    },
    "WHL-7.16/m4": {
      "id": "WHL-7.16/m4",
      "did": "gave the red beads in each bracelet, not the number of bracelets",
      "step": "WHL-7.16/s4",
      "reveals": [
        "WHL-7.16"
      ],
      "feedback": "2 is beads in one bracelet. Re-read: how many bracelets?"
    },
    "WHL-7.16/m5": {
      "id": "WHL-7.16/m5",
      "did": "added 72 + 108",
      "step": "WHL-7.16/s2",
      "reveals": [
        "WHL-7.04"
      ],
      "feedback": "Adding gives the total beads, not the number of equal groups."
    }
  },
  "templates": []
};
