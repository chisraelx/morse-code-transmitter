const DICT = { 'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.', 'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-', 'Y': '-.--', 'Z': '--..', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', '0': '-----', ' ': '/' };

const input = document.getElementById('textInput');
const output = document.getElementById('output');
const playBtn = document.getElementById('playBtn');
const statusLabel = document.getElementById('statusLabel');

let audioCtx = null;
let isPlaying = false;
let timeoutId = null;

input.addEventListener('input', () => {
    const text = input.value.toUpperCase();
    const morse = text.split('').map(char => DICT[char] || '').join(' ');
    output.innerText = morse || '_';
});

function playTone(duration, time) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = 650;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    gain.gain.setValueAtTime(0.3, time);
    gain.gain.setValueAtTime(0, time + duration);
    osc.start(time);
    osc.stop(time + duration + 0.02);
}

function handleButtonClick() {
    if (isPlaying) {
        abortAudio();
    } else {
        playAudio();
    }
}

async function playAudio() {
    const text = input.value.toUpperCase();
    if (!text) return;

    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') await audioCtx.resume();

    isPlaying = true;
    playBtn.innerText = "Abort Comms";
    playBtn.classList.add('aborting');
    statusLabel.innerText = "TRANSMITTING...";
    statusLabel.style.color = "var(--hazard-orange)";

    let time = audioCtx.currentTime;
    const unit = 0.1;

    text.split('').forEach(char => {
        const code = DICT[char];
        if (code) {
            code.split('').forEach(sig => {
                if (sig === '.') {
                    playTone(unit, time);
                    time += unit * 2;
                } else if (sig === '-') {
                    playTone(unit * 3, time);
                    time += unit * 4;
                }
            });
            time += unit * 2;
        }
    });

    const waitTime = (time - audioCtx.currentTime) * 1000;
    timeoutId = setTimeout(resetUI, waitTime);
}

function abortAudio() {
    if (audioCtx) {
        audioCtx.close().then(() => {
            audioCtx = null; 
        });
    }
    clearTimeout(timeoutId);
    resetUI();
}

function resetUI() {
    isPlaying = false;
    playBtn.innerText = "Transmit";
    playBtn.classList.remove('aborting');
    statusLabel.innerText = "IDLE";
    statusLabel.style.color = "var(--mil-green)";
}