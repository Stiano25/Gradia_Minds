/**
 * CBC Curriculum Ordering and Progression Utilities.
 * Strictly enforces Kenyan Competency Based Curriculum (CBC) structure:
 * Subject priority -> Strand sequence (1.0, 2.0, 3.0) -> Sub-strand sequence (1.1, 1.2, ...) -> Lesson order (1..N).
 */

/**
 * Extract numerical sequence components from a CBC strand or sub-strand name.
 * Examples:
 *   "1.0 Numbers" -> { major: 1, minor: 0, value: 1.0 }
 *   "1.1 Number Concept" -> { major: 1, minor: 1, value: 1.1 }
 *   "2.4 Time" -> { major: 2, minor: 4, value: 2.4 }
 *   "Theme 1.0 Numbers" -> { major: 1, minor: 0, value: 1.0 }
 */
export const parseCbcSequence = (name = '') => {
  const clean = String(name || '').trim();
  const match = clean.match(/(?:theme\s+)?(\d+)(?:\.(\d+))?/i);
  if (!match) return null;
  const major = parseInt(match[1], 10);
  const minor = match[2] !== undefined ? parseInt(match[2], 10) : 0;
  return {
    major,
    minor,
    value: major + minor / 100 // Allows clean sorting: 1.1 < 1.2 < 1.10
  };
};

/**
 * Compare two CBC items (strands, sub-strands, or units) by their CBC numbering.
 */
export const compareCbcItems = (a = {}, b = {}) => {
  // If sequenceNumber or sequence_number is explicitly provided as integers:
  const seqA = a.sequenceNumber ?? a.sequence_number;
  const seqB = b.sequenceNumber ?? b.sequence_number;
  if (typeof seqA === 'number' && typeof seqB === 'number' && seqA !== seqB) {
    return seqA - seqB;
  }

  const nameA = a.name || a.title || a.strandName || a.subStrandName || '';
  const nameB = b.name || b.title || b.strandName || b.subStrandName || '';

  const parsedA = parseCbcSequence(nameA);
  const parsedB = parseCbcSequence(nameB);

  if (parsedA && parsedB) {
    if (parsedA.major !== parsedB.major) return parsedA.major - parsedB.major;
    if (parsedA.minor !== parsedB.minor) return parsedA.minor - parsedB.minor;
  } else if (parsedA && !parsedB) {
    return -1;
  } else if (!parsedA && parsedB) {
    return 1;
  }

  // Fallback to name localeCompare
  return String(nameA).localeCompare(String(nameB));
};

/**
 * Subject priority based on Kenya CBC curriculum framework for primary level.
 * Foundational literacy and numeracy (Mathematics) anchor the curriculum.
 */
const SUBJECT_CBC_PRIORITY = [
  'mathematics',
  'science',
  'environmental',
  'english',
  'literacy',
  'kiswahili',
  'creative arts',
  'religious'
];

export const getSubjectPriority = (subjectName = '') => {
  const lower = String(subjectName || '').toLowerCase().trim();
  for (let i = 0; i < SUBJECT_CBC_PRIORITY.length; i++) {
    if (lower.includes(SUBJECT_CBC_PRIORITY[i])) return i + 1;
  }
  return 99;
};

/**
 * Sort subjects: Mathematics first, then Sciences, Languages, Arts, etc.
 */
export const sortSubjectsByCbc = (subjects = []) =>
  [...subjects].sort((a, b) => {
    const prioA = getSubjectPriority(a.name);
    const prioB = getSubjectPriority(b.name);
    if (prioA !== prioB) return prioA - prioB;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });

/**
 * Sort strands in strict CBC sequence (e.g. 1.0 Numbers -> 2.0 Measurement -> 3.0 Geometry).
 */
export const sortStrandsByCbc = (strands = []) =>
  [...strands].sort(compareCbcItems);

/**
 * Sort sub-strands in strict CBC sequence (e.g. 1.1 Number Concept -> 1.2 Whole Numbers -> ...).
 */
export const sortSubStrandsByCbc = (subStrands = []) =>
  [...subStrands].sort(compareCbcItems);

/**
 * Sort lessons within a sub-strand by their sequential lesson_order (1..N).
 */
export const sortLessonsByCbc = (lessons = []) =>
  [...lessons].sort(
    (a, b) => (Number(a.lessonOrder ?? a.lesson_order) || 0) - (Number(b.lessonOrder ?? b.lesson_order) || 0)
  );

/**
 * Determine the default starting task for a new learner of a given grade.
 * Strictly adheres to CBC order:
 * Grade {grade} -> Foundational subject (Mathematics) -> Strand 1.0 (Numbers) -> Sub-strand 1.1 (Number Concept) -> Lesson 1.
 */
export const getDefaultStartingContext = (grade) => ({
  grade: String(grade || '1'),
  subjectName: 'Mathematics',
  strandPattern: /numbers/i,
  subStrandPattern: /number\s+concept/i,
  initialLessonOrder: 1
});

