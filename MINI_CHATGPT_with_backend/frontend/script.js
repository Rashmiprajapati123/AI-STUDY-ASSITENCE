// Base URL of the Flask backend (see /backend folder). Change if you deploy it elsewhere.
const API_BASE = "http://127.0.0.1:5000/api";

const STORAGE_KEYS = {
  loggedIn: "studyAssistantLoggedIn",
  rememberedUser: "studyAssistantRememberedUser",
  chat: "studyAssistantChat",
  history: "studyAssistantHistory",
  bookmarks: "studyAssistantBookmarks",
  quizzes: "studyAssistantQuizCount"
};

const defaultMessages = [
  {
    type: "user",
    text: "What is Operating System?",
    time: "10:30 AM"
  },
  {
    type: "ai",
    text: "An Operating System (OS) is system software that manages computer hardware and software resources. It provides common services for programs and acts as an interface between the user and computer hardware.",
    time: "10:30 AM"
  },
  {
    type: "user",
    text: "What are the types of Operating System?",
    time: "10:32 AM"
  },
  {
    type: "ai",
    text: "The main types of Operating System are:\n1. Batch Operating System\n2. Time Sharing Operating System\n3. Distributed Operating System\n4. Network Operating System\n5. Real-Time Operating System",
    time: "10:32 AM"
  }
];

const sampleHistory = [
  {
    question: "What is Operating System?",
    answer: "An OS manages hardware, software resources, files, memory, and processes."
  },
  {
    question: "Explain normalization in DBMS.",
    answer: "Normalization organizes database tables to reduce redundancy and improve consistency."
  },
  {
    question: "What is polymorphism in OOP?",
    answer: "Polymorphism allows one interface to represent different underlying forms or behaviors."
  }
];

let chat = loadFromStorage(STORAGE_KEYS.chat, defaultMessages);
let historyItems = loadFromStorage(STORAGE_KEYS.history, sampleHistory);
let bookmarks = loadFromStorage(STORAGE_KEYS.bookmarks, []);
let quizCount = Number(localStorage.getItem(STORAGE_KEYS.quizzes) || "5");

function qs(selector, scope = document) {
  return scope.querySelector(selector);
}

function qsa(selector, scope = document) {
  return [...scope.querySelectorAll(selector)];
}

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.chat, JSON.stringify(chat));
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(historyItems));
  localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
  localStorage.setItem(STORAGE_KEYS.quizzes, String(quizCount));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return entities[char];
  });
}

function formatText(value) {
  return escapeHTML(value).replace(/\n/g, "<br>");
}

function getTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function setMessage(element, text, type) {
  if (!element) return;
  element.className = `form-message ${type || ""}`.trim();
  element.textContent = text;
}

function requireLogin() {
  const page = document.body.dataset.page;
  if (page !== "login" && localStorage.getItem(STORAGE_KEYS.loggedIn) !== "true") {
    window.location.href = "index.html";
  }
}

function initLogin() {
  const loginForm = qs("#loginForm");
  if (!loginForm) return;

  const usernameInput = qs("#username");
  const passwordInput = qs("#password");
  const rememberInput = qs("#rememberMe");
  const togglePassword = qs("#togglePassword");
  const loginMessage = qs("#loginMessage");
  const forgotPassword = qs("#forgotPassword");
  const signUpButton = qs("#signUpButton");
  const rememberedUser = localStorage.getItem(STORAGE_KEYS.rememberedUser);

  if (localStorage.getItem(STORAGE_KEYS.loggedIn) === "true") {
    window.location.href = "dashboard.html";
    return;
  }

  if (rememberedUser && usernameInput && rememberInput) {
    usernameInput.value = rememberedUser;
    rememberInput.checked = true;
  }

  togglePassword?.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    togglePassword.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  });

  forgotPassword?.addEventListener("click", () => {
    setMessage(loginMessage, "Password reset link sent to your registered email.", "success");
  });

  signUpButton?.addEventListener("click", () => {
    setMessage(loginMessage, "Sign up demo activated. Use any username and password to continue.", "success");
    usernameInput.focus();
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!usernameInput.value.trim() || !passwordInput.value.trim()) {
      setMessage(loginMessage, "Please enter both username and password.", "error");
      return;
    }

    if (rememberInput.checked) {
      localStorage.setItem(STORAGE_KEYS.rememberedUser, usernameInput.value.trim());
    } else {
      localStorage.removeItem(STORAGE_KEYS.rememberedUser);
    }

    localStorage.setItem(STORAGE_KEYS.loggedIn, "true");
    setMessage(loginMessage, "Login successful. Opening your dashboard...", "success");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 350);
  });
}

