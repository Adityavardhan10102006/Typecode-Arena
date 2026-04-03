# TypeCode Arena 🚀

TypeCode Arena is a fully functional, LeetCode-like platform built strictly using **HTML, CSS, Vanilla JavaScript**, and **Node.js + Express** (zero database dependencies!). It integrates directly with the Judge0 API for real-time code execution across JavaScript, Python, and C++.

## ✨ Features

- **Dark Mode UI**: A stunning VS Code-like interface with glassmorphism cards and neon glows.
- **Judge0 Engine**: Real-time code execution with stdout, stderr, time, and memory metrics.
- **No Database**: Utilitizes purely in-memory/JSON storage for problems and submissions — lightning fast!
- **Typewriter Replays**: A specialized visual tool to replay starter code generation character-by-character, automatically running it at the end to simulate human input.
- **Sample vs Hidden Tests**: 
  - `Run` tests your code against open sample cases.
  - `Submit` securely proxies your code against hidden test cases.

---

## 🛠️ Tech Stack

**Frontend:**
- HTML5, CSS3 (No Tailwind, pure Vanilla CSS with variables)
- Vanilla JavaScript (ES6 Modules, Fetch API)

**Backend:**
- Node.js
- Express.js
- Axios (for talking to Judge0 API)
- Local `.json` files for persistence.

---

## 🚀 Setup & Installation

### 1. Requirements
Ensure you have [Node.js](https://nodejs.org/) installed (v16+ recommended).

### 2. Install Dependencies
Navigate into the `server` folder and install the NPM packages:

```bash
cd server
npm install
```

### 3. API Key (Recommended but optional)
The backend uses a free tier of the Judge0 API hosted on RapidAPI. 
*(If you hit rate limits, you can provide your own RapidAPI key in `server.js` or via `.env` file).*

### 4. Start the Server

```bash
cd server
npm start
```
The server will output:
```text
🚀 TypeCode Arena server running at http://localhost:3000
   Frontend → http://localhost:3000/index.html
```

---

## 🎮 How to use

1. Open your browser and navigate to `http://localhost:3000`.
2. Click **Start Coding**.
3. Pick a problem (e.g. Reverse String).
4. **Write Code**: Implement your solution directly in the rich textarea editor.
5. **Run**: Click 'Run' to test it against the sample inputs. The Console Output pane will show your results.
6. **Submit**: Click 'Submit' to evaluate against hidden edge cases. An animated verdict modal will show your result.
7. **Typewriter**: Use the dropdown toolbar to click `Replay Typing`. Adjust the speed slider to watch the starter code animate flawlessly into the editor!

---

*Code. Animate. Conquer.*
