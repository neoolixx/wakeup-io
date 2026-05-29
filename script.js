let totalSeconds = 25 * 60;
let remainingSeconds = totalSeconds;
let timerInterval = null;
let isRunning = false;
let endTime = null;
let toastTimeout = null;
let isPremium = false;

const timeDisplay = document.getElementById("timeDisplay");
const statusText = document.getElementById("statusText");
const sessionLength = document.getElementById("sessionLength");
const alarmStatus = document.getElementById("alarmStatus");
const themeStatus = document.getElementById("themeStatus");

const audioUpload = document.getElementById("audioUpload");
const alarmAudio = document.getElementById("alarmAudio");
const volumeSlider = document.getElementById("volumeSlider");

const imageUpload = document.getElementById("imageUpload");
const videoUpload = document.getElementById("videoUpload");
const imageBg = document.getElementById("imageBg");
const videoBg = document.getElementById("videoBg");

const audioFileName = document.getElementById("audioFileName");
const imageFileName = document.getElementById("imageFileName");
const videoFileName = document.getElementById("videoFileName");

const progressRing = document.getElementById("progressRing");

const toast = document.getElementById("toast");
const toastTitle = document.getElementById("toastTitle");
const toastMessage = document.getElementById("toastMessage");
const toastProgress = document.getElementById("toastProgress");

const premiumModal = document.getElementById("premiumModal");
const alarmOverlay = document.getElementById("alarmOverlay");

const ringRadius = 150;
const ringCircumference = 2 * Math.PI * ringRadius;

progressRing.style.strokeDasharray = ringCircumference;

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;

  return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
}

function updateRing() {
  const progress = remainingSeconds / totalSeconds;
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const offset = ringCircumference * (1 - clampedProgress);

  progressRing.style.strokeDashoffset = offset;
}

function updateDisplay() {
  const formatted = formatTime(remainingSeconds);

  timeDisplay.textContent = formatted;
  sessionLength.textContent = formatTime(totalSeconds);

  if (isRunning) {
    document.title = formatted + " · WakeUp.io";
  } else {
    document.title = "WakeUp.io";
  }

  updateRing();
}

function startTimer() {
  if (isRunning) return;

  if (remainingSeconds <= 0) {
    remainingSeconds = totalSeconds;
  }

  isRunning = true;
  endTime = Date.now() + remainingSeconds * 1000;
  statusText.textContent = "Running";

  clearInterval(timerInterval);

  timerInterval = setInterval(function () {
    const millisecondsLeft = endTime - Date.now();
    remainingSeconds = millisecondsLeft / 1000;

    updateDisplay();

    if (millisecondsLeft <= 0) {
      finishTimer();
    }
  }, 200);

  updateDisplay();

  showToast("Timer started", "WakeUp.io is now counting down.", 3);
}

function pauseTimer() {
  if (!isRunning) {
    showToast("Timer is not running", "Start the timer first before pausing.", 3);
    return;
  }

  isRunning = false;
  clearInterval(timerInterval);

  remainingSeconds = Math.max(0, (endTime - Date.now()) / 1000);

  statusText.textContent = "Paused";
  document.title = "WakeUp.io";

  updateDisplay();

  showToast("Timer paused", "Your session has been paused.", 3);
}

function resetTimer() {
  isRunning = false;
  clearInterval(timerInterval);

  remainingSeconds = totalSeconds;
  statusText.textContent = "Ready";
  document.title = "WakeUp.io";

  updateDisplay();

  showToast("Timer reset", "Your timer is back to the start.", 3);
}

function finishTimer() {
  isRunning = false;
  clearInterval(timerInterval);

  remainingSeconds = 0;
  statusText.textContent = "Finished";
  document.title = "Timer Done · WakeUp.io";

  updateDisplay();
  playAlarm();
  showAlarmOverlay();

  showToast("Timer finished", "Your WakeUp.io session is complete.", 6);
}

