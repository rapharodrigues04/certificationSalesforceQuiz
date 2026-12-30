/* ============================================================
   Simulados — lógica e interface do quiz (compartilhada)
   ------------------------------------------------------------
   Cada certificação tem um index.html mínimo com window.QUIZ_CONFIG;
   toda a marcação das telas é montada aqui.
   ============================================================ */
(function () {
  'use strict';

  const CFG = window.QUIZ_CONFIG || {};
  const F = window.QuizFormat;

  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  const SIMULADO_SIZE = CFG.simuladoSize || 60;
  const GOAL_PCT = Math.round((CFG.passThreshold || 0.65) * 100);
  const FORMAT = { code: !!CFG.codeFormatting };
  const RING_LENGTH = 314;

  let quizData = [];
  let sessionQuestions = [];
  let questionStates = [];
  let currentQuestion = 0;
  let currentSimulado = 0;
  let feedbackShown = false;

  /* ──────────────────────────────────────────
     Ícones
     ────────────────────────────────────────── */
  const icon = (paths, cls) =>
    `<svg class="${cls || 'icon'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  const ICONS = {
    admin:      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    agentforce: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 15v4M17 17h4M5 3v3M3.5 4.5h3"/>',
    datacloud:  '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>',
    ba:         '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>',
    revenue:    '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    experience: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/>',
    sales:      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    developer:  '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    brand:      '<path d="M12 3 3 7.5l9 4.5 9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
    back:       '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    arrow:      '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    close:      '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    sun:        '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon:       '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    retry:      '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    eraser:     '<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    list:       '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  };

  const themeToggle =
    `<button class="icon-btn" type="button" data-theme-toggle aria-label="Alternar tema claro/escuro" title="Alternar tema">
       ${icon(ICONS.sun, 'icon icon-sun')}${icon(ICONS.moon, 'icon icon-moon')}
     </button>`;

  const topbar = () =>
    `<header class="topbar">
       <a class="brand" href="${CFG.home || '../'}">
         <span class="brand__mark">${icon(ICONS.brand)}</span>
         <span class="brand__name">Simulados <span>Salesforce</span></span>
       </a>
       ${themeToggle}
     </header>`;

  /* ──────────────────────────────────────────
     Marcação das telas
     ────────────────────────────────────────── */
  const back = CFG.back || { href: '../', label: 'Todas as certificações' };
  const certIcon = ICONS[CFG.cert] || ICONS.brand;

  const extraSimulados = (CFG.extraSimulados || []).map(group => `
    <section class="start-section">
      <h2 class="section-title">${F.esc(group.label)}</h2>
      <div class="simulado-grid">
        ${group.items.map(item => `
          <a class="simulado-card" href="${item.href}">
            <span class="simulado-card__badge">${icon(ICONS.list)}</span>
            <span class="simulado-card__body">
              <span class="simulado-card__title">${F.esc(item.title)}</span>
              <span class="simulado-card__meta">${F.esc(item.meta)}</span>
            </span>
            ${icon(ICONS.arrow, 'icon simulado-card__arrow')}
          </a>`).join('')}
      </div>
    </section>`).join('');

  document.getElementById('app').innerHTML = `
    <!-- Tela inicial -->
    <div id="startScreen" class="screen active">
      ${topbar()}
      <main class="start">
        <a href="${back.href}" class="back-link">${icon(ICONS.back)}${F.esc(back.label)}</a>

        <div class="start-hero">
          <span class="cert-icon cert-icon--lg">${icon(certIcon)}</span>
          <div class="start-hero__text">
            <p class="eyebrow">${F.esc(CFG.level || '')}</p>
            <h1 class="start-title">${F.esc(CFG.title || 'Simulado')}</h1>
            <p class="start-description">${CFG.description || ''}</p>
          </div>
        </div>

        <dl class="stat-tiles">
          <div class="stat-tile"><dt>Questões no banco</dt><dd id="totalQuestionsCount">—</dd></div>
          <div class="stat-tile"><dt>Nota de aprovação</dt><dd>${GOAL_PCT}%</dd></div>
          <div class="stat-tile"><dt>Simulados</dt><dd id="simuladoCount">—</dd></div>
        </dl>

        <section class="start-section">
          <h2 class="section-title" id="startHint">Carregando questões…</h2>
          <div id="simuladoContainer" class="simulado-grid"></div>
        </section>
        ${extraSimulados}
      </main>
    </div>

    <!-- Tela do quiz -->
    <div id="quizScreen" class="screen">
      <header class="quizbar">
        <div class="quizbar__inner">
          <button id="exitBtn" class="icon-btn" type="button" title="Sair do simulado" aria-label="Sair do simulado">${icon(ICONS.close)}</button>
          <div class="quizbar__title">
            <span class="quizbar__cert">${F.esc(CFG.title || '')}</span>
            <span class="quizbar__sim" id="quizSimLabel"></span>
          </div>
          <div class="quizbar__meta">
            <span class="quizbar__counter" id="questionCounter"></span>
            <span class="score-chip" id="headerScore" title="Aproveitamento">
              <span class="score-chip__value" id="headerScoreValue">—</span>
            </span>
            ${themeToggle}
          </div>
        </div>
        <div class="progress" role="progressbar" aria-label="Progresso do simulado" aria-valuemin="0" aria-valuemax="100">
          <div id="progressBar" class="progress__fill"></div>
        </div>
      </header>

      <div class="quiz-layout">
        <main class="quiz-main">
          <article id="questionCard" class="question-card">
            <header class="question-head">
              <span class="question-num" id="questionTag"></span>
              <span class="pill pill--primary hidden" id="multipleHint"></span>
              <span class="pill hidden" id="answerStatus"></span>
            </header>
            <div id="questionText" class="question-text"></div>
            <div id="answersContainer" class="answers"></div>
            <footer class="question-actions">
              <button id="clearBtn" class="btn btn--ghost" type="button">${icon(ICONS.eraser)}Limpar</button>
              <span class="kbd-hint"><kbd>A</kbd>–<kbd>F</kbd> seleciona · <kbd>Enter</kbd> confirma</span>
              <button id="nextBtn" class="btn btn--primary" type="button" disabled>
                <span class="btn-text">Confirmar</span>${icon(ICONS.arrow)}
              </button>
            </footer>
          </article>
        </main>

        <aside class="quiz-side">
          <section class="panel score-panel" aria-label="Desempenho">
            <header class="panel__head">
              <h2 class="panel__title">Desempenho</h2>
              <span class="panel__aside"><span id="panelAnswered">0</span>/<span id="panelTotal">0</span> respondidas</span>
            </header>

            <div class="score-headline">
              <span class="score-headline__value" id="panelPercent">—</span>
              <span class="score-headline__caption">de aproveitamento<br><span id="panelStatus">Aguardando a primeira resposta</span></span>
            </div>

            <div class="score-meter-wrap">
              <div class="score-meter">
                <span class="score-meter__seg score-meter__seg--correct" id="meterCorrect"></span>
                <span class="score-meter__seg score-meter__seg--wrong" id="meterWrong"></span>
              </div>
              <span class="score-goal-mark" id="meterGoal"><span>meta <b id="panelGoal"></b></span></span>
            </div>

            <ul class="score-stats">
              <li class="score-stat score-stat--correct">
                <span class="score-stat__value" id="panelCorrectCount">0</span>
                <span class="score-stat__label">Acertos</span>
              </li>
              <li class="score-stat score-stat--wrong">
                <span class="score-stat__value" id="panelWrongCount">0</span>
                <span class="score-stat__label">Erros</span>
              </li>
              <li class="score-stat">
                <span class="score-stat__value" id="panelPendingCount">0</span>
                <span class="score-stat__label">Restantes</span>
              </li>
            </ul>
          </section>

          <section class="panel index-panel" aria-label="Índice de perguntas">
            <header class="panel__head">
              <h2 class="panel__title">Perguntas</h2>
              <span class="panel__aside" id="indexProgressText"></span>
            </header>
            <div id="indexGrid" class="index-grid"></div>
            <ul class="index-legend">
              <li><span class="legend-dot legend-dot--current"></span>Atual</li>
              <li><span class="legend-dot legend-dot--correct"></span>Correta</li>
              <li><span class="legend-dot legend-dot--wrong"></span>Incorreta</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>

    <!-- Tela de resultado -->
    <div id="resultScreen" class="screen">
      ${topbar()}
      <main class="result">
        <div class="result-card" id="resultCard">
          <span id="resultBadge" class="pill"></span>

          <div class="result-ring">
            <svg viewBox="0 0 120 120" class="ring-svg" aria-hidden="true">
              <circle cx="60" cy="60" r="50" class="ring-bg"/>
              <circle cx="60" cy="60" r="50" class="ring-fill" id="ringFill"/>
            </svg>
            <div class="ring-label">
              <span id="resultPercent" class="ring-percent">0%</span>
              <span class="ring-sub">de acertos</span>
            </div>
          </div>

          <h2 id="resultTitle" class="result-title"></h2>
          <p id="resultSubtitle" class="result-subtitle"></p>

          <dl class="stat-tiles stat-tiles--result">
            <div class="stat-tile stat-tile--correct"><dt>Corretas</dt><dd id="correctCount">0</dd></div>
            <div class="stat-tile stat-tile--wrong"><dt>Incorretas</dt><dd id="incorrectCount">0</dd></div>
            <div class="stat-tile"><dt>Total</dt><dd id="totalCount">0</dd></div>
          </dl>

          <div class="result-actions">
            <button id="restartBtn" class="btn btn--primary" type="button">${icon(ICONS.retry)}Tentar novamente</button>
            <button id="reviewBtn" class="btn btn--secondary" type="button">Revisar respostas</button>
            <button id="backHomeBtn" class="btn btn--ghost" type="button">Voltar ao início</button>
          </div>
        </div>
      </main>
    </div>

    <!-- Confirmação de saída -->
    <div id="exitModal" class="overlay hidden" role="dialog" aria-modal="true" aria-labelledby="exitTitle">
      <div class="confirm-card">
        <h3 id="exitTitle">Sair do simulado?</h3>
        <p>Seu progresso atual será perdido.</p>
        <div class="confirm-actions">
          <button id="cancelExit" class="btn btn--secondary" type="button">Continuar</button>
          <button id="confirmExit" class="btn btn--danger" type="button">Sair</button>
        </div>
      </div>
    </div>`;

  /* ──────────────────────────────────────────
     Referências
     ────────────────────────────────────────── */
  const $ = id => document.getElementById(id);

  const screens = { start: $('startScreen'), quiz: $('quizScreen'), result: $('resultScreen') };

  const el = {
    totalCount:       $('totalQuestionsCount'),
    simuladoCount:    $('simuladoCount'),
    startHint:        $('startHint'),
    simuladoGrid:     $('simuladoContainer'),
    simLabel:         $('quizSimLabel'),
    questionCounter:  $('questionCounter'),
    progressBar:      $('progressBar'),
    questionCard:     $('questionCard'),
    questionTag:      $('questionTag'),
    questionText:     $('questionText'),
    multipleHint:     $('multipleHint'),
    answerStatus:     $('answerStatus'),
    answers:          $('answersContainer'),
    nextBtn:          $('nextBtn'),
    nextBtnText:      $('nextBtn').querySelector('.btn-text'),
    clearBtn:         $('clearBtn'),
    exitBtn:          $('exitBtn'),
    exitModal:        $('exitModal'),
    confirmExit:      $('confirmExit'),
    cancelExit:       $('cancelExit'),
    indexGrid:        $('indexGrid'),
    indexProgress:    $('indexProgressText'),
    resultCard:       $('resultCard'),
    resultBadge:      $('resultBadge'),
    resultTitle:      $('resultTitle'),
    resultSubtitle:   $('resultSubtitle'),
    resultPercent:    $('resultPercent'),
    ringFill:         $('ringFill'),
    correctCount:     $('correctCount'),
    incorrectCount:   $('incorrectCount'),
    totalCountResult: $('totalCount'),
    restartBtn:       $('restartBtn'),
    reviewBtn:        $('reviewBtn'),
    backHomeBtn:      $('backHomeBtn'),
  };

  const panel = {
    percent:      $('panelPercent'),
    answered:     $('panelAnswered'),
    total:        $('panelTotal'),
    correctCount: $('panelCorrectCount'),
    wrongCount:   $('panelWrongCount'),
    pendingCount: $('panelPendingCount'),
    meterCorrect: $('meterCorrect'),
    meterWrong:   $('meterWrong'),
    meterGoal:    $('meterGoal'),
    goal:         $('panelGoal'),
    status:       $('panelStatus'),
    headerScore:  $('headerScore'),
    headerValue:  $('headerScoreValue'),
  };

  /* ──────────────────────────────────────────
     Utilidades
     ────────────────────────────────────────── */
  function showScreen(name) {
    Object.entries(screens).forEach(([key, s]) => s.classList.toggle('active', key === name));
    window.scrollTo(0, 0);
  }

  const correctIndices = q => (Array.isArray(q.correct) ? q.correct : [q.correct]);
  const answerEls = () => [...el.answers.querySelectorAll('.answer')];
  const selectedEls = () => [...el.answers.querySelectorAll('.answer.selected')];
  /** Quantas alternativas a pergunta exige: só dá para confirmar com exatamente esse número. */
  const requiredCount = q => (q.multiple ? correctIndices(q).length : 1);

  function getNumSimulados(total) {
    return Math.max(1, Math.round(total / SIMULADO_SIZE));
  }

  function simuladoRange(index, total) {
    const start = index * SIMULADO_SIZE;
    const end = index === getNumSimulados(total) - 1 ? total : (index + 1) * SIMULADO_SIZE;
    return [start, end];
  }

  /** Contagem corrente da sessão. */
  function tally() {
    const total = sessionQuestions.length;
    const answered = questionStates.filter(s => s.answered).length;
    const correct = questionStates.filter(s => s.isCorrect).length;
    return { total, answered, correct, wrong: answered - correct, pending: total - answered };
  }

  /* ──────────────────────────────────────────
     Painel de desempenho
     ────────────────────────────────────────── */
  function updateScoreboard() {
    const { total, answered, correct, wrong, pending } = tally();
    const correctPct = answered ? Math.round((correct / answered) * 100) : null;
    const reached = answered > 0 && correctPct >= GOAL_PCT;
    const tone = answered ? (reached ? ' is-pass' : ' is-fail') : '';

    panel.total.textContent = total;
    panel.answered.textContent = answered;
    panel.correctCount.textContent = correct;
    panel.wrongCount.textContent = wrong;
    panel.pendingCount.textContent = pending;
    panel.goal.textContent = `${GOAL_PCT}%`;

    panel.percent.textContent = answered ? `${correctPct}%` : '—';

    // A barra é proporcional ao total da rodada; o traço marca a meta de aprovação.
    panel.meterCorrect.style.width = total ? `${(correct / total) * 100}%` : '0%';
    panel.meterWrong.style.width = total ? `${(wrong / total) * 100}%` : '0%';
    panel.meterGoal.style.left = `${GOAL_PCT}%`;

    panel.percent.className = `score-headline__value${tone || ' is-empty'}`;
    panel.status.className = `score-status${tone}`;
    panel.status.textContent = answered
      ? (reached ? 'Acima da meta' : 'Abaixo da meta')
      : 'Aguardando a primeira resposta';

    panel.headerValue.textContent = answered ? `${correctPct}%` : '—';
    panel.headerScore.className = `score-chip${tone}`;

    const progress = total ? (answered / total) * 100 : 0;
    el.progressBar.style.width = `${progress}%`;
    el.progressBar.parentElement.setAttribute('aria-valuenow', Math.round(progress));
    el.indexProgress.textContent = `${answered}/${total} respondidas`;
  }

  /* ──────────────────────────────────────────
     Índice de perguntas
     ────────────────────────────────────────── */
  function renderIndex() {
    el.indexGrid.innerHTML = '';
    sessionQuestions.forEach((_, idx) => {
      const state = questionStates[idx];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'index-btn';
      btn.textContent = idx + 1;
      let label = `Pergunta ${idx + 1}`;
      if (state.answered) {
        btn.classList.add(state.isCorrect ? 'index-btn--correct' : 'index-btn--wrong');
        label += state.isCorrect ? ' — correta' : ' — incorreta';
      }
      if (idx === currentQuestion) {
        btn.classList.add('index-btn--current');
        btn.setAttribute('aria-current', 'true');
      }
      btn.setAttribute('aria-label', label);
      btn.addEventListener('click', () => navigateTo(idx));
      el.indexGrid.appendChild(btn);
    });
  }

  function navigateTo(idx) {
    currentQuestion = idx;
    renderQuestion();
    if (window.scrollY > el.questionCard.offsetTop) window.scrollTo(0, 0);
  }

  /* ──────────────────────────────────────────
     Carregamento
     ────────────────────────────────────────── */
  function loadQuizData(file) {
    fetch(file)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => {
        quizData = data;
        const num = getNumSimulados(data.length);
        el.totalCount.textContent = data.length;
        el.simuladoCount.textContent = num;
        el.startHint.textContent = num === 1 ? 'Simulado' : 'Escolha um simulado';
        buildSimuladoGrid(data.length);
        if (num === 1) startSession(0);
      })
      .catch(() => {
        el.startHint.textContent = 'Não foi possível carregar as questões';
        el.startHint.classList.add('is-error');
      });
  }

  function buildSimuladoGrid(total) {
    const num = getNumSimulados(total);
    el.simuladoGrid.innerHTML = '';
    for (let i = 0; i < num; i++) {
      const [start, end] = simuladoRange(i, total);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'simulado-card';
      btn.innerHTML = `
        <span class="simulado-card__badge">${String(i + 1).padStart(2, '0')}</span>
        <span class="simulado-card__body">
          <span class="simulado-card__title">${num === 1 ? 'Iniciar simulado' : `Simulado ${i + 1}`}</span>
          <span class="simulado-card__meta">${end - start} perguntas · ${start + 1}–${end}</span>
        </span>
        ${icon(ICONS.arrow, 'icon simulado-card__arrow')}`;
      btn.addEventListener('click', () => startSession(i));
      el.simuladoGrid.appendChild(btn);
    }
  }

  /* ──────────────────────────────────────────
     Sessão
     ────────────────────────────────────────── */
  const lastOrders = new WeakMap();

  function shuffleOptions(q) {
    const previous = lastOrders.get(q) || [...q.options.keys()];
    const order = [...previous];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    // Evita repetir a ordem anterior mesmo quando o sorteio mantém todas as posições.
    if (order.length > 1 && order.every((value, i) => value === previous[i])) {
      order.push(order.shift());
    }
    lastOrders.set(q, order);
    return { ...q, order };
  }

  function startSession(simuladoIndex) {
    currentSimulado = simuladoIndex;
    const [start, end] = simuladoRange(simuladoIndex, quizData.length);
    sessionQuestions = quizData.slice(start, end).map(shuffleOptions);
    questionStates = sessionQuestions.map(() => ({ answered: false, selectedIndices: [], isCorrect: false }));
    currentQuestion = 0;
    feedbackShown = false;

    el.ringFill.style.strokeDashoffset = RING_LENGTH;
    el.simLabel.textContent = CFG.sessionLabel || `Simulado ${simuladoIndex + 1}`;

    showScreen('quiz');
    updateScoreboard();
    renderQuestion();
  }

  function renderQuestion() {
    const q = sessionQuestions[currentQuestion];
    const total = sessionQuestions.length;
    const state = questionStates[currentQuestion];

    feedbackShown = false;
    el.questionTag.textContent = `Pergunta ${currentQuestion + 1}`;
    el.questionCounter.innerHTML = `<b>${currentQuestion + 1}</b> de ${total}`;
    el.questionText.innerHTML = F.question(q.question, FORMAT);

    el.multipleHint.classList.toggle('hidden', !q.multiple);
    el.answers.innerHTML = '';
    q.order.forEach((originalIndex, idx) => {
      const option = q.options[originalIndex];
      const formatted = F.option(option.replace(/^[A-F]\.\s*/, ''), FORMAT);
      const div = document.createElement('div');
      div.className = 'answer';
      div.dataset.index = originalIndex;
      div.tabIndex = 0;
      div.setAttribute('role', q.multiple ? 'checkbox' : 'radio');
      div.setAttribute('aria-checked', 'false');
      div.innerHTML = `
        <span class="answer-letter">${LETTERS[idx]}</span>
        <span class="answer-text${formatted.isCode ? ' answer-text--code' : ''}">${formatted.html}</span>
        <span class="answer-flag"></span>`;
      div.addEventListener('click', () => selectAnswer(div, q));
      el.answers.appendChild(div);
    });

    if (state.answered) {
      answerEls().forEach(a => {
        if (state.selectedIndices.includes(parseInt(a.dataset.index, 10))) a.classList.add('selected');
      });
      revealAnswers(q, state.selectedIndices, state.isCorrect);
    } else {
      el.answerStatus.className = 'pill hidden';
      el.nextBtnText.textContent = 'Confirmar';
      el.clearBtn.disabled = false;
    }
    updateSelectionState(q);

    el.questionCard.classList.remove('is-entering');
    void el.questionCard.offsetWidth;
    el.questionCard.classList.add('is-entering');

    renderIndex();
  }

  /** Atualiza o contador de seleção e libera "Confirmar" quando a seleção está completa. */
  function updateSelectionState(q) {
    const required = requiredCount(q);
    const selected = selectedEls().length;
    if (q.multiple) {
      el.multipleHint.textContent = `Selecione ${required} respostas · ${selected}/${required}`;
    }
    if (feedbackShown) return;
    el.nextBtn.disabled = selected !== required;
    // Limite atingido: trava as demais até que uma das marcadas seja desmarcada.
    answerEls().forEach(a => {
      const locked = q.multiple && selected >= required && !a.classList.contains('selected');
      a.classList.toggle('disabled', locked);
      a.setAttribute('aria-disabled', locked);
    });
  }

  function selectAnswer(div, q) {
    if (feedbackShown || div.classList.contains('disabled')) return;

    if (q.multiple) {
      div.classList.toggle('selected');
    } else {
      selectedEls().forEach(a => a.classList.remove('selected'));
      div.classList.add('selected');
    }
    answerEls().forEach(a => a.setAttribute('aria-checked', a.classList.contains('selected')));
    updateSelectionState(q);
  }

  /** Marca as alternativas como corretas/incorretas e trava a pergunta. */
  function revealAnswers(q, selectedIndices, isCorrect) {
    const correct = new Set(correctIndices(q));
    const selected = new Set(selectedIndices);

    answerEls().forEach(a => {
      const idx = parseInt(a.dataset.index, 10);
      if (correct.has(idx)) a.classList.add('correct');
      else if (selected.has(idx)) a.classList.add('incorrect');
      a.classList.add('disabled');
      a.setAttribute('aria-disabled', 'true');
      a.setAttribute('aria-checked', selected.has(idx));
    });

    if (q.explanation) {
      const explanation = document.createElement('p');
      explanation.className = 'answer-explanation';
      explanation.textContent = q.explanation;
      el.answers.appendChild(explanation);
    }
    feedbackShown = true;
    el.answerStatus.textContent = isCorrect ? 'Resposta correta' : 'Resposta incorreta';
    el.answerStatus.className = `pill ${isCorrect ? 'pill--correct' : 'pill--wrong'}`;
    el.clearBtn.disabled = true;
    el.nextBtn.disabled = false;
    el.nextBtnText.textContent = questionStates.every(s => s.answered) ? 'Ver resultado' : 'Próxima';
  }

  function confirmAnswer() {
    const q = sessionQuestions[currentQuestion];
    const selectedIndices = selectedEls().map(e => parseInt(e.dataset.index, 10));
    if (selectedIndices.length !== requiredCount(q)) return;

    const correct = new Set(correctIndices(q));
    const isCorrect = correct.size === selectedIndices.length && selectedIndices.every(i => correct.has(i));

    questionStates[currentQuestion] = { answered: true, selectedIndices, isCorrect };
    revealAnswers(q, selectedIndices, isCorrect);
    renderIndex();
    updateScoreboard();
  }

  function advance() {
    const unanswered = questionStates.map((s, i) => i).filter(i => !questionStates[i].answered);
    if (unanswered.length === 0) {
      showResult();
    } else {
      navigateTo(unanswered[Math.floor(Math.random() * unanswered.length)]);
    }
  }

  el.nextBtn.addEventListener('click', () => (feedbackShown ? advance() : confirmAnswer()));

  el.clearBtn.addEventListener('click', () => {
    if (feedbackShown) return;
    answerEls().forEach(a => {
      a.classList.remove('selected');
      a.setAttribute('aria-checked', 'false');
    });
    updateSelectionState(sessionQuestions[currentQuestion]);
  });

  /* ──────────────────────────────────────────
     Sair
     ────────────────────────────────────────── */
  const closeExitModal = () => el.exitModal.classList.add('hidden');

  el.exitBtn.addEventListener('click', () => {
    el.exitModal.classList.remove('hidden');
    el.cancelExit.focus();
  });
  el.cancelExit.addEventListener('click', closeExitModal);
  el.exitModal.addEventListener('click', e => { if (e.target === el.exitModal) closeExitModal(); });
  el.confirmExit.addEventListener('click', () => {
    closeExitModal();
    showScreen('start');
  });

  /* ──────────────────────────────────────────
     Resultado
     ────────────────────────────────────────── */
  function showResult() {
    const { total, correct } = tally();
    const pct = Math.round((correct / total) * 100);
    const passed = pct >= GOAL_PCT;

    el.resultBadge.textContent = passed ? 'Meta atingida' : 'Abaixo da meta';
    el.resultBadge.className = `pill ${passed ? 'pill--correct' : 'pill--wrong'}`;
    el.resultCard.classList.toggle('is-pass', passed);
    el.resultCard.classList.toggle('is-fail', !passed);
    el.resultTitle.textContent = passed ? 'Você passaria neste exame' : 'Ainda não é aprovação';
    el.resultSubtitle.textContent = passed
      ? `Aproveitamento acima dos ${GOAL_PCT}% exigidos pelo exame.`
      : `O exame exige ${GOAL_PCT}% de acerto. Revise as respostas incorretas e refaça a rodada.`;

    el.correctCount.textContent = correct;
    el.incorrectCount.textContent = total - correct;
    el.totalCountResult.textContent = total;

    showScreen('result');

    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.ringFill.style.strokeDashoffset = RING_LENGTH - (pct / 100) * RING_LENGTH;
    }));

    let current = 0;
    const step = Math.max(pct / 60, 0.5);
    const interval = setInterval(() => {
      current = Math.min(current + step, pct);
      el.resultPercent.textContent = `${Math.round(current)}%`;
      if (current >= pct) clearInterval(interval);
    }, 16);
  }

  el.restartBtn.addEventListener('click', () => startSession(currentSimulado));

  el.reviewBtn.addEventListener('click', () => {
    const firstWrong = questionStates.findIndex(s => s.answered && !s.isCorrect);
    showScreen('quiz');
    navigateTo(firstWrong === -1 ? 0 : firstWrong);
  });

  el.backHomeBtn.addEventListener('click', () => {
    el.ringFill.style.strokeDashoffset = RING_LENGTH;
    showScreen('start');
  });

  /* ──────────────────────────────────────────
     Teclado: A–F / 1–6 selecionam, Enter confirma
     ────────────────────────────────────────── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !el.exitModal.classList.contains('hidden')) {
      closeExitModal();
      return;
    }
    if (!screens.quiz.classList.contains('active')) return;
    if (!el.exitModal.classList.contains('hidden')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const onAnswer = e.target.classList && e.target.classList.contains('answer');
    const onControl = !onAnswer && e.target.closest && e.target.closest('button, a');

    if (e.key === 'Enter') {
      if (onControl) return;                 // botão focado: comportamento nativo
      e.preventDefault();
      if (!el.nextBtn.disabled) el.nextBtn.click();
      return;
    }
    if (e.key === ' ' && onAnswer) {
      e.preventDefault();
      e.target.click();
      return;
    }

    const key = e.key.toUpperCase();
    let idx = LETTERS.indexOf(key);
    if (idx === -1 && /^[1-6]$/.test(key)) idx = parseInt(key, 10) - 1;
    const target = idx > -1 && answerEls()[idx];
    if (target) target.click();
  });

  loadQuizData(CFG.dataFile || './quiz.json');
})();
