const STORAGE_KEYS = {
  access: "githubAcademyAccess",
  completedLessons: "githubAcademyCompletedLessons",
  completedSteps: "githubAcademyCompletedSteps",
  passedMiniChecks: "githubAcademyPassedMiniChecks",
  passedCodeLabs: "githubAcademyPassedCodeLabs",
  passedQuizzes: "githubAcademyPassedQuizzes",
  codeDrafts: "githubAcademyCodeDrafts",
  lessonNotes: "githubAcademyLessonNotes",
  activeLesson: "githubAcademyActiveLesson",
};

const state = {
  lessons: [],
  accessGranted: false,
  completedLessons: [],
  completedSteps: [],
  passedMiniChecks: [],
  passedCodeLabs: [],
  passedQuizzes: [],
  codeDrafts: {},
  lessonNotes: {},
  activeLessonId: null,
  lessonSearch: "",
  simulatorTab: "overview",
};

const elements = {
  paymentModal: document.getElementById("paymentModal"),
  certificateModal: document.getElementById("certificateModal"),
  paymentForm: document.getElementById("paymentForm"),
  dashboard: document.getElementById("dashboard"),
  programList: document.getElementById("programList"),
  progressPercent: document.getElementById("progressPercent"),
  progressFill: document.getElementById("progressFill"),
  progressText: document.getElementById("progressText"),
  completedLessons: document.getElementById("completedLessons"),
  completedSteps: document.getElementById("completedSteps"),
  streakCount: document.getElementById("streakCount"),
  skillsChecklist: document.getElementById("skillsChecklist"),
  skillsCount: document.getElementById("skillsCount"),
  lessonRoadmap: document.getElementById("lessonRoadmap"),
  roadmapCounter: document.getElementById("roadmapCounter"),
  lessonSearchInput: document.getElementById("lessonSearchInput"),
  focusLabel: document.getElementById("focusLabel"),
  jumpToCurrentButton: document.getElementById("jumpToCurrentButton"),
  exportProgressButton: document.getElementById("exportProgressButton"),
  badgeStatus: document.getElementById("badgeStatus"),
  badgeCard: document.getElementById("badgeCard"),
  lessonMeta: document.getElementById("lessonMeta"),
  lessonTitle: document.getElementById("lessonTitle"),
  lessonDescription: document.getElementById("lessonDescription"),
  lessonStatusPill: document.getElementById("lessonStatusPill"),
  lessonStepProgress: document.getElementById("lessonStepProgress"),
  lessonSteps: document.getElementById("lessonSteps"),
  simulatorState: document.getElementById("simulatorState"),
  simulatorTabs: document.getElementById("simulatorTabs"),
  simulatorPanel: document.getElementById("simulatorPanel"),
  miniCheckState: document.getElementById("miniCheckState"),
  miniCheckBox: document.getElementById("miniCheckBox"),
  codeLabState: document.getElementById("codeLabState"),
  codeLabBox: document.getElementById("codeLabBox"),
  quizState: document.getElementById("quizState"),
  quizBox: document.getElementById("quizBox"),
  coachTitle: document.getElementById("coachTitle"),
  coachText: document.getElementById("coachText"),
  lessonNotes: document.getElementById("lessonNotes"),
  notesState: document.getElementById("notesState"),
  completionPanel: document.getElementById("completionPanel"),
  openCertificateFromCompletion: document.getElementById("openCertificateFromCompletion"),
  exportFromCompletion: document.getElementById("exportFromCompletion"),
  completeLessonButton: document.getElementById("completeLessonButton"),
  startNextLessonButton: document.getElementById("startNextLessonButton"),
  resetProgressButton: document.getElementById("resetProgressButton"),
  certificatePreviewButton: document.getElementById("certificatePreviewButton"),
  toast: document.getElementById("toast"),
};

const payButtons = [
  document.getElementById("headerPayButton"),
  document.getElementById("heroPayButton"),
  document.getElementById("pricingPayButton"),
];

async function init() {
  restoreState();
  bindEvents();
  observeRevealAnimations();
  await loadLessons();
  ensureActiveLesson();
  renderProgramCards();
  renderDashboard();
  syncAccessView();
}

