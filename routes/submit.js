/**
 * Route: POST /api/submit
 * Runs code against hidden test cases via Judge0 and saves result.
 */

const express = require('express');
const axios   = require('axios');
const fs      = require('fs');
const path    = require('path');

const router = express.Router();

const PROBLEMS_PATH    = path.join(__dirname, '..', 'problems.json');
const SUBMISSIONS_PATH = path.join(__dirname, '..', 'submissions.json');

const LANGUAGE_MAP = {
  javascript: 63,
  python:     71,
  cpp:        54,
  java:       62,
  c:          50,
};

const JUDGE0_URL    = process.env.JUDGE0_URL    || 'https://judge0-ce.p.rapidapi.com';
const RAPIDAPI_KEY  = process.env.RAPIDAPI_KEY  || 'YOUR_RAPIDAPI_KEY_HERE';
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || 'judge0-ce.p.rapidapi.com';

// ── helpers ──────────────────────────────────────────────────────────────────

function readJSON(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

async function runOnJudge0(source_code, language_id, stdin) {
  const res = await axios.post(
    `${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`,
    {
      source_code,
      language_id,
      stdin,
      cpu_time_limit:  5,
      memory_limit:    128000,
    },
    {
      headers: {
        'content-type':    'application/json',
        'x-rapidapi-key':  RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST,
      },
    }
  );
  return res.data;
}

// ── route ─────────────────────────────────────────────────────────────────────

router.post('/', async (req, res) => {
  const { problemId, code, language = 'javascript' } = req.body;

  if (!code || !problemId) {
    return res.status(400).json({ success: false, message: 'problemId and code are required.' });
  }

  const language_id = LANGUAGE_MAP[language];
  if (!language_id) {
    return res.status(400).json({ success: false, message: `Unsupported language: ${language}` });
  }

  // Load problem
  let problems;
  try {
    problems = readJSON(PROBLEMS_PATH);
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to read problems.' });
  }

  const problem = problems.find(p => p.id === parseInt(problemId));
  if (!problem) {
    return res.status(404).json({ success: false, message: 'Problem not found.' });
  }

  const testCases = problem.hiddenTestCases || [];
  const results   = [];
  let   verdict   = 'Accepted';

  try {
    for (const tc of testCases) {
      const judge = await runOnJudge0(code, language_id, tc.input);

      const statusDesc = judge.status?.description || '';
      const stdout     = (judge.stdout || '').trim();
      const expected   = (tc.expected || '').trim();

      let caseVerdict;

      if (statusDesc === 'Time Limit Exceeded') {
        caseVerdict = 'TLE';
        verdict     = 'TLE';
      } else if (judge.stderr || judge.compile_output) {
        caseVerdict = 'Runtime Error';
        if (verdict === 'Accepted') verdict = 'Runtime Error';
      } else if (stdout !== expected) {
        caseVerdict = 'Wrong Answer';
        if (verdict === 'Accepted') verdict = 'Wrong Answer';
      } else {
        caseVerdict = 'Accepted';
      }

      results.push({
        input:    tc.input,
        expected,
        got:      stdout,
        verdict:  caseVerdict,
        time:     judge.time,
        memory:   judge.memory,
      });

      // Short-circuit on first hard failure
      if (verdict !== 'Accepted') break;
    }

    // Persist submission
    const submission = {
      id:        Date.now(),
      problemId: parseInt(problemId),
      language,
      code,
      verdict,
      results,
      timestamp: new Date().toISOString(),
    };

    let submissions = [];
    try { submissions = readJSON(SUBMISSIONS_PATH); } catch { /* empty */ }
    submissions.push(submission);
    try { writeJSON(SUBMISSIONS_PATH, submissions); } catch { /* non-fatal */ }

    res.json({ success: true, verdict, results, submissionId: submission.id });
  } catch (err) {
    console.error('[/api/submit] Error:', err.message);
    const msg = err.response?.data?.message || err.message;
    res.status(500).json({ success: false, message: `Judge0 error: ${msg}` });
  }
});

module.exports = router;
