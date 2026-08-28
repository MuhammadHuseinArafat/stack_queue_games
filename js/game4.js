(function () {
  'use strict';

  const totalQuestions = 10;
  const inputValues = ['A', 'B', 'C', 'D', 'E'];
  let questionIndex = 0;
  let correctCount = 0;
  let currentQuestion;
  let verificationTimer;

  const storyTemplates = {
    stack: [
      'Raka menumpuk buku di meja. Ia selalu mengambil buku yang paling atas.',
      'Siti menyusun kotak hadiah bertingkat. Kotak terakhir yang ditaruh akan diambil lebih dulu.'
    ],
    queue: [
      'Petugas loket melayani penonton sesuai urutan kedatangan mereka.',
      'Anak-anak berdiri mengantre untuk membeli tiket. Yang datang dulu mendapat giliran dulu.'
    ]
  };

  function getElement(id) {
    return document.getElementById(id);
  }

  function shuffle(items) {
    return items.slice().sort(function () { return Math.random() - 0.5; });
  }

  function createQuestion() {
    const structure = Math.random() < 0.5 ? 'stack' : 'queue';
    const values = shuffle(inputValues);
    const operations = [];
    const available = [];
    const operationCount = 5 + Math.floor(Math.random() * 4);
    const addOperation = structure === 'stack' ? 'push' : 'enqueue';
    const removeOperation = structure === 'stack' ? 'pop' : 'dequeue';
    let valueIndex = 0;

    while (operations.length < operationCount) {
      const canAdd = valueIndex < values.length;
      const canRemove = available.length > 0;
      const shouldRemove = canRemove && (!canAdd || Math.random() > 0.52);
      if (shouldRemove) {
        available.shift();
        operations.push(removeOperation + '()');
      } else {
        const value = values[valueIndex];
        valueIndex += 1;
        available.push(value);
        operations.push(addOperation + '(' + value + ')');
      }
    }

    return { structure: structure, operations: operations, story: storyTemplates[structure][Math.floor(Math.random() * storyTemplates[structure].length)] };
  }

  function simulate(question) {
    const container = [];
    const output = [];
    const steps = [];
    question.operations.forEach(function (operation) {
      const isAdd = operation.indexOf('push') === 0 || operation.indexOf('enqueue') === 0;
      const valueMatch = operation.match(/\(([A-E])\)/);
      if (isAdd) {
        const value = valueMatch[1];
        container.push(value);
        steps.push({ operation: operation, action: 'masuk ' + value, isOutput: false });
      } else {
        const value = question.structure === 'stack' ? container.pop() : container.shift();
        output.push(value);
        steps.push({ operation: operation, action: 'keluar ' + value, isOutput: true, outputValue: value });
      }
    });
    return { output: output, steps: steps };
  }

  function updateProgress() {
    getElement('question-number').textContent = (questionIndex + 1) + ' / ' + totalQuestions;
    getElement('progress-fill').style.width = ((questionIndex + 1) / totalQuestions * 100) + '%';
    getElement('progress-track').setAttribute('aria-valuenow', questionIndex + 1);
  }

  function renderQuestion() {
    window.clearTimeout(verificationTimer);
    currentQuestion = createQuestion();
    const simulation = simulate(currentQuestion);
    currentQuestion.simulation = simulation;
    getElement('story-title').textContent = 'Apa yang terjadi di sini?';
    getElement('story-text').textContent = currentQuestion.story;
    getElement('operation-list').innerHTML = currentQuestion.operations.map(function (operation) { return '<li>' + operation + '</li>'; }).join('');
    getElement('prediction-form').reset();
    getElement('prediction-form').hidden = false;
    getElement('submit-button').disabled = false;
    getElement('verification').hidden = true;
    getElement('verification-list').innerHTML = '';
    getElement('quiz-feedback').textContent = '';
    getElement('quiz-feedback').className = 'quiz-feedback';
    getElement('next-button').hidden = true;
    updateProgress();
    getElement('output-prediction').focus();
  }

  function normalizeOutput(value) {
    return value.toUpperCase().split(',').map(function (item) { return item.trim(); }).filter(Boolean);
  }

  function renderVerification(predictedOutput) {
    const list = getElement('verification-list');
    const outputPosition = { value: 0 };
    currentQuestion.simulation.steps.forEach(function (step, index) {
      const listItem = document.createElement('li');
      listItem.className = 'verification-step';
      let matches = true;
      let label = step.operation + ' → ' + step.action;
      if (step.isOutput) {
        matches = predictedOutput[outputPosition.value] === step.outputValue;
        label += matches ? ' · prediksi cocok' : ' · prediksi meleset';
        outputPosition.value += 1;
      }
      listItem.classList.add(matches ? 'match' : 'mismatch');
      listItem.innerHTML = '<span class="step-icon" aria-hidden="true">' + (matches ? '✓' : '×') + '</span><span>' + label + '</span>';
      list.appendChild(listItem);
      verificationTimer = window.setTimeout(function () { listItem.classList.add('visible'); }, index * 360);
    });

    verificationTimer = window.setTimeout(function () {
      finishVerification(predictedOutput);
    }, currentQuestion.simulation.steps.length * 360 + 250);
  }

  function finishVerification(predictedOutput) {
    const actualOutput = currentQuestion.simulation.output;
    const selectedStructure = document.querySelector('input[name="structure"]:checked');
    const structureCorrect = selectedStructure && selectedStructure.value === currentQuestion.structure;
    const outputCorrect = predictedOutput.length === actualOutput.length && predictedOutput.every(function (value, index) { return value === actualOutput[index]; });
    const isCorrect = structureCorrect && outputCorrect;
    if (isCorrect) correctCount += 1;
    getElement('quiz-feedback').textContent = isCorrect ? 'Tepat! Struktur dan urutan outputmu benar.' : 'Belum tepat. Output sebenarnya: ' + actualOutput.join(' → ') + '.';
    getElement('quiz-feedback').className = 'quiz-feedback ' + (isCorrect ? 'correct' : 'wrong');
    getElement('verification-status').textContent = isCorrect ? 'Prediksi tepat' : 'Mari pelajari lagi';
    getElement('next-button').hidden = false;
    getElement('next-button').textContent = questionIndex === totalQuestions - 1 ? 'Lihat Hasil →' : 'Soal Berikutnya →';
  }

  function submitPrediction(event) {
    event.preventDefault();
    const selectedStructure = document.querySelector('input[name="structure"]:checked');
    if (!selectedStructure) {
      getElement('quiz-feedback').textContent = 'Pilih Stack atau Queue terlebih dahulu.';
      getElement('quiz-feedback').className = 'quiz-feedback wrong';
      return;
    }
    const predictedOutput = normalizeOutput(getElement('output-prediction').value);
    if (!predictedOutput.length) return;
    getElement('prediction-form').hidden = true;
    getElement('verification').hidden = false;
    getElement('verification-status').textContent = 'Memeriksa langkah...';
    renderVerification(predictedOutput);
  }

  function showFinalResult() {
    getElement('quiz-card').hidden = true;
    getElement('final-result').hidden = false;
    getElement('final-score').textContent = 'Skor akhir: ' + correctCount + ' dari ' + totalQuestions;
    window.saveGameResult('game4', { completed: true, score: correctCount, maxScore: 10 });
    getElement('restart-button').focus();
  }

  function nextQuestion() {
    if (questionIndex === totalQuestions - 1) {
      showFinalResult();
      return;
    }
    questionIndex += 1;
    renderQuestion();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavbar();
    getElement('prediction-form').addEventListener('submit', submitPrediction);
    getElement('next-button').addEventListener('click', nextQuestion);
    getElement('restart-button').addEventListener('click', function () {
      questionIndex = 0;
      correctCount = 0;
      getElement('quiz-card').hidden = false;
      getElement('final-result').hidden = true;
      renderQuestion();
    });
    renderQuestion();
  });
}());