function restoreState() {
  state.accessGranted = localStorage.getItem(STORAGE_KEYS.access) === "true";
  state.completedLessons = readArray(STORAGE_KEYS.completedLessons);
  state.completedSteps = readArray(STORAGE_KEYS.completedSteps);
  state.passedMiniChecks = readArray(STORAGE_KEYS.passedMiniChecks);
  state.passedCodeLabs = readArray(STORAGE_KEYS.passedCodeLabs);
  state.passedQuizzes = readArray(STORAGE_KEYS.passedQuizzes);
  state.codeDrafts = readObject(STORAGE_KEYS.codeDrafts);
  state.lessonNotes = readObject(STORAGE_KEYS.lessonNotes);
  state.activeLessonId = localStorage.getItem(STORAGE_KEYS.activeLesson) || null;
}

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    return [];
  }
}

function readObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch (error) {
    return {};
  }
}

function persistState() {
  localStorage.setItem(STORAGE_KEYS.access, String(state.accessGranted));
  localStorage.setItem(STORAGE_KEYS.completedLessons, JSON.stringify(state.completedLessons));
  localStorage.setItem(STORAGE_KEYS.completedSteps, JSON.stringify(state.completedSteps));
  localStorage.setItem(STORAGE_KEYS.passedMiniChecks, JSON.stringify(state.passedMiniChecks));
  localStorage.setItem(STORAGE_KEYS.passedCodeLabs, JSON.stringify(state.passedCodeLabs));
  localStorage.setItem(STORAGE_KEYS.passedQuizzes, JSON.stringify(state.passedQuizzes));
  localStorage.setItem(STORAGE_KEYS.codeDrafts, JSON.stringify(state.codeDrafts));
  localStorage.setItem(STORAGE_KEYS.lessonNotes, JSON.stringify(state.lessonNotes));
  localStorage.setItem(STORAGE_KEYS.activeLesson, state.activeLessonId || "");
}

function bindEvents() {
  payButtons.forEach((button) => {
    button?.addEventListener("click", openPaymentModal);
  });

  document.getElementById("closeModalButton")?.addEventListener("click", closePaymentModal);
  document.getElementById("closeCertificateButton")?.addEventListener("click", closeCertificateModal);
  elements.paymentModal?.addEventListener("click", handleModalBackdrop);
  elements.certificateModal?.addEventListener("click", handleModalBackdrop);
  elements.paymentForm?.addEventListener("submit", handlePaymentSubmit);
  elements.resetProgressButton?.addEventListener("click", resetProgress);
  elements.startNextLessonButton?.addEventListener("click", selectNextLesson);
  elements.jumpToCurrentButton?.addEventListener("click", scrollToWorkspaceTop);
  elements.completeLessonButton?.addEventListener("click", completeCurrentLesson);
  elements.exportProgressButton?.addEventListener("click", exportProgress);
  elements.exportFromCompletion?.addEventListener("click", exportProgress);
  elements.certificatePreviewButton?.addEventListener("click", openCertificateModal);
  elements.openCertificateFromCompletion?.addEventListener("click", openCertificateModal);
  elements.lessonSearchInput?.addEventListener("input", handleLessonSearch);
  elements.lessonNotes?.addEventListener("input", handleLessonNotesInput);
}

function handleModalBackdrop(event) {
  if (event.target.dataset.closeModal === "true") {
    closePaymentModal();
  }

  if (event.target.dataset.closeCertificate === "true") {
    closeCertificateModal();
  }
}

function observeRevealAnimations() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });

  items.forEach((item) => observer.observe(item));
}

async function loadLessons() {
  // Уроки лежат в статическом JSON, поэтому проект полностью совместим с GitHub Pages.
  const response = await fetch("./data/lessons.json");
  state.lessons = await response.json();
}

function ensureActiveLesson() {
  if (!state.lessons.length) {
    return;
  }

  const valid = state.lessons.some((lesson) => lesson.id === state.activeLessonId);
  if (!valid) {
    state.activeLessonId = state.lessons[0].id;
  }
}

function renderProgramCards() {
  elements.programList.innerHTML = "";

  state.lessons.forEach((lesson, index) => {
    const card = document.createElement("article");
    card.className = "program-card glass-card reveal reveal-up visible";
    card.innerHTML = `
      <div>
        <strong>${index + 1}. ${lesson.title}</strong>
        <p>${lesson.description}</p>
      </div>
      <div class="program-meta">
        <div>${lesson.duration}</div>
        <div>${lesson.level}</div>
      </div>
    `;
    elements.programList.appendChild(card);
  });
}

function renderDashboard() {
  if (!state.accessGranted) {
    updateBadgeState();
    return;
  }

  renderProgress();
  renderSkills();
  renderRoadmap();
  renderWorkspace();
  updateBadgeState();
}

