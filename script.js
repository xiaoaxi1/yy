// ==================== 词汇数据库 ====================

// 易混淆词对（用于消消乐游戏）
const wordPairs = [
    {
        words: ['affect', 'effect'],
        contexts: [
            { word: 'affect', text: 'Climate change will greatly ______ agriculture.', explanation: 'affect: v. 影响，作用于' },
            { word: 'effect', text: 'The new policy will take ______ next month.', explanation: 'effect: n. 效果；常见搭配：take effect(生效)' }
        ]
    },
    {
        words: ['adapt', 'adopt'],
        contexts: [
            { word: 'adapt', text: 'Students need to ______ to new environments quickly.', explanation: 'adapt: v. 适应；常见搭配：adapt to' },
            { word: 'adopt', text: 'The committee decided to ______ a flexible approach.', explanation: 'adopt: v. 采用，采纳' }
        ]
    },
    {
        words: ['economic', 'economical'],
        contexts: [
            { word: 'economic', text: 'The country faces serious ______ challenges.', explanation: 'economic: adj. 经济的，经济学的' },
            { word: 'economical', text: 'LED bulbs are more ______ in the long run.', explanation: 'economical: adj. 节约的，经济实惠的' }
        ]
    },
    {
        words: ['considerable', 'considerate'],
        contexts: [
            { word: 'considerable', text: 'There has been ______ progress in research.', explanation: 'considerable: adj. 相当大的，重要的' },
            { word: 'considerate', text: 'It was ______ of you to help me.', explanation: 'considerate: adj. 体贴的，考虑周到的' }
        ]
    },
    {
        words: ['comprehensive', 'comprehensible'],
        contexts: [
            { word: 'comprehensive', text: 'The book provides a ______ introduction.', explanation: 'comprehensive: adj. 全面的，综合的' },
            { word: 'comprehensible', text: 'The theory was made more ______ to students.', explanation: 'comprehensible: adj. 可理解的，易懂的' }
        ]
    }
];

// 词汇题库（用于无限挑战）
const vocabularyBank = [
    { word: 'book', sentence: 'People usually ______ flights online.', options: ['book', 'order', 'buy', 'arrange'], explanation: 'book: v. 预订；常见搭配：book a ticket/flight' },
    { word: 'address', sentence: 'The principal will ______ students at the ceremony.', options: ['address', 'speak', 'talk', 'tell'], explanation: 'address: v. 向...讲话，演说' },
    { word: 'run', sentence: 'She decided to ______ for class president.', options: ['run', 'compete', 'apply', 'campaign'], explanation: 'run: v. 竞选；常见搭配：run for president' },
    { word: 'present', sentence: 'The disease was ______ in 50% of subjects.', options: ['present', 'existing', 'appearing', 'found'], explanation: 'present: adj. 存在的，出现的' },
    { word: 'note', sentence: 'The report failed to ______ the risks.', options: ['note', 'notice', 'record', 'mention'], explanation: 'note: v. 注意到，指出' },
    { word: 'bridge', sentence: 'This course aims to ______ the gap.', options: ['bridge', 'connect', 'link', 'fill'], explanation: 'bridge: v. 弥合；常见搭配：bridge the gap' },
    { word: 'fine', sentence: 'Drivers will be ______ up to $200.', options: ['fined', 'charged', 'punished', 'paid'], explanation: 'fine: v. 罚款；be fined for...' },
    { word: 'mean', sentence: 'This discovery could ______ a breakthrough.', options: ['mean', 'show', 'indicate', 'represent'], explanation: 'mean: v. 意味着' },
    { word: 'compromise', sentence: 'Both parties must ______ to reach agreement.', options: ['compromise', 'negotiate', 'concede', 'yield'], explanation: 'compromise: v. 妥协，折中' },
    { word: 'undermine', sentence: 'Lack of sleep can ______ your immune system.', options: ['undermine', 'weaken', 'damage', 'harm'], explanation: 'undermine: v. 逐渐削弱，破坏' },
    { word: 'facilitate', sentence: 'Technology helps ______ communication.', options: ['facilitate', 'ease', 'help', 'improve'], explanation: 'facilitate: v. 促进，使便利' },
    { word: 'discriminate', sentence: 'It is illegal to ______ against employees.', options: ['discriminate', 'distinguish', 'differentiate', 'separate'], explanation: 'discriminate: v. 歧视；discriminate against' }
];

