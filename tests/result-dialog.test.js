const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame() {
    const state = {};
    const handlers = {};
    const errors = [];
    const dialog = {
        open: false, shows: 0,
        showModal() { this.open = true; this.shows++; },
        close() { this.open = false; }
    };
    function $(selector) {
        const element = state[selector] || (state[selector] = {});
        return {
            text(value) {
                if (value === undefined) return element.text || '';
                element.text = value; return this;
            },
            attr() { return this; },
            removeClass() { return this; },
            click(callback) { handlers[selector] = callback; return this; },
            change() { return this; },
            on(event, callback) { handlers[selector + ':' + event] = callback; return this; },
            focus() { element.focused = true; return this; }
        };
    }
    const context = vm.createContext({
        $, document: { getElementById() { return dialog; } }, window: {},
        console: { log() {}, error(...args) { errors.push(args); } },
        clearTimeout() {}, clearInterval() {}
    });
    for (const file of ['defs.js', 'gui.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context);
    }
    return { context, state, handlers, dialog, errors };
}

test('result dialog shows the winner or draw and opens once per game', () => {
    for (const [result, title] of [['1-0', 'White wins'], ['0-1', 'Black wins'], ['1/2-1/2', 'Draw']]) {
        const game = createGame();
        game.context.CurrentGameResult = result;
        game.context.ShowGameResult('Checkmate.');
        assert.equal(game.state['#GameResultTitle'].text, title);
        assert.equal(game.state['#GameResultScore'].text, result);
        assert.equal(game.state['#GameResultReason'].text, 'Checkmate.');
        game.dialog.close();
        game.context.ShowGameResult('Checkmate.');
        assert.equal(game.dialog.shows, 1);
        assert.equal(game.dialog.open, false);
    }
});

test('result reasons distinguish stalemate and draw rules', () => {
    const c = createGame().context;
    assert.match(c.ResultReason('GAME DRAWN {stalemate}'), /not in check/);
    assert.equal(c.ResultReason('GAME DRAWN {fifty move rule}'), 'Draw by the fifty-move rule.');
    assert.equal(c.ResultReason('GAME DRAWN {3-fold repetition}'), 'Draw by threefold repetition.');
    assert.equal(c.ResultReason('GAME DRAWN {insufficient material to mate}'), 'Draw by insufficient material.');
    assert.equal(c.ResultReason('GAME OVER {white mates}'), 'Checkmate.');
});

test('review and Escape restore focus, while New game uses the existing save gate', () => {
    const game = createGame();
    game.dialog.open = true;
    game.handlers['#ReviewGameButton']();
    assert.equal(game.dialog.open, false);
    game.handlers['#GameResultDialog:close']();
    assert.equal(game.state['#ShowControlsButton'].focused, true);
    game.dialog.open = true;
    let prevented = false;
    game.handlers['#GameResultDialog:keydown'].call(game.dialog, {
        key: 'Escape', preventDefault() { prevented = true; }
    });
    assert.equal(prevented, true);
    assert.equal(game.dialog.open, false);
    let ajax = 0;
    game.context.NewGame = () => game.context.BOOL.FALSE;
    game.context.newGameAjax = () => { ajax++; };
    game.handlers['#ResultNewGameButton']();
    assert.match(game.state['#GameStatus'].text, /could not be saved/);
    assert.equal(ajax, 0);
    game.context.NewGame = () => game.context.BOOL.TRUE;
    game.handlers['#ResultNewGameButton']();
    assert.equal(ajax, 1);
});

test('unsupported result dialogs report an error without altering the result', () => {
    const game = createGame();
    game.dialog.showModal = undefined;
    game.context.CurrentGameResult = '0-1';
    game.state['#GameStatus'] = { text: 'GAME OVER {timeout - Black wins}' };
    game.context.ShowGameResult('Time expired.');
    assert.equal(game.context.CurrentGameResult, '0-1');
    assert.equal(game.errors.length, 1);
    assert.match(game.state['#GameStatus'].text, /Result dialog unavailable/);
});

test('fifty-move draw applies at exactly 100 half-moves, not 99', () => {
    const game = createGame();
    const c = game.context;
    c.ThreeFoldRep = () => 0;
    c.DrawMaterial = () => c.BOOL.FALSE;
    c.GenerateMoves = () => {};
    c.brd_ply = 0;
    c.brd_moveListStart = [0, 1];
    c.brd_moveList = [123];
    c.MakeMove = () => c.BOOL.TRUE;
    c.TakeMove = () => {};
    c.BoardToFen = () => c.START_FEN;
    c.brd_fiftyMove = 100;
    assert.equal(c.CheckResult(), c.BOOL.TRUE);
    c.brd_fiftyMove = 99;
    assert.equal(c.CheckResult(), c.BOOL.FALSE);
    c.brd_fiftyMove = 100;
    c.brd_moveListStart = [0, 0];
    c.brd_pList = [];
    c.brd_side = c.COLOURS.WHITE;
    c.SqAttacked = () => c.BOOL.TRUE;
    assert.equal(c.CheckResult(), c.BOOL.TRUE);
    assert.equal(game.state['#GameStatus'].text, 'GAME OVER {black mates}');
});

test('game completion opens the dialog only at the history tip and outside PGN import', () => {
    for (const [ply, loading, expected] of [[1, false, 1], [0, false, 0], [1, true, 0]]) {
        const game = createGame();
        const c = game.context;
        c.MoveRecords = [{ san: 'Qh4' }];
        c.brd_hisPly = ply;
        c.PgnLoading = loading;
        c.brd_side = c.COLOURS.WHITE;
        c.CheckResult = () => {
            game.state['#GameStatus'] = { text: 'GAME OVER {black mates}' };
            return c.BOOL.TRUE;
        };
        c.UpdateCheckIndicators = () => ({ inCheck: true });
        c.BoardToFen = () => c.START_FEN;
        c.UpdateMoveHistory = c.UpdateTurnDisplay = c.UpdateHintButton = c.UpdateSquareCoordinates = () => {};
        c.CheckAndSet();
        assert.equal(game.dialog.shows, expected);
        if (expected) {
            assert.equal(c.CurrentGameResult, '0-1');
            assert.equal(game.state['#GameResultReason'].text, 'Checkmate.');
            game.dialog.close();
            c.CheckAndSet();
            assert.equal(game.dialog.shows, 1);
        }
    }
});

test('timeout opens a result dialog with the correct winner and reason', () => {
    const game = createGame();
    const c = game.context;
    c.$.now = () => 0;
    c.ClockRunning = c.BOOL.TRUE;
    c.ClockSide = c.COLOURS.WHITE;
    c.ClockLastTick = 0;
    c.ClockTimes = [0, 1000];
    c.ClearHint = c.UpdateClockDisplay = c.UpdateTurnDisplay = c.UpdateHintButton = () => {};
    assert.equal(c.UpdateClock(), c.BOOL.FALSE);
    assert.equal(game.dialog.open, true);
    assert.equal(game.state['#GameResultTitle'].text, 'Black wins');
    assert.equal(game.state['#GameResultReason'].text, 'Time expired.');
});