function renderProgress() {
  const lessonCount = state.lessons.length;
  const totalSteps = countAllSteps();
  const completedLessonsCount = state.completedLessons.length;
  const completedStepsCount = state.completedSteps.length;
  const progressValue = lessonCount ? Math.round(((completedLessonsCount + completedStepsCount / Math.max(totalSteps, 1)) / (lessonCount + 1)) * 100) : 0;
  const currentLesson = getLessonById(state.activeLessonId);
  const nextLabel = currentLesson ? `Сейчас в фокусе: ${currentLesson.title}` : "Оплати доступ и начни learning path.";

  elements.progressPercent.textContent = `${progressValue}%`;
  elements.progressFill.style.width = `${progressValue}%`;
  elements.progressText.textContent = state.accessGranted ? nextLabel : "Оплати доступ и начни learning path.";
  elements.completedLessons.textContent = `${completedLessonsCount}/${lessonCount}`;
  elements.completedSteps.textContent = `${completedStepsCount}/${totalSteps}`;
  elements.streakCount.textContent = String(calculateStreak());
}

function updateBadgeState() {
  const allLessonsDone = state.lessons.length > 0 && state.completedLessons.length === state.lessons.length;
  const allQuizzesDone = state.lessons.length > 0 && state.passedQuizzes.length === state.lessons.length;
  const unlocked = allLessonsDone && allQuizzesDone;

  elements.badgeStatus.textContent = unlocked ? "Unlocked: GitHub Starter" : "Locked";
  elements.badgeStatus.classList.toggle("unlocked", unlocked);
}

function renderSkills() {
  elements.skillsChecklist.innerHTML = "";

  state.lessons.forEach((lesson) => {
    const item = document.createElement("div");
    const done = state.completedLessons.includes(lesson.id);
    item.className = `skill-item ${done ? "done" : ""}`;
    item.innerHTML = `
      <span class="skill-dot"></span>
      <span>${lesson.skill}</span>
    `;
    elements.skillsChecklist.appendChild(item);
  });

  elements.skillsCount.textContent = `${state.completedLessons.length}/${state.lessons.length}`;
}

function renderRoadmap() {
  elements.lessonRoadmap.innerHTML = "";
  elements.roadmapCounter.textContent = `${state.completedLessons.length}/${state.lessons.length}`;
  elements.focusLabel.textContent = state.lessonSearch ? `Фильтр: ${state.lessonSearch}` : "Все уроки";

  getFilteredLessons().forEach((lesson) => {
    const index = state.lessons.findIndex((item) => item.id === lesson.id);
    const button = document.createElement("button");
    const locked = !isLessonUnlocked(lesson.id);
    const done = state.completedLessons.includes(lesson.id);
    const active = lesson.id === state.activeLessonId;

    button.type = "button";
    button.className = `roadmap-button ${locked ? "locked" : ""} ${active ? "active" : ""}`;
    button.disabled = locked;
    button.innerHTML = `
      <span class="lesson-marker">Урок ${index + 1} · ${done ? "done" : lesson.level}</span>
      <strong>${lesson.title}</strong>
    `;
    button.addEventListener("click", () => {
      state.activeLessonId = lesson.id;
      state.simulatorTab = "overview";
      persistState();
      renderDashboard();
      scrollToWorkspaceTop();
    });

    elements.lessonRoadmap.appendChild(button);
  });

  if (!elements.lessonRoadmap.children.length) {
    elements.lessonRoadmap.innerHTML = "<p>По этому фильтру уроки не найдены. Попробуй другой запрос.</p>";
  }
}