function initShell() {
  const page = document.body.dataset.page;

  qsa(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.nav === page);
  });

  qsa('[data-action="menu"]').forEach((button) => {
    button.addEventListener("click", () => {
      document.body.classList.toggle("sidebar-open");
    });
  });

  qsa('[data-action="logout"]').forEach((button) => {
    button.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.loggedIn);
      window.location.href = "index.html";
    });
  });

  qsa('[data-action="profile"]').forEach((button) => {
    button.addEventListener("click", () => {
      qs("#profilePopover")?.classList.toggle("open");
    });
  });

  qsa('[data-action="profile-close"]').forEach((button) => {
    button.addEventListener("click", () => {
      qs("#profilePopover")?.classList.remove("open");
    });
  });

  qsa(".global-search").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = new FormData(form).get("q").trim();
      if (value) {
        window.location.href = `history.html?q=${encodeURIComponent(value)}`;
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.body.classList.remove("sidebar-open");
      qs("#profilePopover")?.classList.remove("open");
    }
  });
}

function renderDashboardStats() {
  const questionsAsked = qs("#questionsAsked");
  const answersReceived = qs("#answersReceived");
  const quizzesTaken = qs("#quizzesTaken");
  if (!questionsAsked || !answersReceived || !quizzesTaken) return;

  const userQuestions = chat.filter((message) => message.type === "user").length;
  const aiAnswers = chat.filter((message) => message.type === "ai").length;
  questionsAsked.textContent = String(Math.max(12, userQuestions));
  answersReceived.textContent = String(Math.max(12, aiAnswers));
  quizzesTaken.textContent = String(quizCount);
}

function getDummyAnswer(question) {
  const lowerQuestion = question.toLowerCase();
  const topic = question.replace(/[?!.]/g, "").trim();

  if (lowerQuestion.includes("operating system")) {
    return "An Operating System manages memory, files, processes, devices, and security. It helps users and applications communicate with computer hardware in a controlled and efficient way.";
  }

  if (lowerQuestion.includes("data structure")) {
    return "A data structure is a way of organizing data so it can be accessed and updated efficiently. Common examples include arrays, stacks, queues, linked lists, trees, and graphs.";
  }

  if (lowerQuestion.includes("database") || lowerQuestion.includes("mysql")) {
    return "A database stores organized information so it can be searched, updated, and managed. MySQL is a relational database that uses SQL tables, rows, columns, keys, and queries.";
  }

  if (lowerQuestion.includes("python")) {
    return "Python is a beginner-friendly programming language used for web development, automation, data science, AI, and scripting. Its readable syntax makes it excellent for students.";
  }

  return `${topic || "This topic"} can be understood by breaking it into definition, purpose, working process, examples, and common use cases. Start with the core idea, then practice with one small example to make it stick.`;
}

