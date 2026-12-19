import { AIInterviewService } from '../services/aiInterview.service';

const tracks = ['Project Viva', 'Technical', 'Coding', 'HR', 'System Design', 'Behavioral'];
const modes = [
  { mode: 'Quick', expected: 3 },
  { mode: 'Standard', expected: 5 },
  { mode: 'Advanced', expected: 8 },
];

async function testAllTracksAndModes() {
  console.log('=== TESTING MOCK INTERVIEW GENERATION FOR ALL TRACKS & MODES ===\n');

  let allPassed = true;

  for (const track of tracks) {
    console.log('====================================================');
    console.log(`TRACK: ${track.toUpperCase()}`);
    console.log('====================================================');

    for (const { mode, expected } of modes) {
      const questions = await AIInterviewService.generateQuestions({
        interviewType: track,
        mode: mode,
        projectTitle: track === 'Project Viva' ? 'Smart Home IoT Dashboard' : undefined,
        technologies: ['React', 'Python', 'MQTT'],
        count: expected,
      });

      const passed = questions.length === expected;
      if (!passed) allPassed = false;

      console.log(
        `${mode.padEnd(8)} Mode -> Generated: ${questions.length} / Expected: ${expected} -> ${
          passed ? 'PASS ✅' : 'FAIL ❌'
        }`
      );

      // Check non-repetition within session
      const uniqueQ = new Set(questions.map((q) => q.question));
      const hasNoDuplicates = uniqueQ.size === questions.length;
      if (!hasNoDuplicates) {
        console.log('   ⚠️ WARNING: Duplicate questions found in session!');
        allPassed = false;
      }

      console.log(`   • Q1: ${questions[0].question.substring(0, 85)}...`);
      if (questions.length > 1) {
        console.log(`   • Q2: ${questions[1].question.substring(0, 85)}...`);
      }
    }
    console.log('');
  }

  console.log('====================================================');
  console.log(`ALL 18 TRACK/MODE COMBINATIONS PASSED: ${allPassed ? 'YES ✅' : 'NO ❌'}`);
  console.log('====================================================');
}

testAllTracksAndModes().catch(console.error);