function renderWorkspace() {
  const lesson = getLessonById(state.activeLessonId);
  if (!lesson) {
    return;
  }

  const unlocked = isLessonUnlocked(lesson.id);
  const lessonCompleted = state.completedLessons.includes(lesson.id);
  const passedMiniCheck = state.passedMiniChecks.includes(lesson.id);
  const passedCodeLab = state.passedCodeLabs.includes(lesson.id);
  const passedQuiz = state.passedQuizzes.includes(lesson.id);
  const completedStepCount = lesson.steps.filter((step) => isStepCompleted(step.id)).length;
  const allStepsDone = completedStepCount === lesson.steps.length;

  elements.lessonMeta.textContent = `${lesson.level} · ${lesson.duration}`;
  elements.lessonTitle.textContent = lesson.title;
  elements.lessonDescription.textContent = lesson.content;
  elements.lessonStepProgress.textContent = `${completedStepCount}/${lesson.steps.length}`;
  elements.coachTitle.textContent = lesson.coach.title;
  elements.coachText.textContent = lesson.coach.text;
  elements.lessonNotes.value = state.lessonNotes[lesson.id] || "";
  elements.notesState.textContent = state.lessonNotes[lesson.id] ? "Сохранено локально" : "Автосохранение";

  if (!unlocked) {
    elements.lessonStatusPill.textContent = "Locked";
    elements.lessonStatusPill.className = "status-pill";
  } else if (lessonCompleted) {
    elements.lessonStatusPill.textContent = "Completed";
    elements.lessonStatusPill.className = "status-pill done";
  } else {
    elements.lessonStatusPill.textContent = "In progress";
    elements.lessonStatusPill.className = "status-pill active";
  }

  renderLessonSteps(lesson, unlocked);
  renderSimulator(lesson);
  renderMiniCheck(lesson, unlocked, allStepsDone, passedMiniCheck);
  renderCodeLab(lesson, unlocked, allStepsDone, passedMiniCheck, passedCodeLab);
  renderQuiz(lesson, unlocked, allStepsDone, passedMiniCheck, passedCodeLab, passedQuiz);
  renderCompletionPanel();

  const canComplete = unlocked && allStepsDone && passedMiniCheck && passedCodeLab && passedQuiz && !lessonCompleted;
  elements.completeLessonButton.disabled = !canComplete;
  elements.completeLessonButton.textContent = lessonCompleted ? "Урок завершён" : "Завершить урок";
}

function renderSimulator(lesson) {
  const simulator = getLessonSimulator(lesson);
  const tabs = Object.keys(simulator);

  if (!tabs.includes(state.simulatorTab)) {
    state.simulatorTab = tabs[0];
  }

  elements.simulatorTabs.innerHTML = "";
  tabs.forEach((tabKey) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `simulator-tab ${state.simulatorTab === tabKey ? "active" : ""}`;
    button.textContent = simulator[tabKey].label;
    button.addEventListener("click", () => {
      state.simulatorTab = tabKey;
      renderWorkspace();
    });
    elements.simulatorTabs.appendChild(button);
  });

  const activeSection = simulator[state.simulatorTab];
  elements.simulatorState.textContent = activeSection.label;
  elements.simulatorPanel.innerHTML = `
    <div class="simulator-shell">
      <div class="simulator-card">
        <strong>${activeSection.title}</strong>
        <p>${activeSection.description}</p>
      </div>
      <div class="simulator-list">
        ${activeSection.items
          .map((item) => `<div class="simulator-list-item">${item}</div>`)
          .join("")}
      </div>
    </div>
  `;
}

function renderLessonSteps(lesson, unlocked) {
  elements.lessonSteps.innerHTML = "";

  lesson.steps.forEach((step, index) => {
    const done = isStepCompleted(step.id);
    const card = document.createElement("article");
    card.className = `lesson-step ${done ? "done" : ""}`;
    card.innerHTML = `
      <span class="step-meta">Шаг ${index + 1} · ${step.label}</span>
      <h5>${step.title}</h5>
      <p>${step.text}</p>
    `;

    const button = document.createElement("button");
    button.type = "button";
    button.className = `step-button ${done ? "done" : ""}`;
    button.disabled = !unlocked;
    button.textContent = done ? "Шаг отмечен" : "Я понял этот шаг";
    button.addEventListener("click", () => completeStep(step.id));
    card.appendChild(button);

    elements.lessonSteps.appendChild(card);
  });
}

function renderMiniCheck(lesson, unlocked, allStepsDone, passedMiniCheck) {
  elements.miniCheckState.textContent = passedMiniCheck ? "Пройдено" : allStepsDone ? "Готово к проверке" : "Сначала шаги";
  elements.miniCheckBox.innerHTML = "";

  if (!unlocked) {
    elements.miniCheckBox.innerHTML = "<p>Заверши предыдущий урок, чтобы открыть эту часть.</p>";
    return;
  }

  if (!allStepsDone) {
    elements.miniCheckBox.innerHTML = "<p>Сначала пройди все шаги урока. Тогда откроется quick-check по пониманию.</p>";
    return;
  }

  const title = document.createElement("p");
  title.innerHTML = `<strong>${lesson.miniCheck.question}</strong>`;
  elements.miniCheckBox.appendChild(title);

  const choices = document.createElement("div");
  choices.className = "mini-choices";

  lesson.miniCheck.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mini-choice";
    button.textContent = option;
    button.disabled = passedMiniCheck;
    button.addEventListener("click", () => handleMiniCheckAnswer(lesson, option));
    choices.appendChild(button);
  });

  const feedback = document.createElement("p");
  feedback.className = "feedback";
  feedback.textContent = passedMiniCheck
    ? "Mini-check уже пройден. Логика урока закреплена."
    : "Выбери лучший ответ, чтобы доказать себе, что идея улеглась.";

  elements.miniCheckBox.appendChild(choices);
  elements.miniCheckBox.appendChild(feedback);
}

