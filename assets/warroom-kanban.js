(function () {
    const root = document.querySelector('[data-wr-root]');
    if (!root) return;

    const storageKey = 'warroom_kanban_v1';
    const columns = [
        { key: 'backlog', label: 'BACKLOG' },
        { key: 'progress', label: 'IN PROGRESS' },
        { key: 'blocked', label: 'BLOCKED' },
        { key: 'done', label: 'DONE' }
    ];
    const board = root.querySelector('[data-wr-board]');
    const modal = root.querySelector('[data-wr-modal]');
    const form = root.querySelector('[data-wr-form]');
    const timerDisplay = root.querySelector('[data-wr-timer]');
    const startButton = root.querySelector('[data-wr-start]');
    const resetButton = root.querySelector('[data-wr-reset]');
    const sessionLabel = root.querySelector('[data-wr-session-label]');
    const confidenceInput = root.querySelector('#wr-task-confidence');
    const confidencePreview = root.querySelector('[data-wr-confidence-preview]');
    const errorLine = root.querySelector('[data-wr-error]');
    const focusDuration = 25 * 60;
    let activeColumn = 'backlog';
    let secondsLeft = focusDuration;
    let timerId = null;
    let state = loadState();

    function formatDateInput(date) {
        return date.toISOString().slice(0, 10);
    }

    function addDays(days) {
        const date = new Date();
        date.setHours(12, 0, 0, 0);
        date.setDate(date.getDate() + days);
        return formatDateInput(date);
    }

    function sampleCards() {
        return [
            {
                id: cryptoId(),
                title: 'Ship Java notes',
                desc: 'Turn this week of OOP practice into clean study notes.',
                deadline: addDays(6),
                reversibility: 'cheap',
                blast: '1-2',
                confidence: 74,
                column: 'backlog',
                sessions: 0
            },
            {
                id: cryptoId(),
                title: 'Finish linked list drills',
                desc: 'Implement insert, delete, reverse, and traversal without notes.',
                deadline: addDays(3),
                reversibility: 'expensive',
                blast: '3+',
                confidence: 52,
                column: 'progress',
                sessions: 2
            },
            {
                id: cryptoId(),
                title: 'Recursion review',
                desc: 'Fix weak spots before trees and sorting compound the confusion.',
                deadline: addDays(1),
                reversibility: 'none',
                blast: '0',
                confidence: 35,
                column: 'blocked',
                sessions: 1
            }
        ];
    }

    function cryptoId() {
        if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
        return `wr-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    }

    function loadState() {
        try {
            const parsed = JSON.parse(localStorage.getItem(storageKey) || 'null');
            if (parsed && Array.isArray(parsed.cards)) {
                return {
                    cards: parsed.cards,
                    sessionsCompleted: Math.min(4, Number(parsed.sessionsCompleted) || 0)
                };
            }
        } catch (error) {
            localStorage.removeItem(storageKey);
        }
        return { cards: sampleCards(), sessionsCompleted: 0 };
    }

    function saveState() {
        localStorage.setItem(storageKey, JSON.stringify(state));
    }

    function deadlineMeta(deadline) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const target = new Date(`${deadline}T00:00:00`);
        const diff = Math.ceil((target - today) / 86400000);
        const dateText = target.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
        const countdown = diff < 0 ? `${Math.abs(diff)}d overdue` : diff === 0 ? 'today' : `${diff}d left`;
        const color = diff > 5 ? 'wr-green' : diff >= 2 ? 'wr-amber' : 'wr-red';
        const prefix = diff <= 1 ? '⚠ OVERDUE:' : 'DEADLINE:';
        return { text: `${prefix} ${dateText} — ${countdown}`, color };
    }

    function confidenceColor(confidence) {
        if (confidence >= 70) return 'wr-green';
        if (confidence >= 40) return 'wr-amber';
        return 'wr-red';
    }

    function render() {
        board.innerHTML = '';
        columns.forEach((column) => {
            const cards = state.cards.filter((card) => card.column === column.key);
            const columnEl = document.createElement('section');
            columnEl.className = 'wr-column';
            columnEl.innerHTML = `
                <div class="wr-column-head">
                    <div class="wr-column-title">// ${column.label} <span class="wr-count">${cards.length}</span></div>
                    <button class="wr-add" type="button" data-wr-add="${column.key}">[ + ADD ]</button>
                </div>
                <div class="wr-card-list"></div>
            `;
            const list = columnEl.querySelector('.wr-card-list');
            cards.forEach((card) => list.appendChild(renderCard(card)));
            board.appendChild(columnEl);
        });
        renderSessions();
        saveState();
    }

    function renderCard(card) {
        const deadline = deadlineMeta(card.deadline);
        const confClass = confidenceColor(Number(card.confidence));
        const cardEl = document.createElement('article');
        const leftAccent = Number(card.confidence) < 40 ? 'wr-low-conf' : card.blast === '3+' ? 'wr-blast-heavy' : '';
        cardEl.className = `wr-card ${leftAccent}`;
        cardEl.tabIndex = 0;
        cardEl.setAttribute('role', 'button');
        cardEl.setAttribute('data-wr-card', card.id);
        cardEl.innerHTML = `
            <h3 class="wr-card-title">${escapeHtml(card.title)}</h3>
            <p class="wr-card-desc">${escapeHtml(card.desc || 'No description logged.')}</p>
            <div class="wr-deadline ${deadline.color}">${deadline.text}</div>
            <div class="wr-flags">${renderFlags(card)}</div>
            <div class="wr-conf">
                <div class="wr-conf-head"><span>CONF</span><span>${Number(card.confidence)}%</span></div>
                <div class="wr-conf-track"><div class="wr-conf-fill ${confClass}" style="width: ${Number(card.confidence)}%"></div></div>
            </div>
            ${card.sessions > 0 ? `<p class="wr-card-sessions">// ${card.sessions} focus sessions logged</p>` : ''}
        `;
        return cardEl;
    }

    function renderFlags(card) {
        const flags = [];
        if (card.reversibility === 'cheap') flags.push('<span class="wr-flag wr-flag-purple">[REVERSIBLE]</span>');
        if (card.reversibility === 'expensive') flags.push('<span class="wr-flag wr-flag-red">[HIGH STAKES]</span>');
        if (card.blast !== '0') flags.push(`<span class="wr-flag wr-flag-amber">[BLAST:${card.blast}]</span>`);
        return flags.join('');
    }

    function escapeHtml(value) {
        return String(value)
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }

    function cycleCard(cardId) {
        const card = state.cards.find((item) => item.id === cardId);
        if (!card) return;
        const currentIndex = columns.findIndex((column) => column.key === card.column);
        card.column = columns[(currentIndex + 1) % columns.length].key;
        render();
    }

    function openModal(columnKey) {
        activeColumn = columnKey;
        form.reset();
        confidenceInput.value = 70;
        confidencePreview.textContent = '70%';
        root.querySelector('#wr-task-deadline').value = addDays(7);
        errorLine.textContent = '';
        modal.classList.add('wr-open');
        root.querySelector('#wr-task-name').focus();
    }

    function closeModal() {
        modal.classList.remove('wr-open');
    }

    function saveCard(event) {
        event.preventDefault();
        const data = new FormData(form);
        const title = String(data.get('title') || '').trim();
        const deadline = String(data.get('deadline') || '');
        if (!title || !deadline) {
            errorLine.textContent = '// missing required field';
            return;
        }
        state.cards.unshift({
            id: cryptoId(),
            title,
            desc: String(data.get('desc') || '').trim(),
            deadline,
            reversibility: String(data.get('reversibility') || 'none'),
            blast: String(data.get('blast') || '0'),
            confidence: Number(data.get('confidence') || 70),
            column: activeColumn,
            sessions: 0
        });
        closeModal();
        render();
    }

    function renderTimer() {
        const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
        const seconds = String(secondsLeft % 60).padStart(2, '0');
        timerDisplay.textContent = `${minutes}:${seconds}`;
    }

    function renderSessions() {
        root.querySelectorAll('[data-wr-dot]').forEach((dot, index) => {
            dot.classList.toggle('wr-filled', index < state.sessionsCompleted);
        });
        const currentSession = Math.min(4, state.sessionsCompleted + 1);
        sessionLabel.textContent = `// SESSION ${currentSession} OF 4`;
    }

    function startTimer() {
        if (timerId) return;
        startButton.textContent = '[ RUNNING ]';
        timerId = window.setInterval(() => {
            secondsLeft -= 1;
            if (secondsLeft <= 0) completeSession();
            renderTimer();
        }, 1000);
    }

    function resetTimer() {
        window.clearInterval(timerId);
        timerId = null;
        secondsLeft = focusDuration;
        state.sessionsCompleted = 0;
        startButton.textContent = '[ ▶ START ]';
        renderTimer();
        render();
    }

    function completeSession() {
        window.clearInterval(timerId);
        timerId = null;
        secondsLeft = focusDuration;
        state.sessionsCompleted = Math.min(4, state.sessionsCompleted + 1);
        logSessionToCard();
        startButton.textContent = '[ ▶ START ]';
        timerDisplay.classList.add('wr-flash');
        window.setTimeout(() => timerDisplay.classList.remove('wr-flash'), 700);
        renderTimer();
        render();
    }

    function logSessionToCard() {
        const target = state.cards.find((card) => card.column === 'progress') || state.cards.find((card) => card.column === 'backlog');
        if (target) target.sessions = Number(target.sessions || 0) + 1;
    }

    board.addEventListener('click', (event) => {
        const addButton = event.target.closest('[data-wr-add]');
        if (addButton) {
            openModal(addButton.getAttribute('data-wr-add'));
            return;
        }
        const card = event.target.closest('[data-wr-card]');
        if (card) cycleCard(card.getAttribute('data-wr-card'));
    });

    board.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const card = event.target.closest('[data-wr-card]');
        if (!card) return;
        event.preventDefault();
        cycleCard(card.getAttribute('data-wr-card'));
    });

    modal.addEventListener('click', (event) => {
        if (event.target === modal) closeModal();
    });

    root.querySelector('[data-wr-cancel]').addEventListener('click', closeModal);
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeModal();
    });
    form.addEventListener('submit', saveCard);
    confidenceInput.addEventListener('input', () => {
        confidencePreview.textContent = `${confidenceInput.value}%`;
    });
    startButton.addEventListener('click', startTimer);
    resetButton.addEventListener('click', resetTimer);

    renderTimer();
    render();
})();