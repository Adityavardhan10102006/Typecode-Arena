/**
 * TypeCode Arena - Editor Page Logic
 */

let currentProblem = null;
let typewriter = null;

// Extracted from URL ?id=1
const urlParams = new URLSearchParams(window.location.search);
const problemId = urlParams.get('id');

const UI = {
  panel:       document.getElementById('problem-panel'),
  editor:      document.getElementById('code-editor'),
  langSelect:  document.getElementById('lang-select'),
  consoleOut:  document.getElementById('console-output'),
  consoleStat: document.getElementById('console-status'),
  
  btnRun:        document.getElementById('btn-run'),
  btnSubmit:     document.getElementById('btn-submit'),
  btnTypewriter: document.getElementById('btn-typewriter'),
  speedBox:      document.getElementById('speed-control-box'),
  speedSlider:   document.getElementById('type-speed')
};

document.addEventListener('DOMContentLoaded', init);

async function init() {
  if (!problemId) {
    window.location.href = 'problems.html';
    return;
  }

  showSpinner('Loading Problem...');
  const res = await API.getProblem(problemId);
  hideSpinner();

  if (!res.success || !res.problem) {
    showToast('Problem not found', 'error');
    return;
  }

  currentProblem = res.problem;
  renderProblemDetails();
  
  // Setup Typewriter
  typewriter = new Typewriter(UI.editor, UI.speedSlider);
  
  // Set initial starter code
  updateStarterCode();

  // Event Listeners
  UI.langSelect.addEventListener('change', updateStarterCode);
  UI.btnRun.addEventListener('click', handleRun);
  UI.btnSubmit.addEventListener('click', handleSubmit);
  UI.btnTypewriter.addEventListener('click', handleTypewriterReplay);
}

function renderProblemDetails() {
  document.title = `${currentProblem.title} | TypeCode Arena`;
  
  let examplesHtml = currentProblem.examples.map((ex, i) => `
    <div class="example-block">
      <div class="ex-label">Example ${i + 1}</div>
      <div><span class="text-muted">Input:</span> <span class="ex-input">${ex.input}</span></div>
      <div><span class="text-muted">Output:</span> <span class="ex-output">${ex.output}</span></div>
    </div>
  `).join('');

  UI.panel.innerHTML = `
    <h1>${currentProblem.id}. ${currentProblem.title}</h1>
    <div class="badge badge-${currentProblem.difficulty.toLowerCase()} mb-4">${currentProblem.difficulty}</div>
    <div class="divider"></div>
    <div class="problem-description">${currentProblem.description}</div>
    <div class="examples-title">Examples</div>
    ${examplesHtml}
  `;
}

function updateStarterCode() {
  if (typewriter.isTyping) typewriter.stop();
  const lang = UI.langSelect.value;
  UI.editor.value = currentProblem.starterCode[lang] || '';
  UI.consoleOut.innerHTML = '<div class="out-muted">Console output will appear here.</div>';
  UI.consoleStat.classList.add('hidden');
}


// ─── Actions ─────────────────────────────────────────────────────────────

async function handleRun() {
  if (typewriter.isTyping) typewriter.stop();
  const code = UI.editor.value;
  const lang = UI.langSelect.value;
  
  if (!code.trim()) {
    showToast('Please write some code before running', 'warning');
    return;
  }

  // We run the FIRST test case as a sample
  const sampleTest = currentProblem.testCases[0] || { input: "", expected: "" };

  showSpinner('Executing on Judge0...');
  UI.btnRun.disabled = true;

  const result = await API.runCode(code, lang, sampleTest.input);
  
  hideSpinner();
  UI.btnRun.disabled = false;

  renderConsoleOutput(result, sampleTest);
}


async function handleSubmit() {
  if (typewriter.isTyping) typewriter.stop();
  const code = UI.editor.value;
  const lang = UI.langSelect.value;

  if (!code.trim()) {
    showToast('Please write some code before submitting', 'warning');
    return;
  }

  showSpinner('Evaluating hidden test cases...');
  UI.btnSubmit.disabled = true;

  const result = await API.submitCode(currentProblem.id, code, lang);

  hideSpinner();
  UI.btnSubmit.disabled = false;

  if (result.success) {
    showVerdictModal(result.verdict, result.results);
  } else {
    showToast(result.message || 'Submission failed', 'error');
  }
}