function renderChat() {
  const chatMessages = qs("#chatMessages");
  if (!chatMessages) return;

  chatMessages.innerHTML = chat.map((message, index) => {
    const isAI = message.type === "ai";
    const actions = isAI
      ? `<div class="bubble-actions"><button class="mini-button" type="button" data-bookmark-index="${index}">Save Bookmark</button></div>`
      : "";

    return `
      <div class="message-row ${message.type}">
        ${isAI ? '<span class="avatar">AI</span>' : ""}
        <div class="bubble">
          ${formatText(message.text)}
          <span class="message-time">${message.time}</span>
          ${actions}
        </div>
      </div>
    `;
  }).join("");

  qsa("[data-bookmark-index]", chatMessages).forEach((button) => {
    button.addEventListener("click", () => addBookmark(Number(button.dataset.bookmarkIndex)));
  });

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addBookmark(chatIndex) {
  const message = chat[chatIndex];
  if (!message || message.type !== "ai") return;

  const question = [...chat].slice(0, chatIndex).reverse().find((item) => item.type === "user");
  const bookmark = {
    id: Date.now(),
    question: question ? question.text : "Saved AI answer",
    answer: message.text
  };

  if (!bookmarks.some((item) => item.answer === bookmark.answer)) {
    bookmarks.unshift(bookmark);
    saveData();
  }

  const button = qs(`[data-bookmark-index="${chatIndex}"]`);
  if (button) {
    button.textContent = "Saved";
  }
}

async function fetchAIAnswer(question) {
  try {
    const response = await fetch(`${API_BASE}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });
    const data = await response.json();
    if (!response.ok || data.error) throw new Error(data.error || "Request failed");
    return data.answer;
  } catch (error) {
    console.warn("AI backend unavailable, using offline answer instead:", error);
    return getDummyAnswer(question);
  }
}

function initChat() {
  const chatForm = qs("#chatForm");
  const chatInput = qs("#chatInput");
  const clearChat = qs("#clearChat");
  if (!chatForm || !chatInput) return;

  renderChat();

  chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = chatInput.value.trim();
    if (!question) return;

    chatInput.value = "";
    chat.push({ type: "user", text: question, time: getTime() });
    chat.push({ type: "ai", text: "Thinking...", time: getTime(), pending: true });
    renderChat();

    const answer = await fetchAIAnswer(question);

    const pendingIndex = chat.findIndex((message) => message.pending);
    if (pendingIndex !== -1) {
      chat[pendingIndex] = { type: "ai", text: answer, time: getTime() };
    } else {
      chat.push({ type: "ai", text: answer, time: getTime() });
    }

    historyItems.unshift({ question, answer });
    saveData();
    renderChat();
  });

  clearChat?.addEventListener("click", () => {
    chat = [];
    saveData();
    renderChat();
  });
}

function buildQuestion(topic, index, level) {
  const templates = [
    {
      question: `What is the main purpose of ${topic}?`,
      answers: ["To organize and solve a specific learning problem", "To remove all data from memory", "To make programs slower", "To avoid using logic"],
      correct: 0
    },
    {
      question: `Which option best describes a key concept in ${topic}?`,
      answers: ["A structured method for understanding and applying ideas", "A random collection of unrelated facts", "A tool used only for drawing", "A password storage format"],
      correct: 0
    },
    {
      question: `Why should students practice ${topic}?`,
      answers: ["It improves recall, problem solving, and exam confidence", "It makes notes disappear", "It replaces all classroom learning", "It is useful only once"],
      correct: 0
    },
    {
      question: `In ${topic}, what does ${level} difficulty usually require?`,
      answers: ["Clear concepts plus application-based thinking", "Only memorizing headings", "Ignoring examples", "Skipping revision"],
      correct: 0
    },
    {
      question: `Which study habit works well for ${topic}?`,
      answers: ["Practice small questions and review mistakes", "Read once without testing yourself", "Study only at the last minute", "Avoid summaries"],
      correct: 0
    }
  ];

  return templates[index % templates.length];
}

function renderQuiz(questions) {
  const quizOutput = qs("#quizOutput");
  if (!quizOutput) return;

  quizOutput.innerHTML = `
    <h2 class="section-title">Generated Quiz</h2>
    ${questions.map((item, questionIndex) => `
      <article class="quiz-question">
        <h3>${questionIndex + 1}. ${escapeHTML(item.question)}</h3>
        <div class="answers">
          ${item.answers.map((answer, answerIndex) => `
            <button class="answer-option ${answerIndex === item.correct ? "correct" : ""}" type="button" data-answer="${answerIndex === item.correct ? "correct" : "wrong"}">
              <span>${String.fromCharCode(65 + answerIndex)}) ${escapeHTML(answer)}</span>
              ${answerIndex === item.correct ? "<strong>&#10003;</strong>" : ""}
            </button>
          `).join("")}
        </div>
      </article>
    `).join("")}
  `;

  qsa("[data-answer]", quizOutput).forEach((button) => {
    button.addEventListener("click", () => {
      qsa("[data-answer]", button.closest(".quiz-question")).forEach((option) => option.classList.remove("selected", "wrong"));
      button.classList.add(button.dataset.answer === "correct" ? "selected" : "wrong");
    });
  });
}

async function fetchAIQuiz(topic, total, level) {
  try {
    const response = await fetch(`${API_BASE}/quiz`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, count: total, difficulty: level })
    });
    const data = await response.json();
    if (!response.ok || data.error || !Array.isArray(data.questions) || !data.questions.length) {
      throw new Error(data.error || "Request failed");
    }
    return data.questions;
  } catch (error) {
    console.warn("AI backend unavailable, using offline quiz instead:", error);
    return Array.from({ length: total }, (_, index) => buildQuestion(topic, index, level));
  }
}

function initQuiz() {
  const quizForm = qs("#quizForm");
  const topicInput = qs("#topicInput");
  const questionCount = qs("#questionCount");
  const difficulty = qs("#difficulty");
  const resetQuiz = qs("#resetQuiz");
  if (!quizForm || !topicInput || !questionCount || !difficulty) return;

  renderQuiz(Array.from({ length: 2 }, (_, index) => buildQuestion("Data Structures", index, "Medium")));

  quizForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const topic = topicInput.value.trim() || "General Knowledge";
    const total = Number(questionCount.value);
    const level = difficulty.value;

    const quizOutput = qs("#quizOutput");
    if (quizOutput) {
      quizOutput.innerHTML = '<div class="empty-state">Generating quiz with AI...</div>';
    }

    const questions = await fetchAIQuiz(topic, total, level);
    quizCount += 1;
    saveData();
    renderQuiz(questions);
  });

  resetQuiz?.addEventListener("click", () => {
    topicInput.value = "Data Structures";
    questionCount.value = "5";
    difficulty.value = "Medium";
    renderQuiz(Array.from({ length: 2 }, (_, index) => buildQuestion("Data Structures", index, "Medium")));
  });
}

function renderHistory(filter = "") {
  const historyList = qs("#historyList");
  if (!historyList) return;

  const searchTerm = filter.toLowerCase().trim();
  const items = historyItems.filter((item) => {
    return item.question.toLowerCase().includes(searchTerm) || item.answer.toLowerCase().includes(searchTerm);
  });

  if (!items.length) {
    historyList.innerHTML = '<div class="empty-state">No history found.</div>';
    return;
  }

  historyList.innerHTML = items.map((item) => `
    <article class="list-item">
      <h2>${escapeHTML(item.question)}</h2>
      <p>${escapeHTML(item.answer)}</p>
      <div class="list-actions">
        <button class="mini-button" type="button" data-save-history="${escapeHTML(item.answer)}" data-question="${escapeHTML(item.question)}">Bookmark Answer</button>
      </div>
    </article>
  `).join("");

  qsa("[data-save-history]", historyList).forEach((button) => {
    button.addEventListener("click", () => {
      const bookmark = {
        id: Date.now(),
        question: button.dataset.question,
        answer: button.dataset.saveHistory
      };
      if (!bookmarks.some((item) => item.answer === bookmark.answer)) {
        bookmarks.unshift(bookmark);
        saveData();
      }
      button.textContent = "Bookmarked";
    });
  });
}

function initHistory() {
  const historySearch = qs("#historySearch");
  const deleteHistory = qs("#deleteHistory");
  if (!historySearch && !deleteHistory) return;

  const query = new URLSearchParams(window.location.search).get("q") || "";
  if (historySearch) historySearch.value = query;
  renderHistory(query);

  historySearch?.addEventListener("input", () => renderHistory(historySearch.value));

  deleteHistory?.addEventListener("click", () => {
    historyItems = [];
    saveData();
    renderHistory("");
  });
}

function renderBookmarks() {
  const bookmarkList = qs("#bookmarkList");
  if (!bookmarkList) return;

  if (!bookmarks.length) {
    bookmarkList.innerHTML = '<div class="empty-state">No bookmarks yet. Save an AI response from Ask AI or History.</div>';
    return;
  }

  bookmarkList.innerHTML = bookmarks.map((item) => `
    <article class="list-item">
      <h2>${escapeHTML(item.question)}</h2>
      <p>${escapeHTML(item.answer)}</p>
      <div class="list-actions">
        <button class="danger-button" type="button" data-remove-bookmark="${item.id}">Remove Bookmark</button>
      </div>
    </article>
  `).join("");

  qsa("[data-remove-bookmark]", bookmarkList).forEach((button) => {
    button.addEventListener("click", () => {
      bookmarks = bookmarks.filter((item) => String(item.id) !== button.dataset.removeBookmark);
      saveData();
      renderBookmarks();
    });
  });
}

function initBookmarks() {
  const clearBookmarks = qs("#clearBookmarks");
  if (!qs("#bookmarkList") && !clearBookmarks) return;

  renderBookmarks();

  clearBookmarks?.addEventListener("click", () => {
    bookmarks = [];
    saveData();
    renderBookmarks();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  requireLogin();
  initLogin();
  initShell();
  renderDashboardStats();
  initChat();
  initQuiz();
  initHistory();
  initBookmarks();
});
