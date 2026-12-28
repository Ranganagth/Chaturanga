const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame(saved = {}) {
    const body = {};
    const values = {};
    const pieces = [
        { 'data-piece': '1', 'data-game-square': '35' },
        { 'data-piece': '11', 'data-game-square': '94' }
    ];
    const errors = [];
    function $(selector) {
        const element = selector === 'body' ? body : typeof selector === 'object' ? selector : {};
        return {
            attr(name, value) {
                if (value === undefined) return element[name];
                element[name] = value;
                return this;
            },
            val(value) {
                if (value === undefined) return values[selector];
                values[selector] = value;
                return this;
            },
            each(callback) { if (selector === '.Piece') pieces.forEach(piece => callback.call(piece)); return this; },
            click() { return this; },
            change() { return this; },
            on() { return this; }
        };
    }
    const context = vm.createContext({
        $, document: {}, window: {},
        console: { error(...args) { errors.push(args); } },
        localStorage: { getItem(key) { return saved[key] || null; } }
    });
    for (const file of ['defs.js', 'gui.js']) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), context);
    }
    return { context, body, values, pieces, errors };
}

test('saved appearance is restored and updates existing pieces without moving them', () => {
    const game = createGame({ 'chaturanga-board-theme': 'ocean', 'chaturanga-piece-set': 'modern' });
    game.context.InitializeAppearance();
    assert.equal(game.body['data-board-theme'], 'ocean');
    assert.equal(game.values['#BoardThemeChoice'], 'ocean');
    assert.equal(game.values['#PieceSetChoice'], 'modern');
    assert.match(game.pieces[0].src, /^data:image\/svg\+xml/);
    assert.match(game.pieces[1].src, /^data:image\/svg\+xml/);
    assert.equal(game.pieces[0]['data-game-square'], '35');
    assert.equal(game.pieces[1]['data-game-square'], '94');

    game.context.ApplyPieceSet('original');
    assert.equal(game.pieces[0].src, 'images/wP.png');
    assert.equal(game.pieces[1].src, 'images/bQ.png');
});

test('modern set has distinct artwork for each piece and color, including promoted pieces', () => {
    const game = createGame();
    game.context.ApplyPieceSet('modern');
    const images = Array.from({ length: 12 }, (_, i) => game.context.PieceImageSource(i + 1));
    assert.equal(new Set(images).size, 12);
    for (const image of images) {
        assert.match(decodeURIComponent(image), /<svg.*<path.*<\/svg>/);
    }
});

for (const style of ['classic', 'geometric']) {
    test(`${style} pieces restore from saved preference and preserve board positions`, () => {
        const game = createGame({ 'chaturanga-piece-set': style });
        game.context.InitializeAppearance();
        assert.equal(game.values['#PieceSetChoice'], style);
        assert.equal(game.pieces[0]['data-game-square'], '35');
        assert.equal(game.pieces[1]['data-game-square'], '94');
        assert.equal(game.pieces[0].src, game.context.PieceImageSource(game.context.PIECES.wP));
        assert.equal(game.pieces[1].src, game.context.PieceImageSource(game.context.PIECES.bQ));
        const images = Array.from({ length: 12 }, (_, i) => game.context.PieceImageSource(i + 1));
        assert.equal(new Set(images).size, 12);
        game.context.ApplyPieceSet('modern');
        for (let i = 0; i < images.length; i++) {
            assert.notEqual(images[i], game.context.PieceImageSource(i + 1));
        }
        game.context.ApplyPieceSet(style === 'classic' ? 'geometric' : 'classic');
        for (let i = 0; i < images.length; i++) {
            assert.notEqual(images[i], game.context.PieceImageSource(i + 1));
        }
    });
}

test('invalid saved appearance is reported and falls back to original defaults', () => {
    const game = createGame({ 'chaturanga-board-theme': 'invalid', 'chaturanga-piece-set': 'invalid' });
    game.context.InitializeAppearance();
    assert.equal(game.errors.length, 2);
    assert.equal(game.body['data-board-theme'], 'forest');
    assert.equal(game.values['#BoardThemeChoice'], 'forest');
    assert.equal(game.values['#PieceSetChoice'], 'original');
});