function renderCodeLab(lesson, unlocked, allStepsDone, passedMiniCheck, passedCodeLab) {
  elements.codeLabState.textContent = passedCodeLab ? "Passed" : passedMiniCheck ? "Open" : "Locked";
  elements.codeLabBox.innerHTML = "";

  if (!lesson.codeChallenge) {
    elements.codeLabState.textContent = "Skipped";
    elements.codeLabBox.innerHTML = "<p>Для этого урока code lab не требуется.</p>";
    return;
  }

  if (!unlocked) {
    elements.codeLabBox.innerHTML = "<p>Code Lab откроется после предыдущего урока.</p>";
    return;
  }

  if (!allStepsDone || !passedMiniCheck) {
    elements.codeLabBox.innerHTML = "<p>Сначала пройди шаги и mini-check. После этого откроется практическое задание с вводом кода.</p>";
    return;
  }

  const draft = state.codeDrafts[lesson.id] || lesson.codeChallenge.starter;
  const meta = document.createElement("div");
  meta.className = "code-lab-meta";
  meta.innerHTML = `
    <strong>${lesson.codeChallenge.title}</strong>
    <p>${lesson.codeChallenge.description}</p>
    <span class="code-lab-hint">Задача: ${lesson.codeChallenge.goal}</span>
  `;

  const editor = document.createElement("textarea");
  editor.className = "code-editor";
  editor.spellcheck = false;
  editor.value = draft;
  editor.addEventListener("input", () => {
    state.codeDrafts[lesson.id] = editor.value;
    persistState();
  });

  const toolbar = document.createElement("div");
  toolbar.className = "code-toolbar";

  const checkButton = document.createElement("button");
  checkButton.type = "button";
  checkButton.className = "primary-button";
  checkButton.textContent = passedCodeLab ? "Code Lab пройден" : "Проверить код";
  checkButton.disabled = passedCodeLab;
  checkButton.addEventListener("click", () => validateCodeChallenge(lesson, editor.value));

  const resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.className = "secondary-button";
  resetButton.textContent = "Сбросить шаблон";
  resetButton.addEventListener("click", () => {
    editor.value = lesson.codeChallenge.starter;
    state.codeDrafts[lesson.id] = lesson.codeChallenge.starter;
    persistState();
    renderWorkspace();
  });

  toolbar.appendChild(checkButton);
  toolbar.appendChild(resetButton);

  const validations = document.createElement("div");
  validations.className = "validation-list";

  lesson.codeChallenge.checks.forEach((check) => {
    const item = document.createElement("div");
    const matched = matchesCheck(draft, check.match);
    item.className = `validation-item ${matched || passedCodeLab ? "done" : ""}`;
    item.textContent = check.label;
    validations.appendChild(item);
  });

  const feedback = document.createElement("p");
  feedback.className = "feedback";
  feedback.textContent = passedCodeLab
    ? "Код принят. Теперь можно идти к финальному вопросу."
    : "Введи код так, чтобы все условия ниже стали зелёными.";

  elements.codeLabBox.appendChild(meta);
  elements.codeLabBox.appendChild(editor);
  elements.codeLabBox.appendChild(toolbar);
  elements.codeLabBox.appendChild(validations);
  elements.codeLabBox.appendChild(feedback);
}

