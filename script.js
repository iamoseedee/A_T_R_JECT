const pillarContent = {
  act: {
    caption:
      "Action creates momentum. A small, grounded choice can change what feels possible next.",
    title: "Act with intention",
    description:
      "Begin with one grounded choice you can follow through on today.",
    experiment:
      "Try a five-minute regulation or reset routine before making your next important decision.",
    reflection: "What shifted after you acted, even slightly?"
  },
  think: {
    caption:
      "Thinking shapes interpretation. A gentler or more accurate frame can reduce pressure and open options.",
    title: "Think with curiosity",
    description:
      "Examine the story around an experience before assuming it is the whole truth.",
    experiment:
      "Write down one stressful thought, then ask what context, pressure, or missing information might also be part of the picture.",
    reflection: "What changed when you widened the frame?"
  },
  reflect: {
    caption:
      "Reflection turns experience into pattern. It helps you see what actually supported you over time.",
    title: "Reflect without judgment",
    description:
      "Notice what helped, what did not, and what you want to carry forward.",
    experiment:
      "Log one decision from today and one thing you noticed afterward without labeling it good or bad.",
    reflection: "What pattern is becoming easier to see?"
  }
};

const root = document.documentElement;
const caption = document.querySelector("#diagram-caption");
const panelTitle = document.querySelector("#panel-title");
const panelDescription = document.querySelector("#panel-description");
const panelExperiment = document.querySelector("#panel-experiment");
const panelReflection = document.querySelector("#panel-reflection");
const authTrigger = document.querySelector("#auth-trigger");
const authModal = document.querySelector("#auth-modal");
const authClose = document.querySelector("#auth-close");
const authTabs = document.querySelectorAll(".auth-tab");
const authForm = document.querySelector("#auth-form");
const authName = document.querySelector("#auth-name");
const authEmail = document.querySelector("#auth-email");
const authPassword = document.querySelector("#auth-password");
const authSubmit = document.querySelector("#auth-submit");
const authFeedback = document.querySelector("#auth-feedback");
const authNote = document.querySelector("#auth-note");
const nameField = document.querySelector("#name-field");
const dashboardSection = document.querySelector("#dashboard-section");
const dashboardEmpty = document.querySelector("#dashboard-empty");
const dashboardCopy = document.querySelector("#dashboard-copy");
const dashboardHeading = document.querySelector("#dashboard-heading");
const dashboardSubtext = document.querySelector("#dashboard-subtext");
const statTotal = document.querySelector("#stat-total");
const statAct = document.querySelector("#stat-act");
const statThink = document.querySelector("#stat-think");
const statReflect = document.querySelector("#stat-reflect");
const logForm = document.querySelector("#log-form");
const logPillar = document.querySelector("#log-pillar");
const logEntry = document.querySelector("#log-entry");
const logShift = document.querySelector("#log-shift");
const logFeedback = document.querySelector("#log-feedback");
const guidedLogTitle = document.querySelector("#guided-log-title");
const guidedLogCopy = document.querySelector("#guided-log-copy");
const logEntryLabel = document.querySelector("#log-entry-label");
const logShiftLabel = document.querySelector("#log-shift-label");
const logPromptText = document.querySelector("#log-prompt-text");
const logList = document.querySelector("#log-list");
const emptyLog = document.querySelector("#empty-log");
const clearLogButton = document.querySelector("#clear-log-button");
const patternPillar = document.querySelector("#pattern-pillar");
const patternShift = document.querySelector("#pattern-shift");
const patternCopy = document.querySelector("#pattern-copy");
const dashboardAuthCta = document.querySelector("#dashboard-auth-cta");

const nodeButtons = document.querySelectorAll(".summary-pill[data-pillar]");
const selectorButtons = document.querySelectorAll(".selector-chip[data-pillar]");
const authStorageKey = "atr-auth-user";
const logStorageKey = "atr-log-entries";
let authMode = "login";
const currentPage = document.body.dataset.page || "landing";

const logGuidance = {
  act: {
    title: "Record one grounded action",
    copy: "Use this when you tried a concrete behavior, routine, or regulation tool.",
    entryLabel: "What action did you take?",
    entryPlaceholder: "I stepped away for five minutes before responding.",
    shiftLabel: "What changed afterward?",
    shiftPlaceholder: "My body felt less activated.",
    prompt: "What shifted after you acted, even slightly?"
  },
  think: {
    title: "Record one thought shift",
    copy: "Use this when you examined a belief, interpretation, or context around an experience.",
    entryLabel: "What thought or frame did you notice?",
    entryPlaceholder: "I realized I was treating uncertainty like failure.",
    shiftLabel: "What changed in your perspective?",
    shiftPlaceholder: "The situation felt less absolute.",
    prompt: "What changed when you widened the frame?"
  },
  reflect: {
    title: "Record one reflection",
    copy: "Use this when you noticed a pattern, a return point, or something worth carrying forward.",
    entryLabel: "What did you notice looking back?",
    entryPlaceholder: "I am steadier when I pause before trying to solve everything.",
    shiftLabel: "What pattern or lesson stands out?",
    shiftPlaceholder: "Slowing down helps me respond instead of react.",
    prompt: "What pattern is becoming easier to see?"
  }
};