function setTimer(minutes, seconds) {
  totalSeconds = Number(minutes) * 60 + Number(seconds);

  if (totalSeconds <= 0) {
    showToast("Invalid timer", "Timer must be longer than 0 seconds.", 4);
    return;
  }

  isRunning = false;
  clearInterval(timerInterval);

  remainingSeconds = totalSeconds;
  statusText.textContent = "Ready";

  updateDisplay();

  showToast("Timer set", "New timer length: " + formatTime(totalSeconds), 3);
}

function setCustomTimer() {
  const customMinutes = Number(document.getElementById("customMinutes").value) || 0;
  const customSeconds = Number(document.getElementById("customSeconds").value) || 0;

  if (customSeconds > 59) {
    showToast("Invalid seconds", "Seconds must be between 0 and 59.", 4);
    return;
  }

  setTimer(customMinutes, customSeconds);
}

function changeNumber(inputId, amount) {
  const input = document.getElementById(inputId);
  let value = Number(input.value) || 0;

  value += amount;

  if (inputId === "customSeconds") {
    value = Math.max(0, Math.min(59, value));
  } else {
    value = Math.max(0, value);
  }

  input.value = value;
}

function playAlarm() {
  if (!alarmAudio.src) {
    beepFallback();
    return;
  }

  alarmAudio.currentTime = 0;

  alarmAudio.play().catch(function () {
    beepFallback();
  });
}

function beepFallback() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = 880;
  gain.gain.value = 0.2;

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();

  setTimeout(function () {
    oscillator.stop();
    audioContext.close();
  }, 900);
}

function testSound() {
  playAlarm();
  showToast("Testing alarm", "Your alarm sound should be playing now.", 3);
}

audioUpload.addEventListener("change", function () {
  const file = audioUpload.files[0];

  if (!file) return;

  const audioURL = URL.createObjectURL(file);

  alarmAudio.src = audioURL;
  alarmStatus.textContent = file.name.length > 14 ? "Custom MP3" : file.name;
  audioFileName.textContent = file.name;

  showToast("Alarm uploaded", "Your custom MP3 alarm is ready.", 4);
});

volumeSlider.addEventListener("input", function () {
  alarmAudio.volume = volumeSlider.value;
});

imageUpload.addEventListener("change", function () {
  const file = imageUpload.files[0];

  if (!file) return;

  const imageURL = URL.createObjectURL(file);

  imageBg.style.backgroundImage = "url('" + imageURL + "')";
  videoBg.style.display = "none";
  videoBg.src = "";

  imageFileName.textContent = file.name;

  showToast("Wallpaper applied", "Your custom image background is active.", 4);
});

videoUpload.addEventListener("change", function () {
  const file = videoUpload.files[0];

  if (!file) return;

  const videoURL = URL.createObjectURL(file);

  videoBg.src = videoURL;
  videoBg.style.display = "block";
  videoFileName.textContent = file.name;

  videoBg.play().then(function () {
    showToast("Live wallpaper applied", "Your MP4 background is now active.", 4);
  }).catch(function () {
    showToast("Video loaded", "The MP4 was added, but your browser blocked autoplay.", 5);
  });
});

function clearBackground() {
  imageBg.style.backgroundImage =
    "radial-gradient(circle at 20% 10%, color-mix(in srgb, var(--blue) 35%, transparent), transparent 30%), radial-gradient(circle at 85% 15%, color-mix(in srgb, var(--gold) 24%, transparent), transparent 26%), radial-gradient(circle at 60% 90%, color-mix(in srgb, var(--purple) 28%, transparent), transparent 30%), linear-gradient(135deg, var(--bg), #020617 55%, var(--bg))";

  videoBg.src = "";
  videoBg.style.display = "none";

  imageFileName.textContent = "No image selected";
  videoFileName.textContent = "No video selected";

  showToast("Background cleared", "The default WakeUp.io background is active.", 4);
}

function openSite(url) {
  window.open(url, "_blank");
}

function clearThemeClasses() {
  document.body.classList.remove(
    "theme-default",
    "theme-neon",
    "theme-purple",
    "theme-ocean",
    "theme-sunset"
  );
}

