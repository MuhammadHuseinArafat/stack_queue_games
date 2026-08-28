(function () {
  'use strict';

  const gameDuration = 60;
  const arrivalDelayMin = 3000;
  const arrivalDelayMax = 5000;
  const queue = [];
  let secondsRemaining = gameDuration;
  let servedCount = 0;
  let totalArrivals = 0;
  let nextPersonNumber = 1;
  let gameActive = true;
  let timerId;
  let arrivalId;

  const peopleEmojis = ['🎬', '🍿', '🎟️', '🧢', '🧑‍🎓', '👓'];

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

  function showMessage(message, isWarning) {
    const messageElement = getElement('queue-message');
    messageElement.textContent = message;
    messageElement.classList.toggle('is-warning', isWarning);
  }

  function updateQueueView() {
    const track = getElement('queue-track');
    const emptyQueue = getElement('empty-queue');
    track.querySelectorAll('.person').forEach(function (person) { person.remove(); });
    emptyQueue.hidden = queue.length > 0;

    queue.forEach(function (person, index) {
      const personElement = document.createElement('button');
      personElement.type = 'button';
      personElement.className = 'person';
      personElement.dataset.index = index;
      personElement.innerHTML = '<span class="person-emoji" aria-hidden="true">' + person.emoji + '</span><span>' + person.name + '</span>';
      personElement.setAttribute('aria-label', person.name + (index === 0 ? ', paling depan' : ', urutan ' + (index + 1)));
      personElement.addEventListener('click', handlePersonClick);
      track.appendChild(personElement);
    });

    getElement('queue-count').textContent = queue.length;
    getElement('serve-button').disabled = queue.length === 0 || !gameActive;
    getElement('arrive-button').disabled = !gameActive;
    getElement('queue-scene').setAttribute('aria-label', queue.length ? 'Antrean berisi ' + queue.length + ' orang' : 'Antrean kosong');
  }

  function addPerson(source) {
    if (!gameActive) return;
    const person = {
      name: 'Orang ' + nextPersonNumber,
      emoji: peopleEmojis[(nextPersonNumber - 1) % peopleEmojis.length]
    };
    nextPersonNumber += 1;
    totalArrivals += 1;
    queue.push(person);
    animateCode('enqueue', 360);
    updateQueueView();
    showMessage(person.name + (source === 'auto' ? ' datang otomatis' : ' masuk') + ' di belakang antrean.', false);
  }

  function servePerson() {
    if (!gameActive || queue.length === 0) {
      if (gameActive) showMessage('Belum ada orang yang bisa dilayani.', true);
      return;
    }
    const servedPerson = queue.shift();
    servedCount += 1;
    animateCode('dequeue', 500);
    updateQueueView();
    showMessage(servedPerson.name + ' dilayani dari depan antrean.', false);

    const animation = document.createElement('div');
    animation.className = 'served-person';
    animation.textContent = servedPerson.emoji;
    animation.setAttribute('aria-hidden', 'true');
    getElement('queue-scene').appendChild(animation);
    window.setTimeout(function () { animation.remove(); }, 520);
  }

  function handlePersonClick(event) {
    if (!gameActive) return;
    const index = Number(event.currentTarget.dataset.index);
    if (index === 0) {
      servePerson();
      return;
    }

    event.currentTarget.classList.remove('is-shaking');
    void event.currentTarget.offsetWidth;
    event.currentTarget.classList.add('is-shaking');
    showMessage('Queue = FIFO, harus dari depan!', true);
  }

  function scheduleArrival() {
    const delay = arrivalDelayMin + Math.floor(Math.random() * (arrivalDelayMax - arrivalDelayMin + 1));
    arrivalId = window.setTimeout(function () {
      addPerson('auto');
      scheduleArrival();
    }, delay);
  }

  function finishGame() {
    if (!gameActive) return;
    gameActive = false;
    window.clearInterval(timerId);
    window.clearTimeout(arrivalId);
    getElement('timer').textContent = '0';
    getElement('timer').parentElement.classList.remove('is-urgent');
    getElement('result-screen').hidden = false;
    getElement('result-copy').textContent = 'Kamu berhasil melayani ' + servedCount + ' dari ' + totalArrivals + ' orang yang datang.';
    window.saveGameResult('game2', { completed: true, score: servedCount, maxScore: totalArrivals });
    updateQueueView();
    getElement('result-screen').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function startGame() {
    queue.length = 0;
    secondsRemaining = gameDuration;
    servedCount = 0;
    totalArrivals = 0;
    nextPersonNumber = 1;
    gameActive = true;
    getElement('result-screen').hidden = true;
    getElement('timer').textContent = secondsRemaining;
    getElement('timer').parentElement.classList.remove('is-urgent');
    updateQueueView();
    showMessage('Orang baru datang di belakang antrean.', false);
    window.clearInterval(timerId);
    window.clearTimeout(arrivalId);
    timerId = window.setInterval(function () {
      secondsRemaining -= 1;
      getElement('timer').textContent = secondsRemaining;
      if (secondsRemaining <= 10) getElement('timer').parentElement.classList.add('is-urgent');
      if (secondsRemaining <= 0) finishGame();
    }, 1000);
    scheduleArrival();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavbar();
    getElement('arrive-button').addEventListener('click', function () { addPerson('manual'); });
    getElement('serve-button').addEventListener('click', servePerson);
    getElement('restart-button').addEventListener('click', startGame);
    startGame();
  });
}());
