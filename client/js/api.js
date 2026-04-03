/**
 * TypeCode Arena - API Client
 * Centralized fetch functions to talk to backend
 */

const API_BASE = 'http://localhost:3000/api';

const API = {
  
  async getProblems() {
    try {
      const res = await fetch(`${API_BASE}/problems`);
      return await res.json();
    } catch (err) {
      console.error('API Error (getProblems):', err);
      return { success: false, message: 'Network error.' };
    }
  },

  async getProblem(id) {
    try {
      const res = await fetch(`${API_BASE}/problems/${id}`);
      return await res.json();
    } catch (err) {
      console.error('API Error (getProblem):', err);
      return { success: false, message: 'Network error.' };
    }
  },

  async runCode(code, language, input) {
    try {
      const res = await fetch(`${API_BASE}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, input })
      });
      return await res.json();
    } catch (err) {
      console.error('API Error (runCode):', err);
      return { success: false, message: 'Network error.' };
    }
  },

  async submitCode(problemId, code, language) {
    try {
      const res = await fetch(`${API_BASE}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId, code, language })
      });
      return await res.json();
    } catch (err) {
      console.error('API Error (submitCode):', err);
      return { success: false, message: 'Network error.' };
    }
  }

};