function setTheme(themeName) {
  clearThemeClasses();

  if (themeName === "default") {
    document.body.classList.add("theme-default");
    themeStatus.textContent = "WakeUp Dark";

    showToast(
      "WakeUp Dark applied",
      "The free premium-looking default theme is now active.",
      4
    );
  }

  saveTheme(themeName);
}

function lockedTheme(themeName) {
  if (!isPremium) {
    openPremiumMenu();

    showToast(
      "Premium theme locked",
      "Unlock demo premium to preview this theme.",
      4
    );

    return;
  }

  applyPremiumTheme(themeName);
}

function applyPremiumTheme(themeName) {
  clearThemeClasses();

  if (themeName === "neon") {
    document.body.classList.add("theme-neon");
    themeStatus.textContent = "Neon Focus";
    saveTheme("neon");
    showToast("Neon Focus applied", "Your premium neon theme is active.", 4);
  }

  if (themeName === "purple") {
    document.body.classList.add("theme-purple");
    themeStatus.textContent = "Purple Studio";
    saveTheme("purple");
    showToast("Purple Studio applied", "Your premium purple theme is active.", 4);
  }

  if (themeName === "ocean") {
    document.body.classList.add("theme-ocean");
    themeStatus.textContent = "Ocean Dev";
    saveTheme("ocean");
    showToast("Ocean Dev applied", "Your premium ocean theme is active.", 4);
  }

  if (themeName === "sunset") {
    document.body.classList.add("theme-sunset");
    themeStatus.textContent = "Sunset Gold";
    saveTheme("sunset");
    showToast("Sunset Gold applied", "Your premium sunset theme is active.", 4);
  }
}

function saveTheme(themeName) {
  localStorage.setItem("wakeupTheme", themeName);
}

function loadTheme() {
  const savedTheme = localStorage.getItem("wakeupTheme");
  const savedPremium = localStorage.getItem("wakeupPremium");

  if (savedPremium === "true") {
    isPremium = true;
    updatePremiumButtons();
  }

  if (!savedTheme || savedTheme === "default") {
    setTheme("default");
    return;
  }

  if (isPremium) {
    applyPremiumTheme(savedTheme);
  } else {
    setTheme("default");
  }
}

function showToast(title, message, seconds = 4) {
  clearTimeout(toastTimeout);

  toastTitle.textContent = title;
  toastMessage.textContent = message;

  toast.classList.add("show");

  toastProgress.style.transition = "none";
  toastProgress.style.width = "100%";

  setTimeout(function () {
    toastProgress.style.transition = "width " + seconds + "s linear";
    toastProgress.style.width = "0%";
  }, 50);

  toastTimeout = setTimeout(function () {
    hideToast();
  }, seconds * 1000);
}

function hideToast() {
  toast.classList.remove("show");
}

function openPremiumMenu() {
  premiumModal.classList.add("show");
}

function closePremiumMenu() {
  premiumModal.classList.remove("show");
}

function fakeStripeCheckout() {
  showToast(
    "Stripe demo",
    "Real Stripe needs a backend. For now, use Demo Unlock Premium to test the app.",
    5
  );
}

function demoUnlockPremium() {
  isPremium = true;
  localStorage.setItem("wakeupPremium", "true");

  closePremiumMenu();
  updatePremiumButtons();

  showToast(
    "Premium unlocked",
    "Demo premium is now active. Premium themes are unlocked.",
    5
  );
}

function updatePremiumButtons() {
  const lockedButtons = document.querySelectorAll(".locked");

  lockedButtons.forEach(function (button) {
    button.classList.add("unlocked");

    const span = button.querySelector("span");
    if (span) {
      span.textContent = "Unlocked";
    }
  });

  const demoButton = document.querySelector(".demoUnlockBtn");
  if (demoButton) {
    demoButton.classList.add("activePremium");
    demoButton.textContent = "Premium Demo Active";
  }
}

function showAlarmOverlay() {
  alarmOverlay.classList.add("show");
}

function hideAlarmOverlay() {
  alarmOverlay.classList.remove("show");
}

premiumModal.addEventListener("click", function (event) {
  if (event.target === premiumModal) {
    closePremiumMenu();
  }
});

updateDisplay();
alarmAudio.volume = 0.8;
loadTheme();