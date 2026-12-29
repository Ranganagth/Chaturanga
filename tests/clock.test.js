const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame() {
    let now = 0;
    const values = { '#ClockPreset': 'blitz', '#PlayerSideChoice': 'white' };
    const text = {};
    const document = {};
    function $(selector) {
        return {
            val: () => values[selector],
            text(value) {
                if (value === undefined) return text[selector] || '';
                text[selector] = value;
                return this;
            },
            prop() { return this; },
            attr() { return this; },
            toggleClass() { return this; },
            removeClass() { return this; },
            remove() { return this; },
            click() { return this; },
            change() { return this; },
            on() { return this; }
        };
    }
    $.now = () => now;
    const context = vm.createContext({
        $, document, window: {}, console,
        localStorage: { setItem() {} },
        setInterval: () => 1,
        clearInterval() {},
        clearTimeout() {}
    });
    for (const file of ['defs.js', 'gui.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context);
    }
    context.brd_side = context.COLOURS.WHITE;
    context.ShowGameResult = () => {};
    context.GameController.GameOver = context.BOOL.FALSE;
    context.srch_thinking = context.BOOL.FALSE;
    return { context, values, text, advance(ms) { now += ms; } };
}

test('clock charges each side for elapsed time without adding an increment', () => {
    const game = createGame();
    const c = game.context;
    c.ConfigureClock('blitz');
    c.StartClock();
    game.advance(1200);
    c.brd_side = c.COLOURS.BLACK;
    assert.equal(c.FinishClockTurn(), c.BOOL.TRUE);
    c.StartClock();
    game.advance(1800);
    assert.equal(c.FinishClockTurn(), c.BOOL.TRUE);
    assert.equal(c.ClockTimes[c.COLOURS.WHITE], 178800);
    assert.equal(c.ClockTimes[c.COLOURS.BLACK], 178200);
});

test('timeout stops the game before a move can complete', () => {
    const game = createGame();
    const c = game.context;
    c.ConfigureClock('blitz');
    c.brd_side = c.COLOURS.BLACK;
    c.StartClock();
    game.advance(180001);
    assert.equal(c.FinishClockTurn(), c.BOOL.FALSE);
    assert.equal(c.GameController.GameOver, c.BOOL.TRUE);
    assert.equal(c.ClockTimes[c.COLOURS.BLACK], 0);
    assert.match(game.text['#GameStatus'], /White wins/);
});

test('untimed games do not start a clock', () => {
    const game = createGame();
    const c = game.context;
    game.values['#ClockPreset'] = 'off';
    c.ConfigureClock('off');
    c.StartClock();
    game.advance(5000);
    assert.equal(c.ClockRunning, c.BOOL.FALSE);
    assert.equal(c.FinishClockTurn(), c.BOOL.TRUE);
    assert.equal(game.text['#WhiteClock'], '—');
});

test('human can play black while the turn indicator follows the board', () => {
    const game = createGame();
    const c = game.context;
    game.values['#PlayerSideChoice'] = 'black';
    c.ApplyGameMode('human-engine');
    assert.equal(c.GameController.PlayerSide, c.COLOURS.BLACK);
    assert.equal(game.text['#TurnHeading'], 'White to move');
    assert.equal(game.text['#BlackPlayerName'], 'You');
    c.brd_side = c.COLOURS.BLACK;
    c.UpdateTurnDisplay();
    assert.equal(game.text['#TurnHeading'], 'Black to move');
});
