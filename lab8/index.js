const EMOJI_POOL = [
    ['🐶','Пес'],['🐱','Кіт'],['🐭','Миша'],['🐸','Жаба'],['🦊','Лис'],
    ['🐧','Пінгвін'],['🦋','Метелик'],['🐙','Восьминіг'],['🦄','Єдиноріг'],['🐉','Дракон'],
    ['🍕','Піца'],['🍣','Суші'],['🍦','Морозиво'],['🍩','Пончик'],['🌮','Тако'],
    ['🚀','Ракета'],['🛸','НЛО'],['🌈','Веселка'],['⚡','Блискавка'],['🎯','Мішень'],
    ['🎸','Гітара'],['🎹','Піаніно'],['🎺','Труба'],['🎻','Скрипка'],['🥁','Барабан'],
    ['🌺','Квітка'],['🌴','Пальма'],['🍄','Гриб'],['🌵','Кактус'],['🌊','Хвиля'],
    ['💎','Діамант'],['🔮','Куля'],['🗝️','Ключ'],['⚓','Якір'],['🧲','Магніт'],
    ['🎃','Гарбуз'],['👾','Монстр'],['🤖','Робот'],['👻','Привид'],['🧸','Ведмідь'],
];

// ══════════════════════════════════════════════════════════
// PURE FUNCTIONS
// ══════════════════════════════════════════════════════════
const shuffle = arr => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};

const makeCards = (rows, cols) => {
    const pairs = (rows * cols) / 2;
    const picked = shuffle(EMOJI_POOL).slice(0, pairs);
    const doubled = picked.flatMap((e, i) => [
        { id: i * 2,     pairId: i, emoji: e[0], label: e[1] },
        { id: i * 2 + 1, pairId: i, emoji: e[0], label: e[1] },
    ]);
    return shuffle(doubled);
};

const makePlayerState = (names, count) =>
    Array.from({ length: count }, (_, i) => ({
        name: names[i] || `Гравець ${i + 1}`,
        moves: 0,
        matched: 0,
        time: 0,
    }));

const makeRoundResult = (players, winner) => ({
    players: players.map(p => ({ ...p })),
    winner,
});

const checkPair = (cards, a, b) =>
    cards[a].pairId === cards[b].pairId;

const applyMatch = (cards, a, b) =>
    cards.map((c, i) => (i === a || i === b) ? { ...c, matched: true } : c);

const isAllMatched = cards => cards.every(c => c.matched);

const formatTime = s => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
};

const getRoundWinner = (players) => {
    if (players.length === 1) return players[0].name;
    const sorted = [...players].sort((a, b) => {
        if (b.matched !== a.matched) return b.matched - a.matched;
        if (a.moves !== b.moves) return a.moves - b.moves;
        return a.time - b.time;
    });
    return sorted[0].matched === sorted[1].matched &&
    sorted[0].moves  === sorted[1].moves  &&
    sorted[0].time   === sorted[1].time
        ? 'Нічия!'
        : sorted[0].name;
};

const getTournamentWinner = roundResults => {
    const tally = {};
    roundResults.forEach(r => {
        tally[r.winner] = (tally[r.winner] || 0) + 1;
    });
    let best = null, max = 0;
    Object.entries(tally).forEach(([name, wins]) => {
        if (wins > max) { max = wins; best = name; }
    });
    return best;
};

// ══════════════════════════════════════════════════════════
// STATE
// ══════════════════════════════════════════════════════════
let cfg = {};
let game = {};

const DEFAULT_CFG = {
    playerCount: 1,
    names: ['Гравець 1', 'Гравець 2'],
    rows: 4,
    cols: 4,
    timerSec: 180,
    rounds: 1,
};

// ══════════════════════════════════════════════════════════
// DOM REFS
// ══════════════════════════════════════════════════════════
const $  = id => document.getElementById(id);
const screens = { settings: $('screenSettings'), game: $('screenGame'), win: $('screenWin') };

const showScreen = name => {
    Object.entries(screens).forEach(([k, el]) => el.classList.toggle('active', k === name));
};

// ══════════════════════════════════════════════════════════
// TIMER
// ══════════════════════════════════════════════════════════
let timerInterval = null;

const startTimer = () => {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (game.paused) return;
        game.timeLeft--;
        game.players[game.currentPlayer].time++;
        renderTimer();
        if (game.timeLeft <= 0) {
            clearInterval(timerInterval);
            endRound(true);
        }
    }, 1000);
};

