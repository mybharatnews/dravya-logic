const colors = ['red', 'green', 'blue', 'yellow'];
let sequence = [];
let userSequence = [];
let level = 1;
let isPlaying = false;

const board = document.getElementById('game-board');
const statusText = document.getElementById('status-text');
const levelDisplay = document.getElementById('level-display');
const startBtn = document.getElementById('start-btn');

// યુઝર જ્યારે રંગ પર ક્લિક કરે ત્યારે
function handleClick(color) {
    if (!isPlaying) return;
    
    // અવાજ કે ચમક બતાવો
    flashColor(color);
    
    userSequence.push(color);
    let currentIndex = userSequence.length - 1;

    // ચેક કરો કે યુઝરે સાચો ક્રમ દબાવ્યો છે કે નહીં
    if (userSequence[currentIndex] !== sequence[currentIndex]) {
        // ખોટો જવાબ
        statusText.innerText = "❌ ખોટો ક્રમ! ફરી પ્રયત્ન કરો.";
        statusText.style.color = "#e74c3c";
        isPlaying = false;
        startBtn.style.display = "block";
        return;
    }

    // જો યુઝરે આખો ક્રમ સાચો દબાવી દીધો
    if (userSequence.length === sequence.length) {
        statusText.innerText = "✅ સાચો જવાબ! આગળનું લેવલ...";
        statusText.style.color = "#2ecc71";
        isPlaying = false;
        setTimeout(nextLevel, 1500); // 1.5 સેકન્ડ પછી આગળનું લેવલ
    }
}

// રંગને ચમકાવવાનું ફંક્શન
function flashColor(color) {
    const btn = document.querySelector(`.${color}`);
    btn.classList.add('active');
    setTimeout(() => btn.classList.remove('active'), 300);
}

// નવું લેવલ શરૂ કરવાનું ફંક્શન
function nextLevel() {
    userSequence = [];
    levelDisplay.innerText = level;
    statusText.innerText = "ક્રમ ધ્યાનથી જુઓ...";
    statusText.style.color = "#1a73e8";
    
    // નવો રેન્ડમ રંગ ઉમેરો
    const randomColor = colors[Math.floor(Math.random() * 4)];
    sequence.push(randomColor);
    
    playSequence();
}

// આખો ક્રમ બતાવવાનું ફંક્શન
function playSequence() {
    board.classList.add('disabled'); // યુઝર ક્લિક ન કરી શકે
    
    let i = 0;
    const interval = setInterval(() => {
        flashColor(sequence[i]);
        i++;
        if (i >= sequence.length) {
            clearInterval(interval);
            setTimeout(() => {
                board.classList.remove('disabled');
                statusText.innerText = "તમારો વારો...";
                isPlaying = true;
            }, 500); // ક્રમ પૂરો થયા પછી 0.5 સેકન્ડ પછી યુઝર રમી શકે
        }
    }, 800); // દરેક રંગ વચ્ચે 0.8 સેકન્ડનો સમય
}

// ગેમ શરૂ કરવાનું ફંક્શન
startBtn.addEventListener('click', () => {
    sequence = [];
    userSequence = [];
    level = 1;
    levelDisplay.innerText = level;
    startBtn.style.display = "none";
    nextLevel();
});