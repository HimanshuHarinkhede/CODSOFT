
const CATEGORIES = [
  'All', 'Technology', 'Science', 'Geography',
  'History', 'Math', 'Language', 'Art', 'Sports', 'Other'
];


// STATE

const state = {
  page:       'home',   // home | list | create | take | results | auth | profile
  user:       null,
  users:      JSON.parse(localStorage.getItem('qf_users')    || '[]'),
  quizzes:    JSON.parse(localStorage.getItem('qf_quizzes')  || '[]'),
  attempts:   JSON.parse(localStorage.getItem('qf_attempts') || '[]'),
  // create flow
  draft:      null,
  // take flow
  activeQuiz: null,
  currentQ:   0,
  answers:    [],
  answered:   false,
  // ui
  authTab:    'login',
  tab:        'all',
  search:     '',
  filterCat:  'All',
  dropdown:   false,
};

// Seed sample quizzes on first load
if (state.quizzes.length === 0) {
  state.quizzes = [
    {
      id: 'q1', author: 'QuizBot', authorId: 'bot',
      title: 'JavaScript Fundamentals',
      desc: 'Test your knowledge of JavaScript basics including variables, types, and functions.',
      category: 'Technology', difficulty: 'medium', tags: ['JS', 'Programming'],
      questions: [
        { q: 'What does `typeof null` return in JavaScript?',          options: ['null','object','undefined','string'],          correct: 1 },
        { q: 'Which method adds an element to the end of an array?',   options: ['push()','pop()','shift()','splice()'],         correct: 0 },
        { q: 'What is the output of `0 === false`?',                   options: ['true','false','undefined','TypeError'],        correct: 1 },
        { q: 'Which keyword declares a block-scoped variable?',        options: ['var','let','def','dim'],                       correct: 1 },
        { q: 'What does `Array.isArray([])` return?',                  options: ['false','true','undefined','Error'],            correct: 1 },
      ],
      created: Date.now() - 86400000 * 2
    },
    {
      id: 'q2', author: 'QuizBot', authorId: 'bot',
      title: 'World Geography',
      desc: 'How well do you know the capitals, countries, and continents of the world?',
      category: 'Geography', difficulty: 'easy', tags: ['Geography', 'World'],
      questions: [
        { q: 'What is the capital of Japan?',                          options: ['Beijing','Seoul','Tokyo','Bangkok'],           correct: 2 },
        { q: 'Which is the largest continent by area?',                options: ['Africa','Americas','Asia','Europe'],           correct: 2 },
        { q: 'The Amazon River flows primarily through which country?',options: ['Colombia','Peru','Brazil','Venezuela'],        correct: 2 },
        { q: 'Which country has the most natural lakes?',              options: ['Russia','USA','Canada','Finland'],             correct: 2 },
      ],
      created: Date.now() - 86400000
    },
    {
      id: 'q3', author: 'QuizBot', authorId: 'bot',
      title: 'Science & Space',
      desc: 'Explore questions about physics, chemistry, and the cosmos.',
      category: 'Science', difficulty: 'hard', tags: ['Science', 'Space', 'Physics'],
      questions: [
        { q: 'What is the speed of light in a vacuum?',                options: ['300,000 km/s','150,000 km/s','1,080,000 km/h','186 miles/s'], correct: 0 },
        { q: 'Which element has the atomic number 79?',                options: ['Silver','Platinum','Gold','Copper'],           correct: 2 },
        { q: 'What force keeps planets in orbit around the sun?',      options: ['Magnetic force','Gravity','Centrifugal force','Nuclear force'], correct: 1 },
        { q: 'How many moons does Mars have?',                         options: ['0','1','2','4'],                               correct: 2 },
        { q: "What is the most abundant gas in Earth's atmosphere?",   options: ['Oxygen','Carbon Dioxide','Argon','Nitrogen'],  correct: 3 },
      ],
      created: Date.now() - 3600000 * 5
    }
  ];
  save();
}



// PERSISTENCE