function setActivePillar(pillar) {
  const content = pillarContent[pillar];

  if (!content || !caption || !panelTitle || !panelDescription || !panelExperiment || !panelReflection) {
    return;
  }

  root.setAttribute("data-theme", pillar);
  caption.textContent = content.caption;
  panelTitle.textContent = content.title;
  panelDescription.textContent = content.description;
  panelExperiment.textContent = content.experiment;
  panelReflection.textContent = content.reflection;

  nodeButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.pillar === pillar);
  });

  selectorButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.pillar === pillar);
  });
}

function setAuthMode(mode) {
  authMode = mode;
  const isSignup = mode === "signup";

  authTabs.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.mode === mode);
  });

  nameField.hidden = !isSignup;
  authName.required = isSignup;
  authSubmit.textContent = isSignup ? "Create Account" : "Log In";
  authPassword.autocomplete = isSignup ? "new-password" : "current-password";
  authNote.textContent = isSignup
    ? "Create a simple local account for this browser-only prototype."
    : "Log in with an email and password you already saved in this browser.";
  authFeedback.textContent = "";
}

function openAuthModal() {
  authModal.classList.remove("is-hidden");
  document.body.classList.add("modal-open");
}

function closeAuthModal() {
  authModal.classList.add("is-hidden");
  document.body.classList.remove("modal-open");
  authFeedback.textContent = "";
}

function updateAuthTrigger() {
  const stored = window.localStorage.getItem(authStorageKey);

  if (!stored) {
    authTrigger.textContent = "Log In / Sign Up";
    return;
  }

  const user = JSON.parse(stored);
  authTrigger.textContent = currentPage === "dashboard" ? `Welcome, ${user.name}` : "Practice Space";
}

function getCurrentUser() {
  const stored = window.localStorage.getItem(authStorageKey);
  return stored ? JSON.parse(stored) : null;
}

function getLogEntries() {
  const stored = window.localStorage.getItem(logStorageKey);
  return stored ? JSON.parse(stored) : [];
}

function saveLogEntries(entries) {
  window.localStorage.setItem(logStorageKey, JSON.stringify(entries));
}

function formatPillarName(pillar) {
  return pillar.charAt(0).toUpperCase() + pillar.slice(1);
}

function updateGuidedLog(pillar) {
  const guidance = logGuidance[pillar];

  if (!guidance) {
    return;
  }

  guidedLogTitle.textContent = guidance.title;
  guidedLogCopy.textContent = guidance.copy;
  logEntryLabel.textContent = guidance.entryLabel;
  logEntry.placeholder = guidance.entryPlaceholder;
  logShiftLabel.textContent = guidance.shiftLabel;
  logShift.placeholder = guidance.shiftPlaceholder;
  logPromptText.textContent = guidance.prompt;
}

function renderDashboard() {
  const user = getCurrentUser();
  const entries = getLogEntries();

  if (!dashboardSection) {
    return;
  }

  dashboardSection.classList.toggle("is-hidden", !user);

  if (dashboardEmpty) {
    dashboardEmpty.classList.toggle("is-hidden", !!user);
  }

  if (!user) {
    return;
  }

  dashboardCopy.textContent =
    `${user.name}, this is your local practice space for recording what you try, notice, and want to carry forward.`;
  dashboardHeading.textContent = `Welcome back, ${user.name}`;
  dashboardSubtext.textContent =
    "Save one honest entry at a time and let the patterns build gently from there.";

  const counts = entries.reduce(
    (accumulator, entry) => {
      accumulator.total += 1;
      accumulator[entry.pillar] += 1;
      return accumulator;
    },
    { total: 0, act: 0, think: 0, reflect: 0 }
  );

  statTotal.textContent = String(counts.total);
  statAct.textContent = String(counts.act);
  statThink.textContent = String(counts.think);
  statReflect.textContent = String(counts.reflect);

  const pillarCounts = [
    { pillar: "act", count: counts.act },
    { pillar: "think", count: counts.think },
    { pillar: "reflect", count: counts.reflect }
  ].sort((left, right) => right.count - left.count);
  const topPillar = pillarCounts[0];

  patternPillar.textContent =
    topPillar.count > 0 ? formatPillarName(topPillar.pillar) : "None yet";

  if (entries.length > 0) {
    const latestEntry = entries[entries.length - 1];
    patternShift.textContent = latestEntry.shift;
    patternCopy.textContent = `Lately, your entries are leaning most toward ${formatPillarName(
      topPillar.pillar
    )}. Your newest note came through ${formatPillarName(
      latestEntry.pillar
    )}, which may be worth revisiting as a pattern.`;
  } else {
    patternShift.textContent = "Still unfolding";
    patternCopy.textContent =
      "As entries build up, this area will reflect the themes you return to most often.";
  }

  emptyLog.classList.toggle("is-hidden", entries.length > 0);
  logList.innerHTML = entries
    .slice()
    .reverse()
    .map((entry) => {
      const formattedDate = new Date(entry.createdAt).toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
      });

      return `
        <article class="log-entry-card">
          <div class="log-entry-top">
            <span class="log-entry-pill" data-pillar="${entry.pillar}">${entry.pillar}</span>
            <span class="log-entry-date">${formattedDate}</span>
          </div>
          <p>${entry.entry}</p>
          <p class="log-entry-shift"><strong>Shift observed:</strong> ${entry.shift}</p>
        </article>
      `;
    })
    .join("");
}

