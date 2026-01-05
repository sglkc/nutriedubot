// Quiz Data - Pertanyaan dan Jawaban
const quizData = [
  {
    question: "Apa fungsi utama karbohidrat bagi tubuh?",
    options: [
      "Membangun otot",
      "Sumber energi utama",
      "Memperkuat tulang",
      "Melawan penyakit"
    ],
    correct: 1
  },
  {
    question: "Makanan apa yang merupakan sumber protein hewani?",
    options: [
      "Nasi dan roti",
      "Sayur bayam",
      "Telur dan ikan",
      "Apel dan pisang"
    ],
    correct: 2
  },
  {
    question: "Berapa gelas air minimal yang harus diminum setiap hari?",
    options: [
      "2 gelas",
      "4 gelas",
      "6 gelas",
      "8 gelas"
    ],
    correct: 3
  },
  {
    question: "Sayuran berwarna oranye seperti wortel kaya akan vitamin apa?",
    options: [
      "Vitamin A",
      "Vitamin B",
      "Vitamin C",
      "Vitamin D"
    ],
    correct: 0
  },
  {
    question: "Apa manfaat utama sarapan pagi?",
    options: [
      "Membuat ngantuk",
      "Menambah berat badan",
      "Memberikan energi untuk aktivitas",
      "Membuat malas belajar"
    ],
    correct: 2
  },
  {
    question: "Buah apa yang kaya akan vitamin C?",
    options: [
      "Pisang",
      "Jeruk",
      "Anggur",
      "Melon"
    ],
    correct: 1
  },
  {
    question: "Makanan apa yang baik untuk kesehatan tulang?",
    options: [
      "Permen",
      "Susu dan keju",
      "Keripik",
      "Minuman bersoda"
    ],
    correct: 1
  },
  {
    question: "Berapa porsi sayur dan buah yang disarankan per hari?",
    options: [
      "1-2 porsi",
      "2-3 porsi",
      "5 porsi atau lebih",
      "Tidak perlu makan sayur buah"
    ],
    correct: 2
  },
  {
    question: "Apa yang terjadi jika kita jarang makan sayur?",
    options: [
      "Tubuh jadi lebih kuat",
      "Kekurangan vitamin dan serat",
      "Tidak ada pengaruh",
      "Tubuh jadi gemuk"
    ],
    correct: 1
  },
  {
    question: "Menu sarapan sehat terdiri dari?",
    options: [
      "Hanya minum air putih",
      "Permen dan coklat",
      "Nasi, lauk, sayur, dan buah",
      "Minuman manis saja"
    ],
    correct: 2
  }
];

// Quiz State
let currentQuestion = 0;
let userAnswers = [];
let score = 0;

// DOM Elements
const quizStart = document.getElementById('quiz-start');
const quizQuestions = document.getElementById('quiz-questions');
const quizResult = document.getElementById('quiz-result');
const questionContainer = document.getElementById('question-container');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnSubmit = document.getElementById('btn-submit');
const btnStartQuiz = document.getElementById('btn-start-quiz');
const btnRetry = document.getElementById('btn-retry');

// Initialize Quiz
function initQuiz() {
  userAnswers = new Array(quizData.length).fill(null);
  currentQuestion = 0;
  score = 0;
  
  btnStartQuiz.addEventListener('click', startQuiz);
  btnPrev.addEventListener('click', prevQuestion);
  btnNext.addEventListener('click', nextQuestion);
  btnSubmit.addEventListener('click', submitQuiz);
  btnRetry.addEventListener('click', retryQuiz);
}

// Start Quiz
function startQuiz() {
  quizStart.style.display = 'none';
  quizQuestions.style.display = 'block';
  showQuestion();
}

