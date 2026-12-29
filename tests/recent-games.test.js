const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const key = 'chaturanga-recent-games-v1';

function createGame(stored) {
    const storage = { [key]: stored };
    const state = {};
    const errors = [];
    const select = {
        children: [],
        set textContent(value) { this.children = []; },
        appendChild(option) { this.children.push(option); }
    };
    let failWrite = false;
    let writes = 0;
    function $(selector) {
        const element = state[selector] || (state[selector] = {});
        return {
            text(value) {
                if (value === undefined) return element.text || '';
                element.text = value; return this;
            },
            val(value) {
                if (value === undefined) return element.value;
                element.value = value; return this;
            },
            prop(name, value) { element[name] = value; return this; },
            attr() { return this; },
            click() { return this; },
            change() { return this; },
            on() { return this; },
            removeClass() { return this; }
        };
    }
    $.trim = text => text.trim();
    $.now = () => 2000;
    const context = vm.createContext({
        $, document: {
            getElementById() { return select; },
            createElement() { return {}; }
        }, window: {},
        console: { log() {}, error(...args) { errors.push(args); } },
        localStorage: {
            getItem(name) { return storage[name] || null; },
            setItem(name, value) {
                if (failWrite) throw new Error('Quota exceeded');
                storage[name] = value;
                writes++;
            }
        },
        clearTimeout() {}, clearInterval() {}
    });
    for (const file of ['defs.js', 'gui.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context);
    }
    context.brd_side = context.COLOURS.WHITE;
    context.ShowGameResult = () => {};
    context.brd_hisPly = 0;
    context.InitializeRecentGames();
    return {
        context, state, select, storage, errors,
        failWrites() { failWrite = true; },
        writes() { return writes; }
    };
}

function addMoves(c, ...sans) {
    c.MoveRecords = sans.map(san => ({ san }));
    c.brd_hisPly = sans.length;
}

function stubChecks(game, ended) {
    const c = game.context;
    c.CheckResult = () => {
        game.state['#GameStatus'] = { text: ended ? 'GAME OVER {black mates}' : '' };
        return ended ? c.BOOL.TRUE : c.BOOL.FALSE;
    };
    c.UpdateCheckIndicators = () => ({ inCheck: false });
    c.UpdateMoveHistory = () => {};
    c.BoardToFen = () => c.START_FEN;
    c.UpdateTurnDisplay = () => {};
    c.UpdateHintButton = () => {};
    c.UpdateSquareCoordinates = () => {};
}

test('empty games are not saved and manual saves update one entry', () => {
    const game = createGame();
    const c = game.context;
    assert.equal(c.SaveRecentGame(false), true);
    assert.equal(c.SaveRecentGame(true), false);
    addMoves(c, 'e4');
    assert.equal(c.SaveRecentGame(true), true);
    const id = c.RecentGameId;
    assert.equal(c.SaveRecentGame(true), true);
    assert.equal(game.writes(), 1);
    addMoves(c, 'e4', 'e5');
    c.SaveRecentGame(true);
    assert.equal(c.RecentGames.length, 1);
    assert.equal(c.RecentGameId, id);
    assert.match(c.RecentGames[0].pgn, /1\. e4 e5 \*$/);
});

test('history keeps exactly the latest 20 games across reloads', () => {
    const game = createGame();
    const c = game.context;
    const ids = [];
    for (let i = 0; i < 22; i++) {
        c.RecentGameId = null;
        addMoves(c, 'e4');
        c.SaveRecentGame(true);
        ids.push(c.RecentGameId);
    }
    assert.equal(c.RecentGames.length, 20);
    assert.deepEqual(Array.from(c.RecentGames, entry => entry.id), ids.slice(2).reverse());
    const reloaded = createGame(game.storage[key]);
    assert.equal(reloaded.context.RecentGames.length, 20);
    assert.equal(reloaded.select.children.length, 20);
});

test('storage failures leave existing history and the active game intact', () => {
    const game = createGame();
    const c = game.context;
    addMoves(c, 'e4');
    game.failWrites();
    assert.equal(c.SaveRecentGame(true), false);
    assert.equal(c.RecentGames.length, 0);
    assert.equal(c.RecentGameId, null);
    assert.equal(c.NewGame(), c.BOOL.FALSE);
    assert.equal(c.MoveRecords.length, 1);
    assert.match(game.state['#RecentGamesStatus'].text, /could not be saved/);
    assert.equal(game.errors.length, 2);
});

test('corrupt stored history is reported and never overwritten', () => {
    for (const stored of ['invalid JSON', '{"version":1,"games":[{}]}']) {
        const game = createGame(stored);
        assert.equal(game.context.RecentGamesReady, false);
        assert.equal(game.storage[key], stored);
        assert.equal(game.writes(), 0);
        assert.equal(game.errors.length, 1);
        assert.equal(game.state['#SaveRecentGameButton, #OpenRecentGameButton'].disabled, true);
    }
});

test('game completion saves the correct result without saving import intermediates', () => {
    const game = createGame();
    const c = game.context;
    addMoves(c, 'e4');
    stubChecks(game, true);
    c.PgnLoading = true;
    c.CheckAndSet();
    assert.equal(c.RecentGames.length, 0);
    c.PgnLoading = false;
    c.CheckAndSet();
    assert.equal(c.RecentGames[0].result, '0-1');
    assert.match(c.RecentGames[0].pgn, /\[Result "0-1"\]/);
    const writes = game.writes();
    c.CheckAndSet();
    assert.equal(game.writes(), writes);
});

test('timeout results survive review of a completed game', () => {
    const game = createGame();
    const c = game.context;
    addMoves(c, 'e4');
    c.ClockRunning = c.BOOL.TRUE;
    c.ClockSide = c.COLOURS.WHITE;
    c.ClockTimes[0] = 1000;
    c.ClockLastTick = 0;
    c.ClearHint = () => {};
    c.UpdateClockDisplay = () => {};
    c.UpdateTurnDisplay = () => {};
    c.UpdateHintButton = () => {};
    assert.equal(c.UpdateClock(), c.BOOL.FALSE);
    assert.equal(c.RecentGames[0].result, '0-1');
    stubChecks(game, false);
    c.CheckAndSet();
    assert.equal(c.CurrentGameResult, '0-1');
    assert.equal(c.GameController.GameOver, c.BOOL.TRUE);
});

test('PGN exports custom black-to-move positions with proper numbering', () => {
    const game = createGame();
    const c = game.context;
    c.CurrentGameFen = '4k3/8/8/8/8/8/8/4K3 b - - 7 42';
    addMoves(c, 'Kf8', 'Kf1', 'Kg8');
    c.CurrentGameResult = '1/2-1/2';
    c.SaveRecentGame(true);
    const pgn = c.RecentGames[0].pgn;
    assert.match(pgn, /\[FEN "4k3\/8\/8\/8\/8\/8\/8\/4K3 b - - 7 42"\]/);
    assert.match(pgn, /42\.\.\. Kf8 43\. Kf1 Kg8 1\/2-1\/2$/);
});

test('reopening saves the active game and uses untimed local play', () => {
    const game = createGame();
    const c = game.context;
    addMoves(c, 'e4');
    c.SaveRecentGame(true);
    const id = c.RecentGameId;
    game.state['#RecentGameChoice'] = { value: id };
    addMoves(c, 'e4', 'e5');
    let opened;
    c.LoadPgn = (pgn, recentId) => { opened = { pgn, recentId }; return c.BOOL.TRUE; };
    c.OpenRecentGame();
    assert.equal(c.RecentGames.length, 1);
    assert.match(opened.pgn, /e4 e5/);
    assert.equal(opened.recentId, id);
    assert.equal(c.GameMode, 'local');
    assert.equal(game.state['#ClockPreset'].value, 'off');
    assert.match(game.state['#RecentGamesStatus'].text, /opened/);
});
