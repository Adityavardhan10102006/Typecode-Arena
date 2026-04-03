/**
 * Route: POST /api/run
 * Sends code + stdin to Judge0 and returns stdout / stderr
 */

const express = require('express');
const axios   = require('axios');

const router = express.Router();

// Judge0 language IDs
const LANGUAGE_MAP = {
  javascript: 63,   // Node.js 12.14.0
  python:     71,   // Python 3.8.1
  cpp:        54,   // C++ (GCC 9.2.0)
  java:       62,   // Java (OpenJDK 13.0.1)
  c:          50,   // C (GCC 9.2.0)
};

// Judge0 base URL  – uses the free public endpoint (RapidAPI)
const JUDGE0_URL = process.env.JUDGE0_URL || 'https://judge0-ce.p.rapidapi.com';
const RAPIDAPI_KEY  = process.env.RAPIDAPI_KEY  || 'YOUR_RAPIDAPI_KEY_HERE';
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || 'judge0-ce.p.rapidapi.com';

async function executeCode({ source_code, language_id, stdin }) {
  // Step 1 – submit
  const submitRes = await axios.post(
    `${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`,
    { source_code, language_id, stdin, cpu_time_limit: 5, memory_limit: 128000 },
    {
      headers: {
        'content-type':    'application/json',
        'x-rapidapi-key':  RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST,
      },
    }
  );
  return submitRes.data;
}

router.post('/', async (req, res) => {
  const { code, language = 'javascript', input = '' } = req.body;

  if (!code) return res.status(400).json({ success: false, message: 'No code provided.' });

  const language_id = LANGUAGE_MAP[language];
  if (!language_id) return res.status(400).json({ success: false, message: `Unsupported language: ${language}` });

  try {
    const result = await executeCode({
      source_code: code,
      language_id,
      stdin: input,
    });

    const stdout  = result.stdout  || '';
    const stderr  = result.stderr  || result.compile_output || '';
    const status  = result.status?.description || 'Unknown';
    const time    = result.time    || null;
    const memory  = result.memory  || null;

    res.json({ success: true, stdout, stderr, status, time, memory });
  } catch (err) {
    console.error('[/api/run] Error:', err.message);
    const msg = err.response?.data?.message || err.message;
    res.status(500).json({ success: false, message: `Judge0 error: ${msg}` });
  }
});

module.exports = router;