// Show Question
function showQuestion() {
  const question = quizData[currentQuestion];
  const letters = ['A', 'B', 'C', 'D'];
  
  let optionsHTML = '';
  question.options.forEach((option, index) => {
    const selectedClass = userAnswers[currentQuestion] === index ? 'selected' : '';
    optionsHTML += `
      <div class="option-item ${selectedClass}" data-index="${index}">
        <span class="option-letter">${letters[index]}</span>
        <span class="option-text">${option}</span>
      </div>
    `;
  });
  
  questionContainer.innerHTML = `
    <div class="question-text">
      <span class="question-number">${currentQuestion + 1}</span>
      ${question.question}
    </div>
    <div class="options-list">
      ${optionsHTML}
    </div>
  `;
  
  // Add click listeners to options
  const options = questionContainer.querySelectorAll('.option-item');
  options.forEach(option => {
    option.addEventListener('click', () => selectOption(option));
  });
  
  // Update progress
  updateProgress();
  
  // Update navigation buttons
  updateNavigation();
}

// Select Option
function selectOption(optionElement) {
  const index = parseInt(optionElement.dataset.index);
  userAnswers[currentQuestion] = index;
  
  // Update UI
  const options = questionContainer.querySelectorAll('.option-item');
  options.forEach(opt => opt.classList.remove('selected'));
  optionElement.classList.add('selected');
}

// Update Progress
function updateProgress() {
  const progress = ((currentQuestion + 1) / quizData.length) * 100;
  progressFill.style.width = `${progress}%`;
  progressText.textContent = `Soal ${currentQuestion + 1}/${quizData.length}`;
}

// Update Navigation
function updateNavigation() {
  btnPrev.disabled = currentQuestion === 0;
  
  if (currentQuestion === quizData.length - 1) {
    btnNext.style.display = 'none';
    btnSubmit.style.display = 'block';
  } else {
    btnNext.style.display = 'block';
    btnSubmit.style.display = 'none';
  }
}

// Previous Question
function prevQuestion() {
  if (currentQuestion > 0) {
    currentQuestion--;
    showQuestion();
  }
}

// Next Question
function nextQuestion() {
  if (currentQuestion < quizData.length - 1) {
    currentQuestion++;
    showQuestion();
  }
}

// Submit Quiz
function submitQuiz() {
  // Calculate score
  score = 0;
  userAnswers.forEach((answer, index) => {
    if (answer === quizData[index].correct) {
      score++;
    }
  });
  
  const totalScore = score * 10;
  const correctCount = score;
  const wrongCount = quizData.length - score;
  
  // Determine result message
  let icon, title, message;
  if (totalScore >= 80) {
    icon = '🏆';
    title = 'Luar Biasa!';
    message = 'Kamu sangat hebat! Pengetahuan gizimu sudah sangat baik!';
  } else if (totalScore >= 60) {
    icon = '🎉';
    title = 'Bagus!';
    message = 'Terus belajar ya! Kamu sudah cukup memahami tentang gizi seimbang.';
  } else if (totalScore >= 40) {
    icon = '💪';
    title = 'Semangat!';
    message = 'Jangan menyerah! Baca lagi materinya dan coba lagi ya!';
  } else {
    icon = '📚';
    title = 'Ayo Belajar Lagi!';
    message = 'Pelajari materinya dengan teliti, lalu coba kuis ini lagi!';
  }
  
  // Update result UI
  document.getElementById('result-icon').textContent = icon;
  document.getElementById('result-title').textContent = title;
  document.getElementById('result-score').textContent = `Skor: ${totalScore}/100`;
  document.getElementById('result-message').textContent = message;
  document.getElementById('correct-count').textContent = correctCount;
  document.getElementById('wrong-count').textContent = wrongCount;
  
  // Show result
  quizQuestions.style.display = 'none';
  quizResult.style.display = 'block';
}

// Retry Quiz
function retryQuiz() {
  quizResult.style.display = 'none';
  quizStart.style.display = 'block';
  userAnswers = new Array(quizData.length).fill(null);
  currentQuestion = 0;
  score = 0;
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initQuiz);