function handleTypewriterReplay() {
  const lang = UI.langSelect.value;
  const codeSource = currentProblem.starterCode[lang] || '';
  
  if (!codeSource) return;

  UI.speedBox.classList.remove('hidden');
  
  // Start animation, then Auto-Run on complete
  typewriter.type(codeSource, () => {
    UI.speedBox.classList.add('hidden');
    handleRun(); // auto trigger run
  });
}


// ─── Rendering ────────────────────────────────────────────────────────────

function renderConsoleOutput(res, sampleTest) {
  UI.consoleStat.classList.remove('hidden');
  
  if (!res.success) {
    UI.consoleStat.className = 'console-badge badge-hard';
    UI.consoleStat.innerText = 'Error';
    UI.consoleOut.innerHTML = `<div class="out-error">API Error: ${res.message}</div>`;
    return;
  }

  // Judge0 Status Mapping
  const isOk = res.status === 'Accepted';
  
  if (isOk) {
    // Check against expected
    const actualOut = (res.stdout || '').trim();
    const expectedOut = (sampleTest.expected || '').trim();
    
    if (actualOut === expectedOut) {
      UI.consoleStat.className = 'console-badge badge-easy';
      UI.consoleStat.innerText = 'Accepted (Sample)';
      UI.consoleOut.innerHTML = `
        <div class="out-accepted">✓ Sample Test Passed</div>
        <div class="test-row mt-2">
          <div class="test-row-label" style="width:70px">Input:</div>
          <div>${sampleTest.input}</div>
        </div>
        <div class="test-row">
          <div class="test-row-label" style="width:70px">Expected:</div>
          <div class="out-info">${expectedOut}</div>
        </div>
        <div class="test-row">
          <div class="test-row-label" style="width:70px">Output:</div>
          <div class="out-info">${actualOut}</div>
        </div>
        <div class="mt-2 text-muted text-xs">Time: ${res.time}s • Mem: ${res.memory}KB</div>
      `;
    } else {
      UI.consoleStat.className = 'console-badge badge-hard';
      UI.consoleStat.innerText = 'Wrong Answer';
      UI.consoleOut.innerHTML = `
        <div class="out-error">✗ Output Mismatch</div>
        <div class="test-row mt-2">
          <div class="test-row-label" style="width:70px">Input:</div>
          <div>${sampleTest.input}</div>
        </div>
        <div class="test-row">
          <div class="test-row-label" style="width:70px">Expected:</div>
          <div class="out-info">${expectedOut}</div>
        </div>
        <div class="test-row">
          <div class="test-row-label" style="width:70px">Output:</div>
          <div class="out-error">${actualOut}</div>
        </div>
      `;
    }
  } else {
    UI.consoleStat.className = 'console-badge badge-hard';
    UI.consoleStat.innerText = res.status;
    let errText = (res.stderr || res.stdout || '').replace(/\n/g, '<br>');
    UI.consoleOut.innerHTML = `<div class="out-error">${errText || res.status}</div>`;
  }
}

function showVerdictModal(verdict, results = []) {
  const overlay = document.getElementById('verdict-overlay');
  const icon    = document.getElementById('verdict-icon');
  const title   = document.getElementById('verdict-title');
  const details = document.getElementById('verdict-details');

  let passed = results.filter(r => r.verdict === 'Accepted').length;
  let total  = results.length || 1;

  title.className = 'verdict-title'; // reset

  switch (verdict) {
    case 'Accepted':
      icon.innerText = '🏆';
      title.innerText = 'Accepted';
      title.classList.add('accepted');
      details.innerText = `Brilliant! You passed all ${total} hidden test cases.`;
      // Small party popper trigger?
      showToast('Solution Accepted!', 'success');
      break;
    case 'Wrong Answer':
      icon.innerText = '❌';
      title.innerText = 'Wrong Answer';
      title.classList.add('wrong');
      details.innerText = `Failed on test case ${passed + 1}. Passed ${passed}/${total}.`;
      break;
    case 'TLE':
      icon.innerText = '⏱️';
      title.innerText = 'Time Limit Exceeded';
      title.classList.add('tle');
      details.innerText = `Your solution took too long on test case ${passed + 1}. Optimize it!`;
      break;
    default:
      icon.innerText = '⚠️';
      title.innerText = 'Runtime Error';
      title.classList.add('runtime');
      details.innerText = `Execution crashed. Please check your logic.`;
  }

  overlay.classList.add('show');
}
