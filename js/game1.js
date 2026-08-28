(function () {
  'use strict';

  const maxPlates = 8;
  const plates = [];
  let nextPlateNumber = 1;
  let quizScore = 0;
  let verifiedQuestions = 0;

  const quizQuestions = [
    {
      operations: ['push(A)', 'push(B)', 'push(C)', 'pop()'],
      answer: 'B, A',
      choices: ['A, B', 'B, A', 'C, B']
    },
    {
      operations: ['push merah', 'push biru', 'pop()', 'push hijau', 'pop()'],
      answer: 'hijau, merah',
      choices: ['merah, hijau', 'biru, merah', 'hijau, merah']
    },
    {
      operations: ['push(1)', 'push(2)', 'pop()', 'push(3)', 'push(4)', 'pop()'],
      answer: '3, 1',
      choices: ['1, 3', '3, 1', '2, 3']
    }
  ];

  function getElement(id) {
    return document.getElementById(id);
  }

  function setCodeLine(operation, active) {
    getElement('code-' + operation).classList.toggle('active', active);
  }

  function animateCode(operation, duration) {
    setCodeLine(operation, true);
    window.setTimeout(function () { setCodeLine(operation, false); }, duration);
  }

  function updateStackView() {
    const stage = getElement('stack-stage');
    const emptyStack = getElement('empty-stack');
    stage.querySelectorAll('.plate').forEach(function (plate) { plate.remove(); });
    emptyStack.hidden = plates.length > 0;

    plates.forEach(function (plate, index) {
      const plateElement = document.createElement('button');
      plateElement.type = 'button';
      plateElement.className = 'plate' + (index === plates.length - 1 ? ' top-plate' : '');
      plateElement.dataset.index = index;
      plateElement.textContent = plate;
      plateElement.setAttribute('aria-label', plate + (index === plates.length - 1 ? ', piring paling atas' : ', bukan piring paling atas'));
      plateElement.addEventListener('click', handlePlateClick);
      stage.appendChild(plateElement);
    });

    getElement('plate-count').textContent = plates.length;
    getElement('push-button').disabled = plates.length >= maxPlates;
    getElement('push-button').textContent = plates.length >= maxPlates ? 'Stack Penuh!' : '+ Tambah Piring';
    getElement('pop-button').disabled = plates.length === 0;
    stage.setAttribute('aria-label', plates.length ? 'Tumpukan berisi ' + plates.length + ' piring' : 'Tumpukan piring kosong');
  }

  function showStackMessage(message, isWarning) {
    const messageElement = getElement('stack-message');
    messageElement.textContent = message;
    messageElement.classList.toggle('is-warning', isWarning);
  }

  function pushPlate() {
    if (plates.length >= maxPlates) return;
    const plateName = 'Piring ' + nextPlateNumber;
    nextPlateNumber += 1;
    plates.push(plateName);
    animateCode('push', 360);
    updateStackView();
    showStackMessage(plateName + ' masuk ke paling atas.', false);
  }

  function popPlate() {
    if (plates.length === 0) {
      showStackMessage('Stack masih kosong, belum ada piring untuk diambil.', true);
      return;
    }
    const removedPlate = plates.pop();
    animateCode('pop', 360);
    updateStackView();
    showStackMessage(removedPlate + ' keluar dari paling atas.', false);
  }

  function handlePlateClick(event) {
    const index = Number(event.currentTarget.dataset.index);
    if (index === plates.length - 1) {
      popPlate();
      return;
    }

    event.currentTarget.classList.remove('is-shaking');
    void event.currentTarget.offsetWidth;
    event.currentTarget.classList.add('is-shaking');
    showStackMessage('Stack = LIFO, harus dari atas!', true);
  }

  function simulateOperations(operations) {
    const simulatedStack = [];
    const trace = [];
    operations.forEach(function (operation) {
      const match = operation.match(/(?:push\(|push )([^\)]+)\)?/);
      if (match) {
        simulatedStack.push(match[1]);
        trace.push('push ' + match[1] + ' → [' + simulatedStack.join(', ') + ']');
      } else {
        const removed = simulatedStack.pop();
        trace.push('pop() → ambil ' + removed + ', sisa [' + simulatedStack.join(', ') + ']');
      }
    });
    return { finalStack: simulatedStack.slice().reverse(), trace: trace };
  }

  function renderQuiz() {
    const quizList = getElement('quiz-list');
    quizQuestions.forEach(function (question, questionIndex) {
      const result = simulateOperations(question.operations);
      const card = document.createElement('article');
      card.className = 'quiz-card';
      card.id = 'question-' + questionIndex;
      card.innerHTML = '<p class="question-number">Soal ' + (questionIndex + 1) + ' dari 3</p>' +
        '<p class="question-text">Setelah operasi berikut, urutan piring dari atas ke bawah adalah...</p>' +
        '<div class="operation-list">' + question.operations.map(function (operation) { return '<code>' + operation + '</code>'; }).join('') + '</div>' +
        '<div class="answer-grid" role="radiogroup" aria-label="Pilihan jawaban soal ' + (questionIndex + 1) + '">' +
        question.choices.map(function (choice, choiceIndex) {
          return '<label class="answer-option"><input type="radio" name="question-' + questionIndex + '" value="' + choice + '"> <span>' + choice + '</span></label>';
        }).join('') + '</div>' +
        '<button class="verify-button" type="button" data-question="' + questionIndex + '">Verifikasi</button>' +
        '<p class="quiz-feedback" id="feedback-' + questionIndex + '" aria-live="polite"></p>' +
        '<ol class="trace-list" id="trace-' + questionIndex + '" aria-label="Bukti langkah operasi"></ol>';
      quizList.appendChild(card);
      card.dataset.finalStack = result.finalStack.join(', ');
      card.querySelector('.verify-button').addEventListener('click', verifyQuestion);
    });
  }

  function verifyQuestion(event) {
    const button = event.currentTarget;
    const questionIndex = Number(button.dataset.question);
    const question = quizQuestions[questionIndex];
    const card = getElement('question-' + questionIndex);
    const selected = card.querySelector('input:checked');
    const feedback = getElement('feedback-' + questionIndex);
    const traceList = getElement('trace-' + questionIndex);

    if (!selected) {
      feedback.textContent = 'Pilih satu jawaban terlebih dahulu.';
      feedback.className = 'quiz-feedback wrong';
      return;
    }

    button.disabled = true;
    card.querySelectorAll('input').forEach(function (input) { input.disabled = true; });
    const result = simulateOperations(question.operations);
    const isCorrect = selected.value === result.finalStack.join(', ');
    if (isCorrect) quizScore += 1;
    verifiedQuestions += 1;
    card.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
    feedback.textContent = isCorrect ? 'Benar! Urutan akhirnya ' + result.finalStack.join(', ') + '.' : 'Belum tepat. Jawaban benar: ' + result.finalStack.join(', ') + '.';
    feedback.className = 'quiz-feedback ' + (isCorrect ? 'correct' : 'wrong');
    getElement('quiz-score').textContent = quizScore + ' / 3 benar';

    result.trace.forEach(function (step, stepIndex) {
      const traceStep = document.createElement('li');
      traceStep.className = 'trace-step';
      traceStep.textContent = (stepIndex + 1) + '. ' + step;
      traceList.appendChild(traceStep);
      window.setTimeout(function () {
        traceStep.classList.add('visible');
        if (stepIndex === result.trace.length - 1) traceStep.classList.add('current');
      }, stepIndex * 300);
    });

    if (verifiedQuestions === quizQuestions.length) {
      window.setTimeout(function () {
        getElement('quiz-finish').textContent = 'Kuis selesai! Skor akhir: ' + quizScore + ' dari 3.';
        window.saveGameResult('game1', { completed: true, score: quizScore, maxScore: 3 });
      }, result.trace.length * 300 + 200);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavbar();
    getElement('push-button').addEventListener('click', pushPlate);
    getElement('pop-button').addEventListener('click', popPlate);
    updateStackView();
    renderQuiz();
  });
}());
