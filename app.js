// -------------- firebase initialization and setup--------------------------
const firebaseConfig = {
  apiKey: "AIzaSyBb_w5L4Z3s98f74Yt4ioghX3jVdenrxNI",
  authDomain: "quiz-mern.firebaseapp.com",
  projectId: "quiz-mern",
  storageBucket: "quiz-mern.firebasestorage.app",
  messagingSenderId: "432444234879",
  appId: "1:432444234879:web:e7634223fb165c609cf34a",
  measurementId: "G-BPTG3DV1KB",
  databaseURL: "https://quiz-mern-default-rtdb.firebaseio.com"
};

var app = firebase.initializeApp(firebaseConfig);
var database = firebase.database();

// ----------------------- Database refrences------------------
const questionsRef = database.ref("quizData/questions");
const resultsRef = database.ref("quizData/results");

// --------------------- Quiz variables-----------------------
let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let isAnswerLocked = false;
let timerInterval = null;
const TIME_PER_QUESTION = 60;
let timeLeft = TIME_PER_QUESTION;

// ---------------------- DOM elements-------------------
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextButton = document.getElementById('next-btn');
const feedbackElement = document.getElementById('feedback');
const resultScreen = document.getElementById('result-screen');
const questionScreen = document.getElementById('question-screen');
const finalScoreElement = document.getElementById('final-score');
const restartButton = document.getElementById('restart-btn');
const questionCounter = document.getElementById('question-counter');
const timerDisplay = document.getElementById('timer-display');

// ------------------------ load question with auto seed-----------------------
function loadQuestionsFromFirebase() {
  questionsRef.once('value')
    .then(snapshot => {
      const data = snapshot.val();
      if (data) {
        questions = Object.values(data);
        startQuiz();
      } else {
        console.log("No questions found. Adding default questions...");
        seedDefaultQuestions();
      }
    })
    .catch(error => console.error("Error loading questions:", error));
}

function seedDefaultQuestions() {
  const defaultQuestions = [
    { question: "Which tag is used to link an external CSS file?", options: ["<style>", "<script>", "<link>", "<css>"], answer: "<link>" },
    { question: "What does <!DOCTYPE html> indicate?", options: ["Browser version", "Document type", "HTML version", "CSS version"], answer: "Document type" },
    { question: "Which CSS property is used to change the background color of an element?", options: ["color", "bg-color", "background-color", "text-color"], answer: "background-color" },
    { question: "Which method adds a new item to the end of an array in JavaScript?", options: ["append()", "add()", "push()", "insertLast()"], answer: "push()" },
    { question: "Which HTML element defines the title of a document?", options: ["<head>", "<title>", "<meta>", "<header>"], answer: "<title>" },
    { question: "Which operator is used for strict equality in JavaScript?", options: ["==", "===", "=", "!="], answer: "===" },
    { question: "Which CSS property changes the font size?", options: ["font-style", "font-size", "text-size", "font-weight"], answer: "font-size" },
    { question: "Which HTML attribute specifies an image source?", options: ["src", "href", "img", "link"], answer: "src" },
    { question: "What is the output of: console.log(typeof null)?", options: ["object", "null", "undefined", "number"], answer: "object" },
    { question: "Which JavaScript function parses a string to an integer?", options: ["parseInt()", "toInteger()", "Number()", "parseNumber()"], answer: "parseInt()" }
  ];

  // Wait for all pushes before starting quiz
  const pushPromises = defaultQuestions.map(q => questionsRef.push(q));
  Promise.all(pushPromises)
    .then(() => loadQuestionsFromFirebase())
    .catch(err => console.error("Error seeding questions:", err));
}

// ------------------------ Timer functions---------------------
function clearTimer() { if (timerInterval) clearInterval(timerInterval); }

function startTimer() {
  clearTimer();
  timeLeft = TIME_PER_QUESTION;
  timerDisplay.textContent = `${timeLeft}s`;

  timerInterval = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = `${timeLeft}s`;

    if (timeLeft <= 10) timerDisplay.style.color = 'rgba(220, 38, 38, 1)';
    if (timeLeft <= 0) {
      clearTimer();
      handleTimerExpiry();
    }
  }, 1000);
}

function handleTimerExpiry() {
  isAnswerLocked = true;
  feedbackElement.textContent = "Time's up!";

  const currentQuestion = questions[currentQuestionIndex];
  Array.from(optionsContainer.children).forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === currentQuestion.answer) btn.classList.add('correct');
  });

  nextButton.disabled = false;
  nextButton.style.opacity = '1';
  nextButton.style.cursor = 'pointer';

  setTimeout(() => { if (isAnswerLocked) nextButton.click(); }, 2000);
}

// ================== QUIZ FUNCTIONS ==================
function startQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  isAnswerLocked = false;
  clearTimer();
  resultScreen.classList.add('hidden');
  questionScreen.classList.remove('hidden');
  nextButton.textContent = 'Next Question';
  displayQuestion();
}

function displayQuestion() {
  optionsContainer.innerHTML = '';
  feedbackElement.textContent = '';
  isAnswerLocked = false;

  nextButton.disabled = true;
  nextButton.style.opacity = '0.5';
  nextButton.style.cursor = 'not-allowed';

  const currentQuestion = questions[currentQuestionIndex];
  questionText.textContent = currentQuestion.question;
  questionCounter.textContent = `Question ${currentQuestionIndex + 1} / ${questions.length}`;

  startTimer();

  currentQuestion.options.forEach(opt => {
    const btn = document.createElement('button');
    btn.textContent = opt;
    btn.classList.add('option-btn');
    btn.addEventListener('click', () => selectAnswer(btn, opt, currentQuestion.answer));
    optionsContainer.appendChild(btn);
  });
}

function selectAnswer(selectedButton, selectedAnswer, correctAnswer) {
  if (isAnswerLocked) return;
  isAnswerLocked = true;
  clearTimer();

  if (selectedAnswer === correctAnswer) {
    selectedButton.classList.add('correct');
    feedbackElement.textContent = "Correct!";
    score++;
  } else {
    selectedButton.classList.add('wrong');
    feedbackElement.textContent = "Wrong!";
    Array.from(optionsContainer.children).forEach(btn => {
      if (btn.textContent === correctAnswer) btn.classList.add('correct');
    });
  }

  Array.from(optionsContainer.children).forEach(btn => btn.disabled = true);
  nextButton.disabled = false;
  nextButton.style.opacity = '1';
  nextButton.style.cursor = 'pointer';
  if (currentQuestionIndex === questions.length - 1) nextButton.textContent = 'View Results';
}

nextButton.addEventListener('click', () => {
  currentQuestionIndex++;
  clearTimer();
  if (currentQuestionIndex < questions.length) displayQuestion();
  else showResult();
});

restartButton.addEventListener('click', loadQuestionsFromFirebase);

// ----------------------- show results -----------------------------
function showResult() {
  clearTimer();
  questionScreen.classList.add('hidden');
  resultScreen.classList.remove('hidden');

  const total = questions.length;
  const percentage = ((score / total) * 100).toFixed(0);

  let msg = '';
  if (percentage == 100) msg = "Excellent!";
  else if (percentage >= 80) msg = "Great job!";
  else if (percentage >= 50) msg = "Keep practicing!";
  else msg = "Don't give up!";

  finalScoreElement.innerHTML = `Your final score: <span class="final-score-number">${score} / ${total}</span><br>${msg}`;

  const newResultRef = resultsRef.push();
  newResultRef.set({ score, total, percentage, date: new Date().toISOString() });
}

// --------------------- start app-------------------------
window.onload = loadQuestionsFromFirebase;