function save() {
  localStorage.setItem('qf_users',    JSON.stringify(state.users));
  localStorage.setItem('qf_quizzes',  JSON.stringify(state.quizzes));
  localStorage.setItem('qf_attempts', JSON.stringify(state.attempts));
}



// UTILITIES

function uid()         { return Math.random().toString(36).slice(2, 10); }
function initials(n)   { return n.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2); }
function diffColor(d)  { return d === 'easy' ? 'badge-green' : d === 'medium' ? 'badge-amber' : 'badge-red'; }
function scoreEmoji(p) { return p >= 90 ? '🏆' : p >= 70 ? '🎉' : p >= 50 ? '👍' : '📚'; }

function timeAgo(ts) {
  const d = Date.now() - ts;
  const m = Math.floor(d / 60000), h = Math.floor(d / 3600000), dy = Math.floor(d / 86400000);
  if (dy > 0) return dy + 'd ago';
  if (h  > 0) return h  + 'h ago';
  if (m  > 0) return m  + 'm ago';
  return 'just now';
}

function esc(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toast(msg, type = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = (type === 'success' ? '✓ ' : type === 'error' ? '✗ ' : '') + msg;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}



// RENDER ENGINE

function render() {
  const app = document.getElementById('app');
  app.innerHTML = renderNav() + `<main class="main"><div class="page">${renderPage()}</div></main>`;
  bindEvents();
}

function renderNav() {
  return `
    <nav class="nav">
      <div class="logo" onclick="navigate('home')">
        <span>⚡</span>QuizForge
      </div>
      <div class="nav-right">
        ${state.user ? `
          <button class="btn btn-primary" onclick="navigate('create')">+ Create Quiz</button>
          <div class="dropdown">
            <div class="avatar" onclick="toggleDropdown()">${initials(state.user.name)}</div>
            ${state.dropdown ? `
              <div class="dropdown-menu">
                <div style="padding:.5rem .85rem .35rem;font-size:.78rem;color:var(--text3)">${state.user.name}</div>
                <div class="divider" style="margin:.35rem 0"></div>
                <button class="dropdown-item" onclick="navigate('profile')">My Quizzes</button>
                <button class="dropdown-item danger" onclick="logout()">Log out</button>
              </div>` : ''}
          </div>
        ` : `
          <button class="btn btn-ghost" onclick="navigate('auth')">Log in</button>
          <button class="btn btn-primary" onclick="navigate('auth')">Sign up</button>
        `}
      </div>
    </nav>`;
}

function renderPage() {
  switch (state.page) {
    case 'home':    return renderHome();
    case 'list':    return renderList();
    case 'create':  return renderCreate();
    case 'take':    return renderTake();
    case 'results': return renderResults();
    case 'auth':    return renderAuth();
    case 'profile': return renderProfile();
    default:        return renderHome();
  }
}


// ─────────────────────────────────────────────// HOME PAGE

function renderHome() {
  const total        = state.quizzes.length;
  const totalQ       = state.quizzes.reduce((a, q) => a + q.questions.length, 0);
  const totalAttempts = state.attempts.length;

  return `
    <div class="hero">
      <div class="hero-title"> Welcome <br>Master anything.</div>
      <p class="hero-sub">Create interactive quizzes or dive into challenges made by the community.</p>
      <div class="hero-actions">
        <button class="btn btn-primary btn-lg" onclick="navigate('list')">🎯 Browse Quizzes</button>
        <button class="btn btn-secondary btn-lg" onclick="${state.user ? "navigate('create')" : "navigate('auth')"}">✏️ Create a Quiz</button>
      </div>
    </div>

    <div class="stats">
      <div class="stat-card"><div class="stat-num">${total}</div><div class="stat-lbl">Quizzes</div></div>
      <div class="stat-card"><div class="stat-num">${totalQ}</div><div class="stat-lbl">Questions</div></div>
      <div class="stat-card"><div class="stat-num">${totalAttempts}</div><div class="stat-lbl">Attempts</div></div>
    </div>

    <div class="section-head">
      <div class="section-title">Recent Quizzes</div>
      <button class="btn btn-secondary btn-sm" onclick="navigate('list')">View all →</button>
    </div>
    <div class="quiz-grid">
      ${state.quizzes.slice(-3).reverse().map(renderQuizCard).join('')}
    </div>`;
}



// QUIZ LIST

function renderList() {
  let quizzes = [...state.quizzes];

  if (state.filterCat !== 'All')
    quizzes = quizzes.filter(q => q.category === state.filterCat);

  if (state.search)
    quizzes = quizzes.filter(q =>
      q.title.toLowerCase().includes(state.search.toLowerCase()) ||
      q.desc.toLowerCase().includes(state.search.toLowerCase())
    );

  if (state.tab !== 'all')
    quizzes = quizzes.filter(q => q.difficulty === state.tab);

  quizzes = quizzes.sort((a, b) => b.created - a.created);

  const tabs = ['all', 'easy', 'medium', 'hard'];

  return `
    <div class="section-head">
      <div class="section-title">All Quizzes</div>
      <div class="search-wrap">
        <span class="search-icon">🔍</span>
        <input type="text" placeholder="Search quizzes..." id="search-input"
               value="${esc(state.search)}" oninput="handleSearch(this.value)">
      </div>
    </div>

    <div class="category-pills">
      ${CATEGORIES.map(c => `
        <button class="cat-pill ${state.filterCat === c ? 'active' : ''}" onclick="filterCat('${c}')">${c}</button>
      `).join('')}
    </div>

    <div class="tabs">
      ${tabs.map(t => `
        <button class="tab ${state.tab === t ? 'active' : ''}" onclick="setTab('${t}')">
          ${t.charAt(0).toUpperCase() + t.slice(1)}
        </button>
      `).join('')}
    </div>

    ${quizzes.length === 0
      ? `<div class="empty">
           <div class="empty-icon">🔎</div>
           <div class="empty-title">No quizzes found</div>
           <p>Try a different search or filter</p>
         </div>`
      : `<div class="quiz-grid">${quizzes.map(renderQuizCard).join('')}</div>`}`;
}

function renderQuizCard(q) {
  const attempts = state.attempts.filter(a => a.quizId === q.id).length;
  return `
    <div class="quiz-card" onclick="startQuiz('${q.id}')">
      <div class="quiz-card-title">${esc(q.title)}</div>
      <div class="quiz-card-desc">${esc(q.desc)}</div>
      <div class="quiz-card-meta">
        <div style="display:flex;gap:.4rem;align-items:center;flex-wrap:wrap">
          <span class="badge ${diffColor(q.difficulty)}">${q.difficulty}</span>
          <span class="chip">${esc(q.category)}</span>
        </div>
        <div style="font-size:.78rem;color:var(--text3);text-align:right">
          ${q.questions.length} Qs · ${attempts} plays<br>
          <span class="quiz-card-author">${esc(q.author)}</span>
        </div>
      </div>
    </div>`;
}



// CREATE QUIZ

function initDraft() {
  return { title: '', desc: '', category: 'Technology', difficulty: 'medium', questions: [] };
}

function renderCreate() {
  if (!state.user) { navigate('auth'); return ''; }
  if (!state.draft) state.draft = initDraft();
  const d = state.draft;

  return `
    <div class="section-head">
      <div class="section-title">Create a Quiz</div>
      <button class="btn btn-ghost" onclick="navigate('home')">← Back</button>
    </div>

    <div class="card" style="margin-bottom:1.5rem">
      <h3 style="font-family:Syne,sans-serif;margin-bottom:1rem;font-size:1rem">Quiz Details</h3>
      <div class="field">
        <label>Title *</label>
        <input type="text" id="d-title" value="${esc(d.title)}"
               placeholder="Give your quiz a catchy title" maxlength="80">
      </div>
      <div class="field">
        <label>Description</label>
        <textarea id="d-desc" placeholder="What is this quiz about?">${esc(d.desc)}</textarea>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
        <div class="field">
          <label>Category</label>
          <select id="d-cat">
            ${CATEGORIES.filter(c => c !== 'All').map(c => `<option ${d.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Difficulty</label>
          <select id="d-diff">
            ${['easy', 'medium', 'hard'].map(v => `<option ${d.difficulty === v ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>

    <div class="section-head">
      <div class="section-title" style="font-size:1.1rem">Questions</div>
      <button class="btn btn-secondary btn-sm" onclick="addQuestion()">+ Add Question</button>
    </div>

    <div id="questions-container">
      ${d.questions.map((q, i) => renderQuestionBuilder(q, i)).join('')}
    </div>

    ${d.questions.length === 0 ? `
      <div class="empty" style="margin-bottom:1rem">
        <div class="empty-icon">❓</div>
        <div class="empty-title">No questions yet</div>
        <p>Click "Add Question" to get started</p>
      </div>` : ''}

    <div style="display:flex;gap:.75rem;justify-content:flex-end;margin-top:1rem">
      <button class="btn btn-secondary" onclick="navigate('home')">Cancel</button>
      <button class="btn btn-primary" onclick="saveQuiz()" ${d.questions.length < 1 ? 'disabled' : ''}>
        Publish Quiz
      </button>
    </div>`;
}

function renderQuestionBuilder(q, i) {
  const letters = ['A', 'B', 'C', 'D'];
  return `
    <div class="question-block" id="qb-${i}">
      <div class="question-num">Q${i + 1}</div>
      <div class="field" style="margin-top:.5rem">
        <label>Question *</label>
        <input type="text" value="${esc(q.q)}" placeholder="Enter your question"
               onchange="updateQ(${i},'q',this.value)" maxlength="300">
      </div>
      <label style="margin-bottom:.5rem;display:block">Options (select the correct one)</label>
      ${q.options.map((opt, oi) => `
        <div class="option-row">
          <label class="correct-radio">
            <input type="radio" name="correct-${i}" value="${oi}"
                   ${q.correct === oi ? 'checked' : ''} onchange="updateQ(${i},'correct',${oi})">
          </label>
          <div class="option-letter ${q.correct === oi ? 'correct' : ''}">${letters[oi]}</div>
          <input type="text" value="${esc(opt)}" placeholder="Option ${letters[oi]}"
                 onchange="updateOption(${i},${oi},this.value)" style="flex:1">
        </div>
      `).join('')}
      <div style="display:flex;justify-content:flex-end;margin-top:.5rem">
        <button class="btn btn-danger btn-sm" onclick="removeQuestion(${i})">✕ Remove</button>
      </div>
    </div>`;
}



// QUIZ TAKING

function renderTake() {
  const quiz = state.activeQuiz;
  if (!quiz) return renderHome();

  const qi      = state.currentQ;
  const q       = quiz.questions[qi];
  const total   = quiz.questions.length;
  const pct     = (qi / total) * 100;
  const letters = ['A', 'B', 'C', 'D'];
  const sel      = state.answers[qi];
  const answered = state.answered;

  return `
    <div style="max-width:640px;margin:0 auto">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem">
        <button class="btn btn-ghost btn-sm" onclick="confirmLeave()">← Exit</button>
        <div style="font-size:.85rem;color:var(--text2)">Question ${qi + 1} of ${total}</div>
        <span class="badge ${diffColor(quiz.difficulty)}">${quiz.difficulty}</span>
      </div>

      <div class="progress-bar">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>

      <div class="card">
        <div class="question-text">${esc(q.q)}</div>

        ${q.options.map((opt, oi) => {
          let cls = '';
          if (answered) {
            if (oi === q.correct) cls = 'correct-ans';
            else if (oi === sel && sel !== q.correct) cls = 'wrong-ans';
          } else if (sel === oi) {
            cls = 'selected';
          }
          const faded = answered && oi !== sel && oi !== q.correct ? 'style="opacity:.5"' : '';
          return `
            <button class="option-btn ${cls}" onclick="${answered ? '' : 'selectAnswer(' + oi + ')'}" ${faded}>
              <div class="opt-indicator">${letters[oi]}</div>
              ${esc(opt)}
              ${answered && oi === q.correct ? ' ✓' : ''}
            </button>`;
        }).join('')}

        ${answered ? `
          <div class="feedback-msg ${sel === q.correct ? 'feedback-correct' : 'feedback-wrong'}">
            ${sel === q.correct
              ? '✓ Correct!'
              : '✗ Incorrect — correct answer: ' + letters[q.correct] + '. ' + esc(q.options[q.correct])}
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:.5rem">
            <button class="btn btn-primary" onclick="${qi < total - 1 ? 'nextQuestion()' : 'finishQuiz()'}">
              ${qi < total - 1 ? 'Next Question →' : 'See Results 🎯'}
            </button>
          </div>
        ` : sel !== undefined ? `
          <div style="display:flex;justify-content:flex-end;margin-top:.75rem">
            <button class="btn btn-primary" onclick="confirmAnswer()">Submit Answer</button>
          </div>
        ` : ''}
      </div>
    </div>`;
}



// RESULTS

function renderResults() {
  const quiz = state.activeQuiz;
  if (!quiz) return renderHome();

  const correct   = state.answers.filter((a, i) => a === quiz.questions[i].correct).length;
  const total     = quiz.questions.length;
  const pct       = Math.round((correct / total) * 100);
  const letters   = ['A', 'B', 'C', 'D'];
  const ringColor = pct >= 70 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--red)';

  return `
    <div style="max-width:640px;margin:0 auto">
      <div class="card" style="text-align:center;margin-bottom:1.5rem">
        <div class="score-ring" style="border-color:${ringColor}">
          <div class="score-pct" style="color:${ringColor}">${pct}%</div>
          <div class="score-lbl">${correct}/${total} correct</div>
        </div>
        <h2 style="font-size:1.5rem;margin-bottom:.5rem">
          ${scoreEmoji(pct)} ${pct >= 90 ? 'Outstanding!' : pct >= 70 ? 'Great job!' : pct >= 50 ? 'Good effort!' : 'Keep practicing!'}
        </h2>
        <p style="color:var(--text2);font-size:.9rem">You scored ${pct}% on "${esc(quiz.title)}"</p>
        <div style="display:flex;gap:.75rem;justify-content:center;margin-top:1.25rem;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="retakeQuiz()">Retake Quiz</button>
          <button class="btn btn-secondary" onclick="navigate('list')">Browse More</button>
          ${state.user ? `<button class="btn btn-secondary" onclick="navigate('create')">Create a Quiz</button>` : ''}
        </div>
      </div>

      <div class="section-head">
        <div class="section-title" style="font-size:1.1rem">Review Answers</div>
      </div>

      ${quiz.questions.map((q, i) => {
        const userAns  = state.answers[i];
        const isCorrect = userAns === q.correct;
        return `
          <div class="result-item ${isCorrect ? 'ri-correct' : 'ri-wrong'}">
            <div style="display:flex;align-items:flex-start;gap:.5rem;margin-bottom:.5rem">
              <span style="color:${isCorrect ? 'var(--green)' : 'var(--red)'}">${isCorrect ? '✓' : '✗'}</span>
              <span style="font-size:.9rem;font-weight:500">${esc(q.q)}</span>
            </div>
            ${!isCorrect ? `
              <p style="font-size:.82rem;color:var(--text2);margin-left:1.25rem">
                Your answer: <span style="color:var(--red)">
                  ${userAns !== undefined ? letters[userAns] + '. ' + esc(q.options[userAns]) : 'Not answered'}
                </span><br>
                Correct: <span style="color:var(--green)">${letters[q.correct]}. ${esc(q.options[q.correct])}</span>
              </p>` : ''}
          </div>`;
      }).join('')}
    </div>`;
}



// AUTH

function renderAuth() {
  const isLogin = state.authTab !== 'signup';
  return `
    <div class="auth-wrap">
      <div class="card">
        <div style="text-align:center;margin-bottom:1.5rem">
          <div style="font-size:2rem;margin-bottom:.5rem">⚡</div>
          <h2 style="font-family:Syne,sans-serif">${isLogin ? 'Welcome back' : 'Join QuizForge'}</h2>
          <p style="font-size:.875rem;color:var(--text2)">${isLogin ? 'Log in to your account' : 'Create a free account'}</p>
        </div>

        <div class="tabs" style="width:100%;margin-bottom:1.25rem">
          <button class="tab ${isLogin ? 'active' : ''}" style="flex:1" onclick="state.authTab='login';render()">Log in</button>
          <button class="tab ${!isLogin ? 'active' : ''}" style="flex:1" onclick="state.authTab='signup';render()">Sign up</button>
        </div>

        ${!isLogin ? `
          <div class="field">
            <label>Full Name</label>
            <input type="text" id="auth-name" placeholder="Your name">
          </div>` : ''}

        <div class="field">
          <label>Email</label>
          <input type="email" id="auth-email" placeholder="you@example.com">
        </div>
        <div class="field">
          <label>Password</label>
          <input type="password" id="auth-pass" placeholder="••••••••">
        </div>

        <button class="btn btn-primary btn-lg" style="width:100%"
                onclick="${isLogin ? 'doLogin()' : 'doSignup()'}">
          ${isLogin ? 'Log in →' : 'Create Account →'}
        </button>

        ${isLogin ? `
          <p style="text-align:center;font-size:.8rem;color:var(--text3);margin-top:.75rem">
            Demo: use any email and "password"
          </p>` : ''}

        <div class="divider"></div>
        <button class="btn btn-ghost btn-sm" style="width:100%;text-align:center" onclick="navigate('home')">
          Continue without account
        </button>
      </div>
    </div>`;
}



// PROFILE

function renderProfile() {
  if (!state.user) { navigate('auth'); return ''; }

  const myQuizzes  = state.quizzes.filter(q => q.authorId === state.user.id);
  const myAttempts = state.attempts.filter(a => a.userId === state.user.id);
  const avgScore   = myAttempts.length
    ? Math.round(myAttempts.reduce((s, a) => s + a.pct, 0) / myAttempts.length)
    : 0;

  return `
    <div class="section-head">
      <div class="section-title">My Profile</div>
      <button class="btn btn-primary btn-sm" onclick="navigate('create')">+ New Quiz</button>
    </div>

    <div class="card" style="margin-bottom:1.5rem">
      <div style="display:flex;align-items:center;gap:1rem">
        <div class="avatar" style="width:52px;height:52px;font-size:1.1rem;flex-shrink:0">
          ${initials(state.user.name)}
        </div>
        <div>
          <div style="font-family:Syne,sans-serif;font-weight:700;font-size:1.1rem">${esc(state.user.name)}</div>
          <div style="font-size:.85rem;color:var(--text2)">${esc(state.user.email)}</div>
        </div>
      </div>
      <div class="divider"></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.75rem;text-align:center">
        <div>
          <div style="font-family:Syne,sans-serif;font-size:1.4rem;font-weight:700;color:var(--accent2)">${myQuizzes.length}</div>
          <div style="font-size:.78rem;color:var(--text2)">Quizzes created</div>
        </div>
        <div>
          <div style="font-family:Syne,sans-serif;font-size:1.4rem;font-weight:700;color:var(--accent2)">${myAttempts.length}</div>
          <div style="font-size:.78rem;color:var(--text2)">Quizzes taken</div>
        </div>
        <div>
          <div style="font-family:Syne,sans-serif;font-size:1.4rem;font-weight:700;color:var(--accent2)">${avgScore}%</div>
          <div style="font-size:.78rem;color:var(--text2)">Avg score</div>
        </div>
      </div>
    </div>

    <div class="section-head">
      <div class="section-title" style="font-size:1.1rem">My Quizzes</div>
    </div>

    ${myQuizzes.length === 0
      ? `<div class="empty">
           <div class="empty-icon">✏️</div>
           <div class="empty-title">No quizzes yet</div>
           <button class="btn btn-primary btn-sm" onclick="navigate('create')">Create your first quiz</button>
         </div>`
      : `<div class="quiz-grid">
           ${[...myQuizzes].reverse().map(q => `
             <div class="quiz-card">
               <div class="quiz-card-title">${esc(q.title)}</div>
               <div class="quiz-card-desc">${esc(q.desc)}</div>
               <div class="quiz-card-meta">
                 <span class="badge ${diffColor(q.difficulty)}">${q.difficulty}</span>
                 <span style="font-size:.78rem;color:var(--text3)">${q.questions.length} Qs</span>
               </div>
               <div style="display:flex;gap:.5rem;margin-top:.75rem">
                 <button class="btn btn-secondary btn-sm" style="flex:1" onclick="startQuiz('${q.id}')">▶ Take</button>
                 <button class="btn btn-danger btn-sm" onclick="deleteQuiz('${q.id}')">✕</button>
               </div>
             </div>
           `).join('')}
         </div>`}

    ${myAttempts.length > 0 ? `
      <div class="section-head" style="margin-top:2rem">
        <div class="section-title" style="font-size:1.1rem">Recent Activity</div>
      </div>
      ${[...myAttempts].slice(-5).reverse().map(a => {
        const quiz = state.quizzes.find(q => q.id === a.quizId);
        return quiz ? `
          <div class="result-item">
            <div style="display:flex;align-items:center;justify-content:space-between">
              <span style="font-size:.9rem;font-weight:500">${esc(quiz.title)}</span>
              <div style="display:flex;align-items:center;gap:.5rem">
                <span style="color:${a.pct >= 70 ? 'var(--green)' : a.pct >= 50 ? 'var(--amber)' : 'var(--red)'};font-weight:600">
                  ${a.pct}%
                </span>
                <span style="font-size:.78rem;color:var(--text3)">${timeAgo(a.ts)}</span>
              </div>
            </div>
          </div>` : '';
      }).join('')}
    ` : ''}`;
}



// NAVIGATION

function navigate(page) {
  state.page     = page;
  state.dropdown = false;
  if (page === 'create') state.draft = initDraft();
  window.scrollTo(0, 0);
  render();
}

function toggleDropdown() {
  state.dropdown = !state.dropdown;
  render();
}

function bindEvents() {
  document.addEventListener('click', function handler(e) {
    if (state.dropdown && !e.target.closest('.dropdown')) {
      state.dropdown = false;
      render();
    }
  }, { once: true });
}



// SEARCH & FILTERS

function handleSearch(v) { state.search    = v; render(); }
function setTab(t)        { state.tab       = t; render(); }
function filterCat(c)     { state.filterCat = c; render(); }



// AUTH ACTIONS

function doLogin() {
  const email = document.getElementById('auth-email').value.trim();
  const pass  = document.getElementById('auth-pass').value;
  if (!email) { toast('Enter your email', 'error'); return; }
  const user = state.users.find(u => u.email === email);
  if (!user)              { toast('Account not found', 'error'); return; }
  if (pass !== user.password) { toast('Incorrect password', 'error'); return; }
  state.user = user;
  toast('Welcome back, ' + user.name + '!', 'success');
  navigate('home');
}

function doSignup() {
  const name  = document.getElementById('auth-name').value.trim();
  const email = document.getElementById('auth-email').value.trim();
  const pass  = document.getElementById('auth-pass').value;
  if (!name || !email || !pass) { toast('Please fill all fields', 'error'); return; }
  if (state.users.find(u => u.email === email)) { toast('Email already registered', 'error'); return; }
  if (pass.length < 4) { toast('Password too short (min 4 chars)', 'error'); return; }
  const user = { id: uid(), name, email, password: pass };
  state.users.push(user);
  state.user = user;
  save();
  toast('Account created! Welcome, ' + name + '!', 'success');
  navigate('home');
}

function logout() {
  state.user     = null;
  state.dropdown = false;
  toast('Logged out');
  navigate('home');
}



// QUIZ CREATION ACTIONS

function addQuestion() {
  syncDraft();
  state.draft.questions.push({ q: '', options: ['', '', '', ''], correct: 0 });
  render();
  setTimeout(() => {
    const blocks = document.querySelectorAll('.question-block');
    if (blocks.length) blocks[blocks.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 100);
}

function removeQuestion(i) {
  syncDraft();
  state.draft.questions.splice(i, 1);
  render();
}

function updateQ(i, field, val) {
  if (!state.draft) return;
  state.draft.questions[i][field] = isNaN(val) ? val : Number(val);
}

function updateOption(i, oi, val) {
  if (!state.draft) return;
  state.draft.questions[i].options[oi] = val;
}

function syncDraft() {
  if (!state.draft) return;
  const t  = document.getElementById('d-title');
  const d  = document.getElementById('d-desc');
  const c  = document.getElementById('d-cat');
  const df = document.getElementById('d-diff');
  if (t)  state.draft.title      = t.value;
  if (d)  state.draft.desc       = d.value;
  if (c)  state.draft.category   = c.value;
  if (df) state.draft.difficulty = df.value;

  document.querySelectorAll('.question-block').forEach((block, bi) => {
    const qInput = block.querySelector('input[type=text]');
    if (qInput && state.draft.questions[bi]) state.draft.questions[bi].q = qInput.value;
    block.querySelectorAll('.option-row input[type=text]').forEach((inp, oi) => {
      if (state.draft.questions[bi]) state.draft.questions[bi].options[oi] = inp.value;
    });
  });
}

function saveQuiz() {
  syncDraft();
  const d = state.draft;
  if (!d.title.trim()) { toast('Please add a title', 'error'); return; }
  if (d.questions.length < 1) { toast('Add at least 1 question', 'error'); return; }
  for (let i = 0; i < d.questions.length; i++) {
    if (!d.questions[i].q.trim()) { toast(`Question ${i + 1} is empty`, 'error'); return; }
    if (d.questions[i].options.some(o => !o.trim())) { toast(`Fill all options for Q${i + 1}`, 'error'); return; }
  }
  const quiz = {
    id:         uid(),
    author:     state.user.name,
    authorId:   state.user.id,
    title:      d.title,
    desc:       d.desc,
    category:   d.category,
    difficulty: d.difficulty,
    tags:       [],
    questions:  d.questions,
    created:    Date.now()
  };
  state.quizzes.push(quiz);
  state.draft = null;
  save();
  toast('Quiz published!', 'success');
  navigate('list');
}

function deleteQuiz(id) {
  if (!confirm('Delete this quiz?')) return;
  state.quizzes = state.quizzes.filter(q => q.id !== id);
  save();
  toast('Quiz deleted');
  render();
}


// QUIZ TAKING ACTIONS

function startQuiz(id) {
  const quiz = state.quizzes.find(q => q.id === id);
  if (!quiz) return;
  state.activeQuiz = quiz;
  state.currentQ   = 0;
  state.answers    = new Array(quiz.questions.length).fill(undefined);
  state.answered   = false;
  navigate('take');
}

function selectAnswer(oi) {
  state.answers[state.currentQ] = oi;
  render();
}

function confirmAnswer() {
  if (state.answers[state.currentQ] === undefined) { toast('Select an answer first', 'error'); return; }
  state.answered = true;
  render();
}

function nextQuestion() {
  state.currentQ++;
  state.answered = false;
  render();
  window.scrollTo(0, 0);
}

function finishQuiz() {
  const quiz    = state.activeQuiz;
  const correct = state.answers.filter((a, i) => a === quiz.questions[i].correct).length;
  const pct     = Math.round((correct / quiz.questions.length) * 100);
  if (state.user) {
    state.attempts.push({ quizId: quiz.id, userId: state.user.id, pct, ts: Date.now() });
    save();
  }
  navigate('results');
}

function retakeQuiz()  { startQuiz(state.activeQuiz.id); }
function confirmLeave() { if (confirm('Exit the quiz? Your progress will be lost.')) navigate('list'); }


render();