// ==================== 游戏状态 ====================
let currentGame = null;
let matchState = {
    score: 0,
    currentRound: [],
    selectedTiles: [],
    matchedPairs: [],
    mistakes: [],
    timer: 0,
    timerEnabled: false,
    timerInterval: null
};

let challengeState = {
    score: 0,
    level: 'basic',
    currentQuestion: null,
    recentWords: [],
    mistakes: []
};

// ==================== 通用函数 ====================
function switchScreen(from, to) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(to).classList.add('active');
}

function selectGame(game) {
    currentGame = game;
    if (game === 'match') {
        switchScreen('game-select-screen', 'match-game-screen');
        initMatchGame();
    } else if (game === 'challenge') {
        switchScreen('game-select-screen', 'challenge-game-screen');
        initChallengeGame();
    }
}

function backToSelect() {
    if (matchState.timerInterval) {
        clearInterval(matchState.timerInterval);
    }
    switchScreen(currentGame === 'match' ? 'match-game-screen' : 'challenge-game-screen', 'game-select-screen');
    currentGame = null;
}

// ==================== 游戏1：消消乐 ====================
function initMatchGame() {
    matchState = {
        score: 0,
        currentRound: [],
        selectedTiles: [],
        matchedPairs: [],
        mistakes: [],
        timer: 0,
        timerEnabled: false,
        timerInterval: null
    };
    updateMatchUI();
    generateMatchRound();
}

function generateMatchRound() {
    // 随机选择3组词对
    const selectedPairs = [];
    const usedIndices = new Set();
    
    while (selectedPairs.length < 3 && selectedPairs.length < wordPairs.length) {
        const idx = Math.floor(Math.random() * wordPairs.length);
        if (!usedIndices.has(idx)) {
            usedIndices.add(idx);
            selectedPairs.push(wordPairs[idx]);
        }
    }
    
    // 生成方块数据
    const tiles = [];
    selectedPairs.forEach(pair => {
        pair.contexts.forEach(ctx => {
            tiles.push({
                type: 'word',
                content: ctx.word,
                correctMatch: ctx.word,
                explanation: ctx.explanation
            });
            tiles.push({
                type: 'context',
                content: ctx.text,
                correctMatch: ctx.word,
                explanation: ctx.explanation
            });
        });
    });
    
    // 打乱顺序
    matchState.currentRound = tiles.sort(() => Math.random() - 0.5);
    matchState.selectedTiles = [];
    renderMatchBoard();
}

function renderMatchBoard() {
    const board = document.getElementById('match-board');
    board.innerHTML = '';
    
    matchState.currentRound.forEach((tile, index) => {
        const tileDiv = document.createElement('div');
        tileDiv.className = `match-tile ${tile.type}`;
        tileDiv.textContent = tile.content;
        tileDiv.dataset.index = index;
        
        // 检查是否已匹配
        if (matchState.matchedPairs.includes(tile.correctMatch)) {
            tileDiv.classList.add('matched');
        } else {
            tileDiv.onclick = () => selectMatchTile(index);
        }
        
        board.appendChild(tileDiv);
    });
    
    hideFeedback();
}

function selectMatchTile(index) {
    const tile = matchState.currentRound[index];
    
    // 如果已经选中，取消选中
    if (matchState.selectedTiles.includes(index)) {
        matchState.selectedTiles = matchState.selectedTiles.filter(i => i !== index);
        document.querySelector(`[data-index="${index}"]`).classList.remove('selected');
        return;
    }
    
    // 如果已选2个，先取消之前的选择
    if (matchState.selectedTiles.length >= 2) {
        matchState.selectedTiles.forEach(i => {
            document.querySelector(`[data-index="${i}"]`).classList.remove('selected');
        });
        matchState.selectedTiles = [];
    }
    
    // 添加当前选择
    matchState.selectedTiles.push(index);
    document.querySelector(`[data-index="${index}"]`).classList.add('selected');
    
    // 如果选了2个，检查匹配
    if (matchState.selectedTiles.length === 2) {
        setTimeout(() => checkMatch(), 500);
    }
}

