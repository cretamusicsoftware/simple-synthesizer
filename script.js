// Create AudioContext (required for all Web Audio apps)
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

// Store currently playing oscillator and gain
let currentOscillator = null;
let currentGain = null;

// Get UI elements
const waveformSelect = document.getElementById("waveform");
const attackControl = document.getElementById("attack");
const releaseControl = document.getElementById("release");

// Function to start playing a note
function playNote(frequency) {
  // Resume context (required by browsers)
  audioContext.resume();

  // Create oscillator (sound source)
  const oscillator = audioContext.createOscillator();

  // Create gain node (volume envelope)
  const gainNode = audioContext.createGain();

  // Set oscillator waveform type
  oscillator.type = waveformSelect.value;

  // Set pitch of the note
  oscillator.frequency.value = frequency;

  // Start volume at 0 (silent)
  gainNode.gain.value = 0;

  // Connect oscillator → gain → speakers
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  // Start oscillator immediately
  oscillator.start();

  // Apply ATTACK (fade in)
  const now = audioContext.currentTime;
  gainNode.gain.linearRampToValueAtTime(
    1,
    now + parseFloat(attackControl.value)
  );

  // Save references so we can stop later
  currentOscillator = oscillator;
  currentGain = gainNode;
}

// Function to stop playing the note
function stopNote() {
  if (!currentOscillator || !currentGain) return;

  const now = audioContext.currentTime;
  const releaseTime = parseFloat(releaseControl.value);

  // Apply RELEASE (fade out)
  currentGain.gain.linearRampToValueAtTime(0, now + releaseTime);

  // Stop oscillator after release completes
  currentOscillator.stop(now + releaseTime);

  currentOscillator = null;
  currentGain = null;
}

// Add mouse interaction to keys
document.querySelectorAll(".key").forEach(key => {
  const frequency = parseFloat(key.dataset.note);

  key.addEventListener("mousedown", () => {
    key.classList.add("active");
    playNote(frequency);
  });

  key.addEventListener("mouseup", () => {
    key.classList.remove("active");
    stopNote();
  });

  key.addEventListener("mouseleave", () => {
    key.classList.remove("active");
    stopNote();
  });
});
