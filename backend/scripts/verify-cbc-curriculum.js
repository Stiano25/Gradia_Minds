import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  parseCbcSequence,
  compareCbcItems,
  sortSubjectsByCbc,
  sortStrandsByCbc,
  sortSubStrandsByCbc,
  sortLessonsByCbc,
  getDefaultStartingContext
} from '../utils/cbcOrdering.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('=== 1. Validating KICD Mathematics Curriculum Data (CBC Alignment) ===');

const dataPath = join(__dirname, '../data/grade1-3-mathematics-curriculum.json');
const curriculumData = JSON.parse(readFileSync(dataPath, 'utf8'));

assert.equal(curriculumData.subject, 'Mathematics', 'Curriculum subject must be Mathematics');
assert(Array.isArray(curriculumData.grades), 'Grades must be an array');
assert.equal(curriculumData.grades.length, 3, 'Must contain Grades 1, 2, and 3');

const EXPECTED_STRANDS = ['1.0 Numbers', '2.0 Measurement', '3.0 Geometry'];

for (const g of curriculumData.grades) {
  console.log(`\nValidating Grade ${g.grade}:`);
  assert(g.grade >= 1 && g.grade <= 3, `Grade ${g.grade} is within range 1-3`);
  assert.equal(g.strands.length, 3, `Grade ${g.grade} has exactly 3 strands`);

  let totalAllocated = 0;
  for (let sIdx = 0; sIdx < g.strands.length; sIdx++) {
    const s = g.strands[sIdx];
    assert.equal(s.strand, EXPECTED_STRANDS[sIdx], `Strand ${sIdx + 1} matches ${EXPECTED_STRANDS[sIdx]}`);
    assert(Array.isArray(s.subStrands) && s.subStrands.length > 0, `Strand ${s.strand} has subStrands`);

    for (const ss of s.subStrands) {
      assert(typeof ss.subStrand === 'string' && ss.subStrand.length > 0, 'SubStrand name is non-empty');
      assert(typeof ss.lessonsAllocated === 'number' && ss.lessonsAllocated > 0, `${ss.subStrand} has positive lessonsAllocated`);
      assert(Array.isArray(ss.specificLearningOutcomes) && ss.specificLearningOutcomes.length > 0, `${ss.subStrand} has learning outcomes`);
      assert(Array.isArray(ss.keyInquiryQuestions) && ss.keyInquiryQuestions.length > 0, `${ss.subStrand} has key inquiry questions`);
      totalAllocated += ss.lessonsAllocated;
    }
  }

  console.log(`  ✓ Strands and Sub-strands verified. Total lessons allocated: ${totalAllocated}`);
  assert(totalAllocated >= 140 && totalAllocated <= 160, `Total allocation ~150 lessons per CBC year (got ${totalAllocated})`);
}

console.log('\n=== 2. Validating CBC Sequence Parsing and Comparison ===');

const p1 = parseCbcSequence('1.0 Numbers');
assert.equal(p1.major, 1);
assert.equal(p1.minor, 0);

const p2 = parseCbcSequence('1.1 Number Concept');
assert.equal(p2.major, 1);
assert.equal(p2.minor, 1);

const p3 = parseCbcSequence('2.4 Time');
assert.equal(p3.major, 2);
assert.equal(p3.minor, 4);

// Test sorting strands
const rawStrands = [
  { name: '3.0 Geometry' },
  { name: '1.0 Numbers' },
  { name: '2.0 Measurement' }
];
const sortedStrands = sortStrandsByCbc(rawStrands);
assert.equal(sortedStrands[0].name, '1.0 Numbers');
assert.equal(sortedStrands[1].name, '2.0 Measurement');
assert.equal(sortedStrands[2].name, '3.0 Geometry');
console.log('✓ Strands sort in strict CBC order (1.0 -> 2.0 -> 3.0)');

// Test sorting sub-strands
const rawSubStrands = [
  { name: '1.4 Subtraction' },
  { name: '1.1 Number Concept' },
  { name: '1.3 Addition' },
  { name: '1.2 Whole Numbers' }
];
const sortedSubStrands = sortSubStrandsByCbc(rawSubStrands);
assert.equal(sortedSubStrands[0].name, '1.1 Number Concept');
assert.equal(sortedSubStrands[1].name, '1.2 Whole Numbers');
assert.equal(sortedSubStrands[2].name, '1.3 Addition');
assert.equal(sortedSubStrands[3].name, '1.4 Subtraction');
console.log('✓ Sub-strands sort in strict CBC order (1.1 -> 1.2 -> 1.3 -> 1.4)');

// Test sorting subjects
const rawSubjects = [
  { name: 'Creative Arts' },
  { name: 'Mathematics' },
  { name: 'English Language' },
  { name: 'Science & Technology' }
];
const sortedSubjects = sortSubjectsByCbc(rawSubjects);
assert.equal(sortedSubjects[0].name, 'Mathematics', 'Mathematics must be the first CBC subject');
console.log('✓ Subjects prioritized according to CBC foundation (Mathematics first)');

// Test default starting context
const defaultG1 = getDefaultStartingContext('1');
assert.equal(defaultG1.subjectName, 'Mathematics');
assert(defaultG1.strandPattern.test('1.0 Numbers'));
assert(defaultG1.subStrandPattern.test('1.1 Number Concept'));
assert.equal(defaultG1.initialLessonOrder, 1);
console.log('✓ Default starting context for new learners correctly targets Grade 1 Math -> 1.1 Number Concept -> Lesson 1');

console.log('\n=== ALL CBC CURRICULUM VERIFICATION TESTS PASSED ===');