function checkMatch() {
    const [idx1, idx2] = matchState.selectedTiles;
    const tile1 = matchState.currentRound[idx1];
    const tile2 = matchState.currentRound[idx2];
    
    // 检查是否一个是单词，一个是语境，且匹配
    const isMatch = (tile1.type === 'word' && tile2.type === 'context' && tile1.correctMatch === tile2.correctMatch) ||
                    (tile1.type === 'context' && tile2.type === 'word' && tile1.correctMatch === tile2.correctMatch);
    
    if (isMatch) {
        // 匹配成功
        matchState.matchedPairs.push(tile1.correctMatch);
        matchState.score += 10;
        document.querySelectorAll('.match-tile.selected').forEach(t => t.classList.add('matched'));
        showMatchFeedback(true, tile1.explanation);
        
        // 检查是否全部匹配完成
        if (matchState.matchedPairs.length >= 3) {
            setTimeout(() => {
                showCompletionMessage();
            }, 1500);
        }
    } else {
        // 匹配错误
        document.querySelectorAll('.match-tile.selected').forEach(t => {
            t.classList.add('wrong');
            setTimeout(() => t.classList.remove('wrong'), 500);
        });
        const explanation = `${tile1.type === 'word' ? tile1.explanation : tile2.explanation}`;
        showMatchFeedback(false, explanation);
        matchState.mistakes.push({ tile1: tile1.content, tile2: tile2.content });
    }
    
    matchState.selectedTiles = [];
    setTimeout(() => {
        document.querySelectorAll('.match-tile.selected').forEach(t => t.classList.remove('selected'));
    }, 600);
    
    updateMatchUI();
}

function showMatchFeedback(isCorrect, explanation) {
    const feedback = document.getElementById('match-feedback');
    feedback.className = 'match-feedback show ' + (isCorrect ? 'correct' : 'incorrect');
    feedback.innerHTML = isCorrect 
        ? `<strong>✓ 匹配正确！</strong><p>${explanation}</p>`
        : `<strong>✗ 匹配错误</strong><p>${explanation}</p>`;
}

function hideFeedback() {
    document.getElementById('match-feedback').classList.remove('show');
}

function showCompletionMessage() {
    const feedback = document.getElementById('match-feedback');
    feedback.className = 'match-feedback show correct';
    feedback.innerHTML = '<strong>🎉 恭喜通关！</strong><p>点击"下一关"继续挑战</p>';
}

function nextMatchRound() {
    matchState.matchedPairs = [];
    generateMatchRound();
    updateMatchUI();
}

function toggleTimer() {
    matchState.timerEnabled = !matchState.timerEnabled;
    const btn = document.getElementById('timer-btn-text');
    
    if (matchState.timerEnabled) {
        btn.textContent = '关闭计时';
        matchState.timer = 0;
        matchState.timerInterval = setInterval(() => {
            matchState.timer++;
            updateMatchUI();
        }, 1000);
    } else {
        btn.textContent = '开启计时';
        if (matchState.timerInterval) {
            clearInterval(matchState.timerInterval);
            matchState.timerInterval = null;
        }
    }
}

function updateMatchUI() {
    document.getElementById('match-score').textContent = `得分: ${matchState.score}`;
    document.getElementById('match-timer').textContent = matchState.timerEnabled 
        ? `时间: ${matchState.timer}s` 
        : '时间: 0s';
}

// ==================== 游戏2：无限挑战 ====================
function initChallengeGame() {
    challengeState = {
        score: 0,
        level: 'basic',
        currentQuestion: null,
        recentWords: [],
        mistakes: []
    };
    updateChallengeUI();
    loadNextQuestion();
}

function loadNextQuestion() {
    // 避免短时间内重复出题
    let availableQuestions = vocabularyBank.filter(q => 
        !challengeState.recentWords.includes(q.word)
    );
    
    if (availableQuestions.length < 3) {
        challengeState.recentWords = [];
        availableQuestions = vocabularyBank;
    }
    
    // 根据难度调整题目范围
    if (challengeState.score < 5) {
        // 基础级：前8题
        availableQuestions = availableQuestions.slice(0, 8);
    } else {
        // 进阶级：所有题
        challengeState.level = 'advanced';
    }
    
    // 随机选择一题
    const question = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
    challengeState.currentQuestion = question;
    challengeState.recentWords.push(question.word);
    
    // 保持最近记录不超过5题
    if (challengeState.recentWords.length > 5) {
        challengeState.recentWords.shift();
    }
    
    renderChallengeQuestion();
}

