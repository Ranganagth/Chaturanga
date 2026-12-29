const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame() {
    const squares = [];
    for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
            squares.push({ 'data-game-square': 21 + file + rank * 10, tabindex: '-1', classes: new Set() });
        }
    }
    let focused;
    const moves = [];
    const markup = [];
    function $(selector) {
        let elements = [];
        if (typeof selector === 'object' && selector && selector.classes) elements = [selector];
        else if (selector === '.Square') elements = squares;
        else if (selector === '.Square.LegalMove, .Square.LegalCapture') {
            elements = squares.filter(square => square.classes.has('LegalMove') || square.classes.has('LegalCapture'));
        }
        else if (typeof selector === 'string') {
            const match = selector.match(/data-game-square='(\d+)'/);
            if (match) elements = squares.filter(square => square['data-game-square'] === Number(match[1]));
        }
        return {
            attr(name, value) {
                if (value === undefined) return elements[0] && elements[0][name];
                elements.forEach(element => { element[name] = value; }); return this;
            },
            focus() { focused = elements[0]; return this; },
            each(callback) { elements.forEach(element => callback.call(element)); return this; },
            find() { return { text() {} }; },
            addClass(name) { elements.forEach(element => element.classes.add(name)); return this; },
            removeClass(names) {
                elements.forEach(element => names.split(' ').forEach(name => element.classes.delete(name)));
                return this;
            },
            append(html) { markup.push(html); return this; },
            remove() { return this; },
            text() { return this; },
            prop() { return this; },
            on() { return this; },
            click() { return this; },
            change() { return this; }
        };
    }
    const context = vm.createContext({
        $, document: {}, window: {}, console, clearInterval() {}, clearTimeout() {}
    });
    for (const file of ['defs.js', 'gui.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context);
    }
    const c = context;
    for (const square of squares) {
        const sq = square['data-game-square'];
        c.FilesBrd[sq] = (sq - 21) % 10;
        c.RanksBrd[sq] = Math.floor((sq - 21) / 10);
    }
    c.brd_pieces = new Array(120).fill(c.PIECES.EMPTY);
    c.brd_side = c.COLOURS.WHITE;
    c.srch_thinking = c.BOOL.FALSE;
    c.GameMode = 'local';
    c.ShowLegalMoves = () => {};
    c.MakeUserMove = () => { moves.push([c.UserMove.from, c.UserMove.to]); };
    c.PrSq = sq => c.FileChar[c.FilesBrd[sq]] + c.RankChar[c.RanksBrd[sq]];
    function press(sq, key, overrides = {}) {
        const event = { key, preventDefault() { this.prevented = true; }, ...overrides };
        c.HandleBoardKey.call(squares.find(square => square['data-game-square'] === sq), event);
        return event;
    }
    return { c, squares, moves, markup, press, focused: () => focused && focused['data-game-square'] };
}

test('arrow navigation follows screen directions without wrapping and keeps one tab stop', () => {
    const game = createGame();
    for (const flipped of [false, true]) {
        game.c.GameController.BoardFlipped = flipped;
        for (const [sq, key, target] of [
            [21, 'ArrowLeft', 21], [28, 'ArrowRight', 28],
            [91, 'ArrowUp', 91], [21, 'ArrowDown', 21],
            [55, 'ArrowLeft', 54], [55, 'ArrowRight', 56],
            [55, 'ArrowUp', 65], [55, 'ArrowDown', 45]
        ]) {
            assert.equal(game.press(sq, key).prevented, true);
            assert.equal(game.focused(), target);
            assert.equal(game.squares.filter(square => square.tabindex === '0').length, 1);
        }
    }
    assert.equal(game.press(55, 'Tab').prevented, undefined);
    assert.equal(game.press(55, 'ArrowRight', { ctrlKey: true }).prevented, undefined);
});

test('Enter and Space select and capture through the shared square action, including flipped boards', () => {
    for (const flipped of [false, true]) {
        const game = createGame();
        const c = game.c;
        c.GameController.BoardFlipped = flipped;
        c.brd_pieces[35] = c.PIECES.wP;
        c.brd_pieces[44] = c.PIECES.bP;
        game.press(c.DisplaySquare(35), 'Enter');
        assert.equal(c.UserMove.from, 35);
        assert.equal(game.squares.find(square => square['data-game-square'] === c.DisplaySquare(35))['aria-selected'], 'true');
        game.press(c.DisplaySquare(44), ' ');
        assert.deepEqual(game.moves, [[35, 44]]);
    }
});

test('Escape clears selection, move guides, and a queued premove', () => {
    const game = createGame();
    game.c.brd_pieces[35] = game.c.PIECES.wP;
    game.press(35, 'Enter');
    game.squares.find(square => square['data-game-square'] === 55).classes.add('LegalMove');
    game.c.Premove = { from: 35, to: 55 };
    assert.equal(game.press(35, 'Escape').prevented, true);
    assert.equal(game.c.UserMove.from, game.c.SQUARES.NO_SQ);
    assert.equal(game.c.UserMove.to, game.c.SQUARES.NO_SQ);
    assert.equal(game.c.Premove, null);
    assert.equal(game.squares.find(square => square['data-game-square'] === 35)['aria-selected'], 'false');
    assert.equal(game.squares.some(square => square.classes.has('SqSelected')), false);
    assert.equal(game.squares.some(square => square.classes.has('LegalMove') || square.classes.has('LegalCapture')), false);
});

test('keyboard actions respect game-over, hint searches, engine turns, and repeat guards', () => {
    const game = createGame();
    const c = game.c;
    c.brd_pieces[35] = c.PIECES.wP;
    for (const overrides of [{ repeat: true }, { originalEvent: { repeat: true } }, { isComposing: true }]) {
        game.press(35, 'Enter', overrides);
        assert.equal(c.UserMove.from, c.SQUARES.NO_SQ);
    }
    c.GameController.GameOver = c.BOOL.TRUE;
    game.press(35, 'Enter');
    assert.equal(c.UserMove.from, c.SQUARES.NO_SQ);
    c.GameController.GameOver = c.BOOL.FALSE;
    c.HintThinking = true;
    game.press(35, 'Enter');
    assert.equal(c.UserMove.from, c.SQUARES.NO_SQ);
    c.HintThinking = false;
    c.GameMode = 'human-engine';
    c.srch_thinking = c.BOOL.TRUE;
    c.GameController.PlayerSide = c.COLOURS.WHITE;
    game.press(35, 'Enter');
    game.press(55, 'Enter');
    assert.equal(c.Premove.from, 35);
    assert.equal(c.Premove.to, 55);
    assert.deepEqual(game.moves, []);
});

test('board initialization has one tab stop and square labels follow pieces and orientation', () => {
    const game = createGame();
    const c = game.c;
    c.brd_pieces[91] = c.PIECES.bR;
    c.initBoardSquares();
    assert.equal(game.markup.filter(html => html.includes('tabindex="0"')).length, 1);
    const topLeft = game.squares.find(square => square['data-game-square'] === 91);
    assert.equal(topLeft['aria-label'], 'a8, Black rook');
    c.GameController.BoardFlipped = c.BOOL.TRUE;
    c.UpdateSquareCoordinates();
    assert.equal(topLeft['aria-label'], 'h1, empty');
});