function handleAuthSubmit(event) {
  event.preventDefault();

  const email = authEmail.value.trim().toLowerCase();
  const password = authPassword.value;
  const name = authName.value.trim() || "Friend";
  const existing = window.localStorage.getItem(authStorageKey);

  if (authMode === "signup") {
    const user = { name, email, password };
    window.localStorage.setItem(authStorageKey, JSON.stringify(user));
    authFeedback.textContent = "Account created in this browser.";
    updateAuthTrigger();
    renderDashboard();
    window.setTimeout(() => {
      closeAuthModal();
      if (currentPage !== "dashboard") {
        window.location.href = "./dashboard.html";
      }
    }, 500);
    return;
  }

  if (!existing) {
    authFeedback.textContent = "No local account found yet. Try Sign Up first.";
    return;
  }

  const user = JSON.parse(existing);

  if (user.email !== email || user.password !== password) {
    authFeedback.textContent =
      "That email or password does not match this browser's saved account.";
    return;
  }

  authFeedback.textContent = `Welcome back, ${user.name}.`;
  updateAuthTrigger();
  renderDashboard();
  window.setTimeout(() => {
    closeAuthModal();
    if (currentPage !== "dashboard") {
      window.location.href = "./dashboard.html";
    }
  }, 500);
}

function handleLogSubmit(event) {
  event.preventDefault();

  const user = getCurrentUser();

  if (!user) {
    logFeedback.textContent = "Log in first so your entries have a practice space.";
    return;
  }

  const entries = getLogEntries();
  entries.push({
    pillar: logPillar.value,
    entry: logEntry.value.trim(),
    shift: logShift.value.trim(),
    createdAt: new Date().toISOString()
  });
  saveLogEntries(entries);
  renderDashboard();
  logForm.reset();
  logPillar.value = "act";
  updateGuidedLog("act");
  logFeedback.textContent = "Saved to your local logbook.";
}

function clearLogbook() {
  window.localStorage.removeItem(logStorageKey);
  renderDashboard();
  logFeedback.textContent = "Local logbook cleared.";
}

nodeButtons.forEach((button) => {
  button.addEventListener("click", () => setActivePillar(button.dataset.pillar));
});

selectorButtons.forEach((button) => {
  button.addEventListener("click", () => setActivePillar(button.dataset.pillar));
});

if (logPillar) {
  logPillar.addEventListener("change", () => {
    updateGuidedLog(logPillar.value);
  });
}

authTrigger.addEventListener("click", () => {
  const user = getCurrentUser();

  if (user && currentPage !== "dashboard") {
    window.location.href = "./dashboard.html";
    return;
  }

  openAuthModal();
});
authClose.addEventListener("click", closeAuthModal);
authModal.addEventListener("click", (event) => {
  if (event.target === authModal) {
    closeAuthModal();
  }
});

authTabs.forEach((button) => {
  button.addEventListener("click", () => setAuthMode(button.dataset.mode));
});

authForm.addEventListener("submit", handleAuthSubmit);
if (logForm) {
  logForm.addEventListener("submit", handleLogSubmit);
}
if (clearLogButton) {
  clearLogButton.addEventListener("click", clearLogbook);
}
if (dashboardAuthCta) {
  dashboardAuthCta.addEventListener("click", openAuthModal);
}

setActivePillar("act");
setAuthMode("login");
updateAuthTrigger();
if (logPillar) {
  updateGuidedLog("act");
}
renderDashboard();
