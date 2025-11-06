const firebaseConfig = {
  apiKey: "AIzaSyBb_w5L4Z3s98f74Yt4ioghX3jVdenrxNI",
  authDomain: "quiz-mern.firebaseapp.com",
  projectId: "quiz-mern",
  storageBucket: "quiz-mern.firebasestorage.app",
  messagingSenderId: "432444234879",
  appId: "1:432444234879:web:e7634223fb165c609cf34a",
  measurementId: "G-BPTG3DV1KB"
};

// Initialize Firebase
var app = firebase.initializeApp(firebaseConfig);
var database = firebase.database();


// Quiz Data - Questions based on HTML, CSS, and JavaScript
        const questions = [
            {
                question: "Which tag is used to link an external CSS file in HTML?",
                options: ["<style>", "<script>", "<link>", "<css>"],
                answer: "<link>"
            },
            {
                question: "What does the `<!DOCTYPE html>` declaration indicate in HTML?",
                options: ["Browser version", "Document type", "Scripting language", "HTML version"],
                answer: "Document type"
            },
            {
                question: "Which CSS property is used to change the background color of an element?",
                options: ["color", "bg-color", "background-color", "text-color"],
                answer: "background-color"
            },
            {
                question: "What are the main components of the CSS Box Model?",
                options: ["Height, Width, Depth", "Content, Padding, Border, Margin", "Font, Size, Color, Weight", "Top, Right, Bottom, Left"],
                answer: "Content, Padding, Border, Margin"
            },
            {
                question: "Which keyword is most commonly used to declare variables in Modern JavaScript (ES6+)?",
                options: ["var", "set", "const", "let's"],
                answer: "const"
            },
            {
                question: "Which method is used to add a new item to the end of an array in JavaScript?",
                options: ["append()", "add()", "push()", "insertLast()"],
                answer: "push()"
            },
            {
                question: "Which HTML tag is used to define an input field (like a text box)?",
                options: ["<text>", "<field>", "<input>", "<data>"],
                answer: "<input>"
            },
            {
                question: "How do you select the element with the ID 'header' in CSS?",
                options: [".header", "header", "#header", "*header"],
                answer: "#header"
            },
            {
                question: "What is the result (type) of `typeof null` in JavaScript?",
                options: ["null", "undefined", "object", "number"],
                answer: "object"
            },
            {
                question: "What does AJAX stand for?",
                options: ["Advanced JavaScript and XML", "Asynchronous JavaScript and XML", "All Java and XML", "Asynchronous JSON and XML"],
                answer: "Asynchronous JavaScript and XML"
            }
        ];

        // State variables
        let currentQuestionIndex = 0;
        let score = 0;
        let isAnswerLocked = false;
        
        // Timer Variables
        let timerInterval = null;
        const TIME_PER_QUESTION = 60; // 60 seconds (1 minute)
        let timeLeft = TIME_PER_QUESTION;

        // DOM Elements
        const questionText = document.getElementById('question-text');
        const optionsContainer = document.getElementById('options-container');
        const nextButton = document.getElementById('next-btn');
        const feedbackElement = document.getElementById('feedback');
        const resultScreen = document.getElementById('result-screen');
        const questionScreen = document.getElementById('question-screen');
        const finalScoreElement = document.getElementById('final-score');
        const restartButton = document.getElementById('restart-btn');
        const questionCounter = document.getElementById('question-counter');
        const timerDisplay = document.getElementById('timer-display'); // New timer element

        // Initial setup on window load
        window.onload = startQuiz;

        // Function to clear the timer interval
        function clearTimer() {
            if (timerInterval) {
                clearInterval(timerInterval);
                timerInterval = null;
            }
        }

        // Function to handle what happens when the timer runs out
        function handleTimerExpiry() {
            // Lock the answer selection
            isAnswerLocked = true;
            feedbackElement.textContent = "⌛ Time's up! The answer is marked as incorrect.";
            
            // Highlight the correct answer for the user to see
            const currentQuestion = questions[currentQuestionIndex];
            Array.from(optionsContainer.children).forEach(button => {
                button.disabled = true;
                if (button.textContent === currentQuestion.answer) {
                    button.classList.add('correct');
                }
            });
            
            // Enable next button
            nextButton.disabled = false;
            nextButton.style.opacity = '1';
            nextButton.style.cursor = 'pointer';

            // Automatically proceed to the next question after a brief delay for feedback
            setTimeout(() => {
                // If the user clicks Next before the timeout, this action won't occur
                if (isAnswerLocked) {
                    nextButton.click();
                }
            }, 2000);
        }

        // Function to start the countdown timer
        function startTimer() {
            clearTimer(); // Clear any previous timer

            timeLeft = TIME_PER_QUESTION;
            timerDisplay.textContent = `${timeLeft}s`;
            timerDisplay.style.color = '#8b5cf6'; // Initial timer color (Purple)
            timerDisplay.style.borderColor = '#8b5cf6';
            timerDisplay.style.backgroundColor = '#f3f4f6'; // Light gray background
            
            timerInterval = setInterval(() => {
                timeLeft--;
                timerDisplay.textContent = `${timeLeft}s`;

                // Change color when time is running low
                if (timeLeft <= 10) {
                    timerDisplay.style.color = '#dc2626'; // Red
                    timerDisplay.style.borderColor = '#dc2626';
                    timerDisplay.style.backgroundColor = '#fee2e2'; // Light Red Background
                }

                if (timeLeft <= 0) {
                    clearTimer();
                    handleTimerExpiry(); 
                }
            }, 1000);
        }

        // Function to start or reset the quiz
        function startQuiz() {
            currentQuestionIndex = 0;
            score = 0;
            isAnswerLocked = false;
            clearTimer(); // Ensure no lingering timer
            
            // UI setup
            resultScreen.classList.add('hidden');
            questionScreen.classList.remove('hidden');
            nextButton.textContent = 'Next Question';
            
            displayQuestion();
        }

        // Function to display the current question
        function displayQuestion() {
            // Clear previous content
            optionsContainer.innerHTML = '';
            feedbackElement.textContent = '';
            isAnswerLocked = false;
            
            // Disable and style the Next button initially
            nextButton.disabled = true;
            nextButton.style.opacity = '0.5';
            nextButton.style.cursor = 'not-allowed';

            const currentQuestion = questions[currentQuestionIndex];
            
            // Update question text and counter
            questionText.textContent = currentQuestion.question;
            questionCounter.textContent = `Question ${currentQuestionIndex + 1} / ${questions.length}`;

            // START THE TIMER for the new question
            startTimer();

            // Create buttons for options
            currentQuestion.options.forEach(option => {
                const button = document.createElement('button');
                button.textContent = option;
                // Add the base custom class
                button.classList.add('option-btn');
                
                // Attach the click event listener
                button.addEventListener('click', () => selectAnswer(button, option, currentQuestion.answer));
                
                optionsContainer.appendChild(button);
            });
        }

        // Function to handle answer selection
        function selectAnswer(selectedButton, selectedAnswer, correctAnswer) {
            if (isAnswerLocked) return; // Stop multiple selections
            isAnswerLocked = true;
            
            // CLEAR THE TIMER as the user has answered
            clearTimer();

            const isCorrect = selectedAnswer === correctAnswer;

            // Apply styling based on correctness
            if (isCorrect) {
                selectedButton.classList.add('correct');
                feedbackElement.textContent = "✅ Correct Answer!";
                score++;
            } else {
                selectedButton.classList.add('wrong');
                feedbackElement.textContent = "❌ Wrong Answer.";
                
                // Highlight the correct answer
                Array.from(optionsContainer.children).forEach(button => {
                    if (button.textContent === correctAnswer) {
                        button.classList.add('correct');
                    }
                });
            }

            // Disable all buttons after selection and remove hover effects
            Array.from(optionsContainer.children).forEach(button => {
                button.disabled = true;
            });

            // Enable next button and adjust styling
            nextButton.disabled = false;
            nextButton.style.opacity = '1';
            nextButton.style.cursor = 'pointer';

            // Change button text if it's the last question
            if (currentQuestionIndex === questions.length - 1) {
                nextButton.textContent = 'View Results';
            }
        }

        // Event listener for the Next button
        nextButton.addEventListener('click', () => {
            currentQuestionIndex++;
            clearTimer(); // Just in case, clear timer before moving

            if (currentQuestionIndex < questions.length) {
                displayQuestion(); // Load next question
            } else {
                showResult(); // End of quiz
            }
        });
        
        // Event listener for the Restart button
        restartButton.addEventListener('click', startQuiz);

        // Function to show final results
        function showResult() {
            clearTimer(); // Ensure timer is stopped
            questionScreen.classList.add('hidden');
            resultScreen.classList.remove('hidden');

            const totalQuestions = questions.length;
            const percentage = ((score / totalQuestions) * 100).toFixed(0);

            let message = '';
            if (percentage === "100") {
                message = "Excellent! You achieved a perfect score! 🏆";
            } else if (percentage >= "80") {
                message = "Great job! Your Web Tech knowledge is strong. 👍";
            } else if (percentage >= "50") {
                message = "Not bad, but there's room for improvement. 🤔";
            } else {
                message = "Don't give up! Try again next time. 🤓";
            }

            // Use the custom class for the score number display
            finalScoreElement.innerHTML = `Your final score is: <span class="final-score-number">${score} / ${totalQuestions}</span><br>${message}`;
        }