function renderChallengeQuestion() {
    const question = challengeState.currentQuestion;
    document.getElementById('question-text').textContent = question.sentence;
    
    const optionsContainer = document.getElementById('challenge-options');
    optionsContainer.innerHTML = '';
    
    // 打乱选项顺序
    const shuffledOptions = [...question.options].sort(() => Math.random() - 0.5);
    
    shuffledOptions.forEach(option => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'challenge-option';
        optionDiv.textContent = option;
        optionDiv.onclick = () => selectChallengeOption(option);
        optionsContainer.appendChild(optionDiv);
    });
    
    hideChallengeFeedback();
}

function selectChallengeOption(selectedOption) {
    const question = challengeState.currentQuestion;
    const isCorrect = selectedOption === question.word;
    
    // 禁用所有选项
    document.querySelectorAll('.challenge-option').forEach(opt => {
        opt.style.pointerEvents = 'none';
        if (opt.textContent === question.word) {
            opt.classList.add('correct');
        } else if (opt.textContent === selectedOption && !isCorrect) {
            opt.classList.add('incorrect');
        }
    });
    
    if (isCorrect) {
        challengeState.score++;
        showChallengeFeedback(true, question.explanation);
        
        // 检查是否需要显示总结
        if (challengeState.score % 5 === 0) {
            setTimeout(() => showSummary(), 2000);
        } else {
            setTimeout(() => loadNextQuestion(), 2000);
        }
    } else {
        challengeState.score = 0;  // 错误后重置连对次数
        challengeState.level = 'basic';
        challengeState.mistakes.push({
            word: question.word,
            sentence: question.sentence,
            explanation: question.explanation
        });
        showChallengeFeedback(false, question.explanation);
        setTimeout(() => loadNextQuestion(), 3000);
    }
    
    updateChallengeUI();
}

function showChallengeFeedback(isCorrect, explanation) {
    const feedback = document.getElementById('challenge-feedback');
    feedback.className = 'challenge-feedback show';
    feedback.innerHTML = isCorrect
        ? `<div class="feedback-correct">✓ 答对了！</div><div class="feedback-explanation">${explanation}</div>`
        : `<div class="feedback-incorrect">✗ 答错了</div><div class="feedback-explanation">${explanation}</div>`;
}

function hideChallengeFeedback() {
    document.getElementById('challenge-feedback').classList.remove('show');
}

function showSummary() {
    const summaryDiv = document.getElementById('challenge-summary');
    const contentDiv = document.getElementById('summary-content');
    
    // 获取最近5题的单词
    const recentQuestions = vocabularyBank.filter(q => 
        challengeState.recentWords.includes(q.word)
    ).slice(-5);
    
    let summaryHTML = '';
    recentQuestions.forEach(q => {
        summaryHTML += `
            <div class="summary-word">
                <strong>${q.word}</strong>
                <p>${q.explanation}</p>
            </div>
        `;
    });
    
    contentDiv.innerHTML = summaryHTML;
    summaryDiv.style.display = 'block';
}

function closeSummary() {
    document.getElementById('challenge-summary').style.display = 'none';
    loadNextQuestion();
}

function updateChallengeUI() {
    document.getElementById('challenge-score').textContent = `连对: ${challengeState.score}`;
    const levelText = challengeState.score < 5 ? '基础级' : '进阶级';
    document.getElementById('challenge-level').textContent = `难度: ${levelText}`;
}

// ==================== 反馈弹窗 ====================
function showFeedbackModal(icon, title, message) {
    const modal = document.getElementById('feedback-modal');
    document.getElementById('modal-icon').textContent = icon;
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-message').innerHTML = message;
    modal.classList.add('show');
}

function closeFeedbackModal() {
    document.getElementById('feedback-modal').classList.remove('show');
}

// ==================== 页面初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('四级英语学习小游戏已加载！');
});
