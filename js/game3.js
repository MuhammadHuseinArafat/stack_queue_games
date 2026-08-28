(function () {
  'use strict';

  const baseItems = ['A', 'B', 'C', 'D', 'E'];
  const totalSteps = 10;
  const speedDefaults = 700;
  let inputItems = baseItems.slice();
  let currentStep = 0;
  let isPlaying = false;
  let playTimer;
  let reflectionSaved = false;

  function getElement(id) {
    return document.getElementById(id);
  }

  function shuffleItems(items) {
    return items.slice().sort(function () { return Math.random() - 0.5; });
  }

  function getSpeed() {
    const selectedSpeed = document.querySelector('input[name="speed"]:checked');
    return selectedSpeed ? Number(selectedSpeed.value) : speedDefaults;
  }

  function setPlaying(playing) {
    isPlaying = playing;
    getElement('play-button').textContent = playing ? '❚❚ Pause' : '▶ Play';
  }

  function renderItems(stageId, items, outputIndex) {
    const stage = getElement(stageId);
    stage.innerHTML = '';
    if (!items.length) {
      stage.innerHTML = '<div class="lane-empty">Menunggu balapan dimulai</div>';
      return;
    }
    items.forEach(function (item, index) {
      const itemElement = document.createElement('div');
      itemElement.className = 'data-item' + (index === outputIndex ? ' output-item' : '');
      itemElement.textContent = item;
      itemElement.setAttribute('aria-label', 'Item ' + item);
      stage.appendChild(itemElement);
      window.requestAnimationFrame(function () { itemElement.classList.add('visible'); });
    });
  }

  function resetLanes() {
    renderItems('stack-stage', [], -1);
    renderItems('queue-stage', [], -1);
    getElement('stack-output').textContent = '-';
    getElement('queue-output').textContent = '-';
  }

  function updateStatus(label) {
    getElement('step-label').textContent = label;
    getElement('step-counter').textContent = currentStep + ' / ' + totalSteps;
  }

  function updateControls() {
    const started = currentStep > 0;
    const finished = currentStep >= totalSteps;
    getElement('play-button').disabled = !started || finished;
    getElement('step-button').disabled = !started || finished;
  }

  function performStep() {
    if (currentStep >= totalSteps) return;
    currentStep += 1;
    const inputCount = baseItems.length;

    if (currentStep <= inputCount) {
      const insertedItems = inputItems.slice(0, currentStep);
      renderItems('stack-stage', insertedItems.slice(), -1);
      renderItems('queue-stage', insertedItems.slice(), -1);
      updateStatus('Memasukkan ' + inputItems[currentStep - 1]);
    } else {
      const outputCount = currentStep - inputCount;
      const stackOutput = inputItems.slice().reverse().slice(0, outputCount);
      const queueOutput = inputItems.slice(0, outputCount);
      renderItems('stack-stage', inputItems.slice(0, inputItems.length - outputCount), -1);
      renderItems('queue-stage', inputItems.slice(outputCount), -1);
      getElement('stack-output').textContent = stackOutput.join(' → ');
      getElement('queue-output').textContent = queueOutput.join(' → ');
      updateStatus('Mengeluarkan item ke-' + outputCount);
    }

    if (currentStep >= totalSteps) finishRace();
    updateControls();
  }

  function finishRace() {
    setPlaying(false);
    window.clearTimeout(playTimer);
    getElement('step-label').textContent = 'Balapan selesai';
    getElement('reflection').hidden = false;
    getElement('reflection').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function playNextStep() {
    if (!isPlaying || currentStep >= totalSteps) return;
    performStep();
    if (isPlaying && currentStep < totalSteps) playTimer = window.setTimeout(playNextStep, getSpeed());
  }

  function togglePlay() {
    if (currentStep >= totalSteps || currentStep === 0) return;
    setPlaying(!isPlaying);
    if (isPlaying) playNextStep();
    else window.clearTimeout(playTimer);
  }

  function startRace() {
    window.clearTimeout(playTimer);
    inputItems = shuffleItems(baseItems);
    currentStep = 0;
    reflectionSaved = false;
    setPlaying(false);
    getElement('input-items').textContent = inputItems.join(' → ');
    getElement('reflection').hidden = true;
    getElement('reflection-answer').value = '';
    getElement('reflection-feedback').textContent = '';
    resetLanes();
    updateStatus('Balapan berjalan');
    getElement('play-button').disabled = false;
    getElement('step-button').disabled = false;
    setPlaying(true);
    playNextStep();
  }

  function saveReflection() {
    const answer = getElement('reflection-answer').value.trim();
    const feedback = getElement('reflection-feedback');
    if (!answer) {
      feedback.textContent = 'Tulis jawaban singkat sebelum menekan Selesai.';
      getElement('reflection-answer').focus();
      return;
    }
    if (!reflectionSaved) {
      window.saveGameResult('game3', { completed: true, score: 1, maxScore: 1 });
      reflectionSaved = true;
    }
    feedback.textContent = 'Refleksimu tersimpan. Diskusikan jawabannya bersama kelas!';
    getElement('finish-button').disabled = true;
    getElement('reflection-answer').disabled = true;
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavbar();
    resetLanes();
    updateStatus('Siap balapan');
    getElement('start-button').addEventListener('click', startRace);
    getElement('play-button').addEventListener('click', togglePlay);
    getElement('step-button').addEventListener('click', function () {
      setPlaying(false);
      performStep();
    });
    getElement('finish-button').addEventListener('click', saveReflection);
  });
}());
