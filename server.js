/**
 * TypeCode Arena - Express Server
 * A LeetCode-like platform powered by Judge0 API
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'client')));

// ─── Routes ───────────────────────────────────────────────────────────────────
const problemsRouter = require('./routes/problems');
const runRouter      = require('./routes/run');
const submitRouter   = require('./routes/submit');

app.use('/api/problems', problemsRouter);
app.use('/api/run',      runRouter);
app.use('/api/submit',   submitRouter);

// Catch-all: serve index.html for non-API routes (SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'index.html'));
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 TypeCode Arena server running at http://localhost:${PORT}`);
  console.log(`   Frontend → http://localhost:${PORT}/index.html`);
  console.log(`   Problems → http://localhost:${PORT}/api/problems\n`);
});