function renderQuiz(lesson, unlocked, allStepsDone, passedMiniCheck, passedCodeLab, passedQuiz) {
  elements.quizState.textContent = passedQuiz ? "Passed" : passedMiniCheck ? "Open" : "Locked";
  elements.quizBox.innerHTML = "";

  if (!unlocked) {
    elements.quizBox.innerHTML = "<p>Финальный вопрос откроется после предыдущего урока.</p>";
    return;
  }

  if (!allStepsDone || !passedMiniCheck || !passedCodeLab) {
    elements.quizBox.innerHTML = "<p>Сначала заверши шаги, mini-check и code lab. Тогда финальный вопрос действительно проверит понимание, а не угадайку.</p>";
    return;
  }

  const title = document.createElement("p");
  title.innerHTML = `<strong>${lesson.quiz.question}</strong>`;
  elements.quizBox.appendChild(title);

  const choices = document.createElement("div");
  choices.className = "quiz-choices";

  lesson.quiz.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-choice";
    button.textContent = option;
    button.disabled = passedQuiz;
    button.addEventListener("click", () => handleQuizAnswer(lesson, option));
    choices.appendChild(button);
  });

  const feedback = document.createElement("p");
  feedback.className = "feedback";
  feedback.textContent = passedQuiz
    ? "Финальный quiz уже пройден. Урок готов к завершению."
    : "Это итоговая проверка. После неё урок можно будет закрыть.";

  elements.quizBox.appendChild(choices);
  elements.quizBox.appendChild(feedback);
}

function completeStep(stepId) {
  if (!state.completedSteps.includes(stepId)) {
    state.completedSteps.push(stepId);
    persistState();
    renderDashboard();
  }
}

function handleMiniCheckAnswer(lesson, selectedOption) {
  const correct = selectedOption === lesson.miniCheck.answer;
  updateChoiceState(".mini-choice", lesson.miniCheck.answer, selectedOption, correct);

  const feedback = elements.miniCheckBox.querySelector(".feedback");
  if (correct) {
    if (!state.passedMiniChecks.includes(lesson.id)) {
      state.passedMiniChecks.push(lesson.id);
    }
    feedback.textContent = "Верно. Ты не просто прочитал шаги, а связал их в одну понятную идею.";
  } else {
    feedback.textContent = `Почти. Верный ответ подсвечен: ${lesson.miniCheck.answer}`;
  }

  persistState();
  renderDashboard();
}

function handleQuizAnswer(lesson, selectedOption) {
  const correct = selectedOption === lesson.quiz.answer;
  updateChoiceState(".quiz-choice", lesson.quiz.answer, selectedOption, correct);

  const feedback = elements.quizBox.querySelector(".feedback");
  if (correct) {
    if (!state.passedQuizzes.includes(lesson.id)) {
      state.passedQuizzes.push(lesson.id);
    }
    feedback.textContent = "Сильный ответ. Финальная проверка пройдена.";
  } else {
    feedback.textContent = `Не страшно. Правильный вариант уже показан: ${lesson.quiz.answer}`;
  }

  persistState();
  renderDashboard();
}

function validateCodeChallenge(lesson, code) {
  const checks = lesson.codeChallenge?.checks || [];
  const passed = checks.every((check) => matchesCheck(code, check.match));
  const feedback = elements.codeLabBox.querySelector(".feedback");

  if (passed) {
    if (!state.passedCodeLabs.includes(lesson.id)) {
      state.passedCodeLabs.push(lesson.id);
    }
    feedback.textContent = "Отлично. Код соответствует условиям и засчитан.";
  } else {
    feedback.textContent = "Почти. Не все условия выполнены. Подсказка: доведи все пункты ниже до зелёного состояния.";
  }

  state.codeDrafts[lesson.id] = code;
  persistState();
  renderDashboard();
}

function matchesCheck(code, matchRule) {
  if (!matchRule) {
    return false;
  }

  if (matchRule.type === "includes") {
    return code.includes(matchRule.value);
  }

  if (matchRule.type === "regex") {
    return new RegExp(matchRule.value, matchRule.flags || "").test(code);
  }

  return false;
}

function updateChoiceState(selector, answer, selectedOption, isCorrect) {
  document.querySelectorAll(selector).forEach((button) => {
    button.disabled = true;
    if (button.textContent === selectedOption) {
      button.classList.add(isCorrect ? "correct" : "wrong");
    }
    if (button.textContent === answer) {
      button.classList.add("correct");
    }
  });
}

function completeCurrentLesson() {
  const lesson = getLessonById(state.activeLessonId);
  if (!lesson) {
    return;
  }

  if (!state.completedLessons.includes(lesson.id)) {
    state.completedLessons.push(lesson.id);
  }

  const nextLesson = getNextUnlockedCandidate();
  if (nextLesson) {
    state.activeLessonId = nextLesson.id;
    state.simulatorTab = "overview";
  }

  persistState();
  renderDashboard();
  showToast(`Урок "${lesson.title}" завершён. Отличная работа.`);
}