const stopTimer = () => clearInterval(timerInterval);

const renderTimer = () => {
    const el = $('statTimer');
    el.textContent = formatTime(game.timeLeft);
    el.classList.toggle('urgent', game.timeLeft <= 15);
};

// ══════════════════════════════════════════════════════════
// RENDER
// ══════════════════════════════════════════════════════════
const renderPlayerTabs = () => {
    const tabs = $('playerTabs');
    tabs.innerHTML = game.players
        .map((p, i) => `
      <div class="player-tab ${i === game.currentPlayer ? 'active' : ''}">
        ${p.name}
        <span style="font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--accent3);margin-left:6px">
          ${p.matched/2}🃏 ${p.moves}ходів
        </span>
      </div>`)
        .join('');
};

const renderRoundInfo = () => {
    $('roundInfo').textContent =
        `Раунд ${game.currentRound} / ${cfg.rounds}`;
};

const renderMoves = () => {
    $('statMoves').textContent =
        `${game.players[game.currentPlayer].moves} ходів`;
};

const renderBoard = () => {
    const board = $('board');
    const cardW = Math.min(Math.floor((Math.min(window.innerWidth - 32, 860) - (cfg.cols - 1) * 12) / cfg.cols), 130);
    board.style.gridTemplateColumns = `repeat(${cfg.cols}, ${cardW}px)`;

    board.innerHTML = game.cards.map((card, idx) => {
        const state = card.matched ? 'matched' :
            game.flipped.includes(idx) ? 'flipped' : '';
        return `
      <div class="card-wrap">
        <div class="card ${state}" data-idx="${idx}">
          <div class="card-face card-back"></div>
          <div class="card-face card-front">
            ${card.emoji}
            <span class="card-label">${card.label}</span>
          </div>
        </div>
      </div>`;
    }).join('');

    board.querySelectorAll('.card').forEach(el => {
        el.addEventListener('click', () => onCardClick(Number(el.dataset.idx)));
    });
};

// ══════════════════════════════════════════════════════════
// GAME LOGIC
// ══════════════════════════════════════════════════════════
const initRound = () => {
    game.cards   = makeCards(cfg.rows, cfg.cols);
    game.flipped = [];
    game.locked  = false;
    game.paused  = false;
    game.timeLeft = cfg.timerSec;

    // reset per-round player stats
    game.players = game.players.map(p => ({ ...p, moves: 0, matched: 0, time: 0 }));
    if (cfg.playerCount === 2) game.currentPlayer = 0;

    renderBoard();
    renderPlayerTabs();
    renderRoundInfo();
    renderMoves();
    renderTimer();
    startTimer();
};

const initGame = () => {
    game = {
        cards: [],
        flipped: [],
        locked: false,
        paused: false,
        currentPlayer: 0,
        currentRound: 1,
        timeLeft: cfg.timerSec,
        players: makePlayerState(cfg.names, cfg.playerCount),
        roundHistory: [],
    };
    showScreen('game');
    initRound();
};

const onCardClick = idx => {
    const card = game.cards[idx];
    if (game.locked || game.paused) return;
    if (card.matched) return;
    if (game.flipped.includes(idx)) return;
    if (game.flipped.length >= 2) return;

    // flip
    game.flipped = [...game.flipped, idx];
    const cardEl = $('board').querySelector(`[data-idx="${idx}"]`);
    cardEl.classList.add('flipped');

    if (game.flipped.length === 2) {
        game.locked = true;
        game.players[game.currentPlayer].moves++;
        renderMoves();

        const [a, b] = game.flipped;
        if (checkPair(game.cards, a, b)) {
            // match
            game.cards = applyMatch(game.cards, a, b);
            game.players[game.currentPlayer].matched += 2;
            game.flipped = [];
            game.locked = false;

            // animate matched
            [$('board').querySelector(`[data-idx="${a}"]`),
                $('board').querySelector(`[data-idx="${b}"]`)]
                .forEach(el => el.classList.add('matched'));

            renderPlayerTabs();

            if (isAllMatched(game.cards)) {
                stopTimer();
                setTimeout(() => endRound(false), 500);
            }
        } else {
            // no match
            setTimeout(() => {
                [$('board').querySelector(`[data-idx="${a}"]`),
                    $('board').querySelector(`[data-idx="${b}"]`)]
                    .forEach(el => { el.classList.add('wrong'); });

                setTimeout(() => {
                    [$('board').querySelector(`[data-idx="${a}"]`),
                        $('board').querySelector(`[data-idx="${b}"]`)]
                        .forEach(el => { el.classList.remove('flipped','wrong'); });

                    game.flipped = [];
                    game.locked  = false;

                    // switch player in 2-player mode
                    if (cfg.playerCount === 2) {
                        game.currentPlayer = 1 - game.currentPlayer;
                        renderPlayerTabs();
                        renderMoves();
                        showTurnOverlay();
                    }
                }, 400);
            }, 700);
        }
    }
};

