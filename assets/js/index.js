/**
 * ============================================
 * MAIN ENTRY POINT (index.js)
 * ============================================

 * This file is the starting point of your application.
 * It handles:
 * - Getting DOM elements
 * - Form validation
 * - Starting the quiz
 * - Loading/error states
 *
 * DOM ELEMENTS TO GET:
 * - quizOptionsForm: #quizOptions
 * - playerNameInput: #playerName
 * - categoryInput: #categoryMenu
 * - difficultyOptions: #difficultyOptions
 * - questionsNumber: #questionsNumber
 * - startQuizBtn: #startQuiz
 * - questionsContainer: .questions-container
 *
 * FUNCTIONS TO IMPLEMENT:
 * - showLoading() - Display loading spinner
 * - hideLoading() - Remove loading spinner
 * - showError(message) - Display error card
 * - validateForm() - Check if form is valid
 * - showFormError(message) - Show error on form
 * - resetToStart() - Reset to initial state
 * - startQuiz() - Main function to start quiz
 */
// ============================================
// TODO: Get DOM Element References
// ============================================
// Use document.getElementById() and document.querySelector()

import Quiz from './quiz.js';
import Question from './question.js';

const quizOptionsForm = document.getElementById('quizOptions');
const playerNameInput = document.getElementById('playerName');
const categoryInput = document.getElementById('categoryMenu');
const difficultyOptions = document.getElementById('difficultyOptions');
const questionsNumber = document.getElementById('questionsNumber');
const startQuizBtn = document.getElementById('startQuiz');
const questionsContainer = document.querySelector('.questions-container');

const categoryOptions = document.querySelectorAll('#categorySelect .custom-select-option');
categoryOptions.forEach(option => {
    option.addEventListener('click', () => {
        const value = option.dataset.value || 'Random';
        categoryInput.value = value;
        selectedCategory = value;
        console.log('Selected Category:', value);
    });
});

const difficultyOptionsList = document.querySelectorAll('#difficultySelect .custom-select-option');
difficultyOptionsList.forEach(option => {
    option.addEventListener('click', () => {
        const value = option.dataset.value;
        difficultyOptions.value = value;
        console.log('Selected Difficulty:', value);
    });
});



// ============================================
// TODO: Create variable to store current quiz
// ============================================

let currentQuiz = null;
let selectedCategory = 'Random';


// ============================================
// TODO: Create showLoading() function
// ============================================
// Set questionsContainer.innerHTML to loading HTML
// See index.html for the HTML structure

function showLoading() {
    questionsContainer.innerHTML = `
            <div class="loading-overlay">
            <div class="loading-spinner"></div>
            <p class="loading-text">Loading Questions...</p>
            </div>
        `;
}


// ============================================
// TODO: Create hideLoading() function
// ============================================
// Find and remove the loading overlay

function hideLoading() {
    questionsContainer.innerHTML = '';
}


// ============================================
// TODO: Create showError(message) function
// ============================================
// Set questionsContainer.innerHTML to error HTML
// Include the message parameter in the display
// Add click listener to retry button that calls resetToStart()

function showError(message) {
    questionsContainer.innerHTML = `
    <div class="error">
      <p>${message}</p>
      <button id="retryBtn">Retry</button>
    </div>
  `;

    const retryBtn = document.getElementById('retryBtn');
    retryBtn.addEventListener('click', () => {
        resetToStart();
    });
}

// ============================================
// TODO: Create validateForm() function
// ============================================
// Return object: { isValid: boolean, error: string | null }
// Check:
// 1. questionsNumber has a value
// 2. Value is >= 1 (minimum questions)
// 3. Value is <= 50 (maximum questions)

function validateForm() {
    const playerName = playerNameInput.value.trim();
    const numQuestions = parseInt(questionsNumber.value);

    if (!playerName) {
        showFormError('Please enter your name');
        return false;
    }

    if (isNaN(numQuestions) || numQuestions < 1 || numQuestions > 50) {
        showFormError('Number of questions must be between 1 and 50');
        return false;
    }

    if (!selectedCategory) {
        selectedCategory = 'Random';
    }

    if (!difficultyOptions.value) {
        difficultyOptions.value = 'easy';
    }

    return true;
}


// ============================================
// TODO: Create showFormError(message) function
// ============================================
// Create error div with class 'form-error'
// Insert before the start button
// Remove after 3 seconds with fade effect

function showFormError(message) {
    let existingError = quizOptionsForm.querySelector('.form-error');
    if (existingError) {
        existingError.remove();
    }

    const errorEl = document.createElement('div');
    errorEl.classList.add('form-error');
    errorEl.textContent = message;

    quizOptionsForm.prepend(errorEl);
}


// ============================================
// TODO: Create resetToStart() function
// ============================================
// 1. Clear questionsContainer
// 2. Reset form values
// 3. Show the form (remove 'hidden' class)
// 4. Set currentQuiz = null

function resetToStart() {
    questionsContainer.innerHTML = '';
    playerNameInput.value = '';
    questionsNumber.value = 10;
    categoryInput.value = '';
    difficultyOptions.value = 'easy';
    selectedCategory = 'Random';

    if (quizOptionsForm.classList.contains('hidden')) {
        quizOptionsForm.classList.remove('hidden');
    }

    currentQuiz = null;
}


// ============================================
// TODO: Create async startQuiz() function
// ============================================
// This is the main function, called when Start button is clicked
//
// Steps:
// 1. Validate the form
// 2. If not valid, show error and return
// 3. Get form values:
//    - playerName (use 'Player' if empty)
//    - category
//    - difficulty
//    - numberOfQuestions
// 4. Create new Quiz instance
// 5. Hide the form (add 'hidden' class)
// 6. Show loading spinner
// 7. Try to fetch questions:
//    - await currentQuiz.getQuestions()
//    - Hide loading
//    - Check if questions exist
//    - Create first Question and display it
// 8. Catch any errors:
//    - Hide loading
//    - Show error message

async function startQuiz() {
  if (!validateForm()) return;

  const playerName = playerNameInput.value.trim() || 'Player';
  const category = categoryInput.value || 'Random';
  const difficulty = difficultyOptions.value || 'easy';
  const numberOfQuestions = parseInt(questionsNumber.value) || 10;

  currentQuiz = new Quiz(playerName, category, difficulty, numberOfQuestions);

  quizOptionsForm.classList.add('hidden');

  showLoading();

  try {
    await currentQuiz.getQuestions();

    hideLoading();

    if (!currentQuiz.questions || currentQuiz.questions.length === 0) {
      showError('No questions found for the selected options.');
      return;
    }

    const firstQuestion = new Question(
      currentQuiz,
      questionsContainer,
      () => {
        console.log('Quiz ended');
      },
      resetToStart
    );
    firstQuestion.displayQuestion();

  } catch (error) {
    hideLoading();
    showError('Failed to fetch questions. Please try again.');
    console.error(error);
  }
}



// ============================================
// TODO: Add Event Listeners
// ============================================
// 1. startQuizBtn click -> call startQuiz()
// 2. questionsNumber keydown -> if Enter, call startQuiz()
startQuizBtn.addEventListener('click', (e) => {
    e.preventDefault();

    if (!validateForm()) {
        console.log('Form not valid, cannot start quiz');
        return;
    }

    startQuiz();
});