function selectNextLesson() {
  if (!state.accessGranted) {
    openPaymentModal();
    return;
  }

  const nextLesson = getNextUnlockedCandidate();
  if (nextLesson) {
    state.activeLessonId = nextLesson.id;
    persistState();
    renderDashboard();
    document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function getNextUnlockedCandidate() {
  return state.lessons.find((lesson) => isLessonUnlocked(lesson.id) && !state.completedLessons.includes(lesson.id));
}

function getLessonById(lessonId) {
  return state.lessons.find((lesson) => lesson.id === lessonId);
}

function getFilteredLessons() {
  const query = state.lessonSearch.trim().toLowerCase();
  if (!query) {
    return state.lessons;
  }

  return state.lessons.filter((lesson) => {
    const haystack = `${lesson.title} ${lesson.description} ${lesson.skill} ${lesson.level}`.toLowerCase();
    return haystack.includes(query);
  });
}

function isLessonUnlocked(lessonId) {
  const index = state.lessons.findIndex((lesson) => lesson.id === lessonId);
  if (index <= 0) {
    return true;
  }

  const previousLessonId = state.lessons[index - 1]?.id;
  return state.completedLessons.includes(previousLessonId);
}

function isStepCompleted(stepId) {
  return state.completedSteps.includes(stepId);
}

function countAllSteps() {
  return state.lessons.reduce((sum, lesson) => sum + lesson.steps.length, 0);
}

function calculateStreak() {
  let streak = 0;
  for (const lesson of state.lessons) {
    if (state.completedLessons.includes(lesson.id)) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

function syncAccessView() {
  elements.dashboard.classList.toggle("hidden", !state.accessGranted);
  payButtons.forEach((button) => {
    button.textContent = state.accessGranted ? "Доступ активирован" : "Оплатить $1";
  });
}

function openPaymentModal() {
  if (state.accessGranted) {
    document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  elements.paymentModal.classList.remove("hidden");
  elements.paymentModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closePaymentModal() {
  elements.paymentModal.classList.add("hidden");
  elements.paymentModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function openCertificateModal() {
  elements.certificateModal.classList.remove("hidden");
  elements.certificateModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeCertificateModal() {
  elements.certificateModal.classList.add("hidden");
  elements.certificateModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function handlePaymentSubmit(event) {
  event.preventDefault();

  // Оплата специально имитируется на фронтенде, чтобы всё работало на GitHub Pages без backend.
  state.accessGranted = true;
  persistState();
  closePaymentModal();
  syncAccessView();
  showToast("Доступ активирован. Workspace открыт.");
  document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetProgress() {
  state.completedLessons = [];
  state.completedSteps = [];
  state.passedMiniChecks = [];
  state.passedCodeLabs = [];
  state.passedQuizzes = [];
  state.codeDrafts = {};
  state.lessonNotes = {};
  state.activeLessonId = state.lessons[0]?.id || null;
  state.simulatorTab = "overview";
  persistState();
  renderDashboard();
  showToast("Прогресс сброшен. Можно пройти путь заново.");
}

function handleLessonSearch(event) {
  state.lessonSearch = event.target.value;
  renderRoadmap();
}

function handleLessonNotesInput(event) {
  if (!state.activeLessonId) {
    return;
  }

  state.lessonNotes[state.activeLessonId] = event.target.value;
  persistState();
  elements.notesState.textContent = "Сохранено локально";
}

function scrollToWorkspaceTop() {
  document.querySelector(".workspace-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function exportProgress() {
  const payload = {
    exportedAt: new Date().toISOString(),
    completedLessons: state.completedLessons,
    passedMiniChecks: state.passedMiniChecks,
    passedCodeLabs: state.passedCodeLabs,
    passedQuizzes: state.passedQuizzes,
    notes: state.lessonNotes,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "github-academy-progress.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Прогресс экспортирован в JSON.");
}

function renderCompletionPanel() {
  const done = state.lessons.length > 0 && state.completedLessons.length === state.lessons.length;
  elements.completionPanel.classList.toggle("hidden", !done);
}

let toastTimeoutId = null;

function showToast(message) {
  if (!elements.toast) {
    return;
  }

  elements.toast.textContent = message;
  elements.toast.classList.remove("hidden");
  clearTimeout(toastTimeoutId);
  toastTimeoutId = window.setTimeout(() => {
    elements.toast.classList.add("hidden");
  }, 2600);
}

function getLessonSimulator(lesson) {
  const defaultSimulator = {
    overview: {
      label: "Overview",
      title: "Project overview",
      description: "Быстрый снимок проекта, который помогает понять контекст текущего урока.",
      items: [
        "Repository: github-academy-demo",
        "README: onboarding, launch, curriculum",
        "Main branch: stable learning flow"
      ],
    },
    files: {
      label: "Files",
      title: "File tree",
      description: "Так выглядела бы типичная структура учебного проекта на GitHub.",
      items: [
        "src/academy.js",
        "docs/README.md",
        "tests/academy.test.js"
      ],
    },
    commits: {
      label: "Commits",
      title: "Commit history",
      description: "Смотри на изменения как на историю решений, а не как на шум.",
      items: [
        "feat: add lesson roadmap",
        "docs: improve README onboarding",
        "fix: unlock quiz after code lab"
      ],
    },
    prs: {
      label: "PR",
      title: "Pull request context",
      description: "PR связывает код, обсуждение и критерии качества.",
      items: [
        "Summary: improve first-time student flow",
        "Checklist: reviewed, tested, mobile-ready",
        "Discussion: simplify GitHub terminology for juniors"
      ],
    },
  };

  const overrides = {
    "github-basics": {
      overview: {
        label: "Overview",
        title: "Что видно новичку на входе",
        description: "Этот экран учит считывать GitHub как пространство командной разработки.",
        items: [
          "Repo owner: open-source-team",
          "Tabs: Code, Issues, Pull requests, Actions",
          "Primary goal: понять, где живут код и коммуникация"
        ],
      },
    },
    repository: {
      files: {
        label: "Files",
        title: "Структура репозитория",
        description: "Рассматриваем проект сверху вниз, как это делает сильный junior.",
        items: [
          "README.md",
          "src/components/",
          "public/",
          "tests/"
        ],
      },
    },
    readme: {
      overview: {
        label: "README",
        title: "README как входная карта",
        description: "Здесь должно быть что это, как запустить, как использовать.",
        items: [
          "Project value proposition",
          "Installation steps",
          "Usage examples"
        ],
      },
    },
    commits: {
      commits: {
        label: "Commits",
        title: "История коммитов",
        description: "Такой список помогает видеть ритм и качество работы команды.",
        items: [
          "docs: add installation section",
          "feat: create lesson progress tracker",
          "fix: correct unlock state for roadmap"
        ],
      },
    },
    branches: {
      overview: {
        label: "Branches",
        title: "Картина веток",
        description: "Ветки показывают, как команда изолирует изменения.",
        items: [
          "main",
          "feature/auth-flow",
          "fix/mobile-header"
        ],
      },
    },
    "pull-requests": {
      prs: {
        label: "PR",
        title: "PR как контекст изменений",
        description: "Здесь код встречается с review и решением о merge.",
        items: [
          "Summary: implement repository onboarding",
          "Review: rename vague variables",
          "Status: approved after changes"
        ],
      },
    },
    issues: {
      overview: {
        label: "Issues",
        title: "Операционная жизнь проекта",
        description: "Issues показывают реальные боли и планы команды.",
        items: [
          "#12 mobile menu overlaps content",
          "#18 improve README clarity",
          "#23 add starter issues for contributors"
        ],
      },
    },
    fork: {
      overview: {
        label: "Fork flow",
        title: "Как начинается вклад",
        description: "Fork даёт твою копию проекта перед локальной работой и PR.",
        items: [
          "Fork repo into your account",
          "Clone locally",
          "Open PR back to upstream"
        ],
      },
    },
    stars: {
      overview: {
        label: "Signals",
        title: "Stars — только один сигнал",
        description: "Сильный анализ проекта всегда смотрит на несколько индикаторов сразу.",
        items: [
          "Stars: 4.3k",
          "Recent commits: 2 this week",
          "Open issues: 14 active"
        ],
      },
    },
    "reading-code": {
      files: {
        label: "Map",
        title: "Как заходить в чужой код",
        description: "Строй карту проекта, а не прыгай по случайным файлам.",
        items: [
          "1. README.md",
          "2. src/main.js",
          "3. config/",
          "4. routes/"
        ],
      },
    },
  };

  return {
    ...defaultSimulator,
    ...(overrides[lesson.id] || {}),
  };
}

init().catch(() => {
  elements.programList.innerHTML = "<p>Не удалось загрузить lessons.json. Проверь структуру проекта.</p>";
});