const showTurnOverlay = () => {
    game.paused = true;
    const name = game.players[game.currentPlayer].name;
    $('overlayTitle').textContent = `Хід ${name}!`;
    $('overlayBody').textContent  = 'Готові? Натисніть кнопку, щоб продовжити.';
    $('overlay').classList.remove('hidden');
};

$('overlayBtn').addEventListener('click', () => {
    $('overlay').classList.add('hidden');
    game.paused = false;
});

const endRound = (timedOut) => {
    stopTimer();
    const winner = getRoundWinner(game.players);
    game.roundHistory.push(makeRoundResult(game.players, winner));

    if (game.currentRound >= cfg.rounds) {
        showWin();
    } else {
        game.currentRound++;
        showRoundOverlay(winner, timedOut);
    }
};

const showRoundOverlay = (winner, timedOut) => {
    game.paused = true;
    $('overlayTitle').textContent = timedOut ? '⏰ Час вийшов!' : `✅ Раунд завершено!`;
    $('overlayBody').textContent  = `Переможець раунду: ${winner}. Натисніть, щоб розпочати наступний.`;
    $('overlay').classList.remove('hidden');
    $('overlayBtn').onclick = () => {
        $('overlay').classList.add('hidden');
        $('overlayBtn').onclick = () => {
            $('overlay').classList.add('hidden');
            game.paused = false;
        };
        initRound();
    };
};

const showWin = () => {
    showScreen('win');
    const overall = cfg.rounds === 1
        ? game.roundHistory[0].winner
        : getTournamentWinner(game.roundHistory.map(r => r));

    $('winnerName').textContent = `🏆 ${overall}`;

    $('roundResults').innerHTML = game.roundHistory.map((r, i) => `
    <div class="round-result-row">
      <span class="rnd-label">Раунд ${i + 1}</span>
      <span class="rnd-winner">${r.winner}</span>
      <span class="rnd-stats">
        ${r.players.map(p => `${p.name}: ${p.matched/2}🃏 ${p.moves}ходів ${formatTime(p.time)}`).join(' | ')}
      </span>
    </div>`).join('');
};

// ══════════════════════════════════════════════════════════
// SETTINGS UI
// ══════════════════════════════════════════════════════════
const readSettings = () => ({
    playerCount: Number(document.querySelector('input[name="players"]:checked').value),
    names: [$('name1').value.trim() || 'Гравець 1', $('name2').value.trim() || 'Гравець 2'],
    rows: Number($('rows').value),
    cols: Number($('cols').value),
    timerSec: Number(document.querySelector('input[name="diff"]:checked').value),
    rounds: Math.max(1, Number($('rounds').value)),
});

const applyDefault = () => {
    document.querySelector('#p1').checked = true;
    $('name1').value = '';
    $('name2').value = '';
    $('name2').disabled = true;
    $('name2').style.opacity = '0.4';
    $('rows').value = '4';
    $('cols').value = '4';
    document.querySelector('#easy').checked = true;
    $('rounds').value = '1';
};

document.querySelectorAll('input[name="players"]').forEach(r => {
    r.addEventListener('change', () => {
        const two = r.value === '2';
        $('name2').disabled = !two;
        $('name2').style.opacity = two ? '1' : '0.4';
    });
});

$('btnReset').addEventListener('click', applyDefault);

$('btnStart').addEventListener('click', () => {
    cfg = readSettings();
    // ensure even number of cards
    if ((cfg.rows * cfg.cols) % 2 !== 0) cfg.cols += 1;
    initGame();
});

$('btnRestart').addEventListener('click', () => {
    stopTimer();
    game.currentRound = 1;
    game.roundHistory = [];
    initRound();
});

$('btnNewGame').addEventListener('click', () => {
    stopTimer();
    showScreen('settings');
});

$('btnPlayAgain').addEventListener('click', () => {
    stopTimer();
    game.currentRound = 1;
    game.roundHistory = [];
    game.players = makePlayerState(cfg.names, cfg.playerCount);
    showScreen('game');
    initRound();
});

// Init
applyDefault();