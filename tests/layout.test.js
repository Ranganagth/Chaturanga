const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame() {
    const state = {};
    const handlers = {};
    const saved = {};
    const bodyClasses = new Set();
    const document = {};
    function $(selector) {
        const key = selector === document ? 'document' : selector;
        const element = state[key] || (state[key] = {});
        return {
            text(value) { if (value === undefined) return element.text || ''; element.text = value; return this; },
            attr(name, value) { element[name] = value; return this; },
            prop(name, value) { element[name] = value; return this; },
            val() { return element.value; },
            toggleClass(name, enabled) { if (enabled) bodyClasses.add(name); else bodyClasses.delete(name); return this; },
            hasClass(name) { return bodyClasses.has(name); },
            focus() { element.focused = true; return this; },
            click(callback) { handlers[key] = callback; return this; },
            change() { return this; },
            on() { return this; }
        };
    }
    const context = vm.createContext({
        $, document, window: {},
        console,
        localStorage: { setItem(key, value) { saved[key] = value; } },
        clearTimeout() {}, clearInterval() {}
    });
    for (const file of ['defs.js', 'gui.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context);
    }
    return { context, state, handlers, saved, bodyClasses };
}

test('options toggle retains focus and saves its state', () => {
    const game = createGame();
    game.context.SetFocusMode(true);
    assert.equal(game.state['#RightColumn']['aria-hidden'], 'true');
    game.handlers['#ShowControlsButton']();
    assert.equal(game.state['#ShowControlsButton']['aria-expanded'], 'true');
    assert.equal(game.saved['chaturanga-focus'], 'false');
    game.handlers['#HideControlsButton']();
    assert.equal(game.state['#RightColumn']['aria-hidden'], 'true');
    assert.equal(game.state['#ShowControlsButton'].focused, true);
    assert.equal(game.saved['chaturanga-focus'], 'true');
});

test('clocks are shown by the board only for timed games', () => {
    const game = createGame();
    game.state['#ClockPreset'] = { value: 'off' };
    game.context.UpdateClockDisplay();
    assert.equal(game.state['#WhiteClockBox, #BlackClockBox'].hidden, true);
    game.state['#ClockPreset'].value = 'blitz';
    game.context.UpdateClockDisplay();
    assert.equal(game.state['#WhiteClockBox, #BlackClockBox'].hidden, false);
    assert.equal(game.state['#WhiteClock'].text, '03:00');
});

test('board coordinates and accessible square names follow the orientation', () => {
    const game = createGame();
    const c = game.context;
    c.brd_pieces = new Array(120).fill(0);
    for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
            const square = 21 + file + 10 * rank;
            c.FilesBrd[square] = file;
            c.RanksBrd[square] = rank;
        }
    }
    c.PrSq = square => c.FileChar[c.FilesBrd[square]] + c.RankChar[c.RanksBrd[square]];
    const squares = [{ square: 91 }, { square: 28 }];
    c.$ = selector => selector === '.Square' ? {
        each(callback) { squares.forEach(square => callback.call(square)); }
    } : {
        attr(name, value) {
            if (value === undefined) return selector.square;
            selector[name] = value;
            return this;
        },
        find(name) { return { text(value) { selector[name] = value; } }; }
    };
    c.UpdateSquareCoordinates();
    assert.equal(squares[0]['aria-label'], 'a8, empty');
    assert.equal(squares[1]['aria-label'], 'h1, empty');
    c.GameController.BoardFlipped = c.BOOL.TRUE;
    c.UpdateSquareCoordinates();
    assert.equal(squares[0]['aria-label'], 'h1, empty');
    assert.equal(squares[0]['.rank-coordinate'], '1');
    assert.equal(squares[1]['aria-label'], 'a8, empty');
    assert.equal(squares[1]['.file-coordinate'], 'a');
});

