const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame() {
    let pending;
    const text = {};
    const props = {};
    function $(selector) {
        return {
            val: () => '1',
            text(value) {
                if (value === undefined) return text[selector] || '';
                text[selector] = value;
                return this;
            },
            prop(name, value) { props[selector + name] = value; return this; },
            attr() { return this; },
            removeClass() { return this; },
            remove() { return this; },
            click() { return this; },
            change() { return this; },
            on() { return this; }
        };
    }
    const context = vm.createContext({
        $, document: {}, window: {}, console,
        setTimeout(callback) { pending = callback; return 1; },
        clearTimeout() { pending = null; }
    });
    for (const file of ['defs.js', 'gui.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context);
    }
    context.brd_side = context.COLOURS.WHITE;
    context.brd_hisPly = 0;
    context.GameController.PlayerSide = context.COLOURS.WHITE;
    context.GameController.GameOver = context.BOOL.FALSE;
    context.srch_thinking = context.BOOL.FALSE;
    context.UpdateClock = () => context.BOOL.TRUE;
    context.SearchPosition = () => { context.srch_best = 1234; };
    context.MoveExists = () => context.BOOL.TRUE;
    context.DrawHintArrow = () => {};
    context.PrMove = () => 'e2e4';
    return { context, text, props, runPending() { const callback = pending; pending = null; if (callback) callback(); } };
}

test('hint searches without playing a move', () => {
    const game = createGame();
    const c = game.context;
    c.RequestHint();
    assert.equal(c.HintThinking, true);
    assert.equal(game.props['#HintButtondisabled'], true);
    game.runPending();
    assert.equal(c.HintMove, 1234);
    assert.equal(c.brd_hisPly, 0);
    assert.equal(c.brd_side, c.COLOURS.WHITE);
    assert.equal(game.text['#HintStatus'], 'Hint: e2e4');
    assert.equal(game.text['#HintButton'], 'Show hint (2 left)');
    assert.equal(c.HintThinking, false);
    assert.equal(game.props['#HintButtondisabled'], false);
});

test('changing position cancels a pending hint', () => {
    const game = createGame();
    const c = game.context;
    c.RequestHint();
    c.ClearHint();
    game.runPending();
    assert.equal(c.HintMove, c.NOMOVE);
    assert.equal(c.srch_thinking, c.BOOL.FALSE);
    assert.equal(game.text['#HintStatus'], '');
    assert.equal(c.HintsRemaining, 3);
});

test('three successful hints exhaust the shared allowance until a new game', () => {
    const game = createGame();
    const c = game.context;
    c.GameMode = 'local';
    for (let i = 0; i < 3; i++) {
        c.brd_side = i % 2;
        c.RequestHint();
        game.runPending();
        assert.equal(c.HintsRemaining, 2 - i);
    }
    assert.equal(game.text['#HintButton'], 'Show hint (0 left)');
    assert.equal(game.props['#HintButtondisabled'], true);
    c.RequestHint();
    assert.equal(c.HintThinking, false);

    for (const name of ['ParseFen', 'ClearPremove', 'PrintBoard', 'SetInitialBoardPieces',
        'CheckAndSet', 'UpdateMoveHistory', 'ConfigureClock', 'StartClock', 'ContinueModeAfterMove']) {
        c[name] = () => {};
    }
    c.ApplyGameMode = () => c.UpdateHintButton();
    c.NewGame();
    assert.equal(c.HintsRemaining, 3);
    assert.equal(game.text['#HintButton'], 'Show hint (3 left)');
    assert.equal(game.props['#HintButtondisabled'], false);
});

test('unavailable hints and timeouts do not consume the allowance', () => {
    const game = createGame();
    const c = game.context;
    c.MoveExists = () => c.BOOL.FALSE;
    c.RequestHint();
    game.runPending();
    assert.equal(c.HintsRemaining, 3);
    assert.equal(game.text['#HintStatus'], 'No hint is available for this position.');
    c.UpdateClock = () => c.BOOL.FALSE;
    c.RequestHint();
    game.runPending();
    assert.equal(c.HintsRemaining, 3);
});

test('hints are unavailable during engine turns and after game over', () => {
    const game = createGame();
    const c = game.context;
    c.brd_side = c.COLOURS.BLACK;
    c.RequestHint();
    assert.equal(c.HintThinking, false);
    c.brd_side = c.COLOURS.WHITE;
    c.GameController.GameOver = c.BOOL.TRUE;
    c.RequestHint();
    assert.equal(c.HintThinking, false);
});
