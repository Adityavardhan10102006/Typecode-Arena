/**
 * Route: GET /api/problems
 * Route: GET /api/problems/:id
 */

const express = require('express');
const path    = require('path');
const fs      = require('fs');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '..', 'problems.json');

// Helper – read problems from file
function getProblems() {
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
}

// GET /api/problems  →  return all problems (public fields only)
router.get('/', (req, res) => {
  try {
    const problems = getProblems().map(({ id, title, difficulty, description, examples, testCases, starterCode }) => ({
      id, title, difficulty, description, examples, testCases, starterCode
    }));
    res.json({ success: true, problems });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load problems.' });
  }
});

// GET /api/problems/:id  →  return single problem (public fields only)
router.get('/:id', (req, res) => {
  try {
    const problems = getProblems();
    const problem  = problems.find(p => p.id === parseInt(req.params.id));
    if (!problem) return res.status(404).json({ success: false, message: 'Problem not found.' });

    const { id, title, difficulty, description, examples, testCases, starterCode } = problem;
    res.json({ success: true, problem: { id, title, difficulty, description, examples, testCases, starterCode } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load problem.' });
  }
});

module.exports = router;
