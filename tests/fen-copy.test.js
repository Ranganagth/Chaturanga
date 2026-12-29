const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame(clipboard) {
    const elements = { '#currentFenSpan': { text: 'initial position' } };
    const errors = [];
    const context = vm.createContext({
        document: {}, navigator: { clipboard },
        console: { error(...args) { errors.push(args); } },
        $(selector) {
            const element = elements[selector] || (elements[selector] = {});
            return {
                ajaxComplete() {},
                text(value) {
                    if (value === undefined) return element.text || '';
                    element.text = value;
                    return this;
                }
            };
        }
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'main.js'), 'utf8'), context);
    return { context, elements, errors };
}

test('copies the current displayed FEN, not an earlier position', async () => {
    const writes = [];
    const game = createGame({ async writeText(text) { writes.push(text); } });
    const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
    game.elements['#currentFenSpan'].text = '  ' + fen + '  ';
    await game.context.CopyCurrentFen();
    assert.deepEqual(writes, [fen]);
    assert.equal(game.elements['#FenCopyStatus'].text, 'FEN copied.');
    assert.equal(game.errors.length, 0);
});

test('success is reported only after the clipboard write completes', async () => {
    let complete;
    const game = createGame({ writeText() { return new Promise(resolve => { complete = resolve; }); } });
    const pending = game.context.CopyCurrentFen();
    assert.equal(game.elements['#FenCopyStatus'].text, '');
    complete();
    await pending;
    assert.equal(game.elements['#FenCopyStatus'].text, 'FEN copied.');
});

test('unavailable, rejected and empty clipboard requests report failures', async () => {
    for (const clipboard of [
        undefined,
        { async writeText() { throw new Error('Permission denied'); } }
    ]) {
        const game = createGame(clipboard);
        await game.context.CopyCurrentFen();
        assert.equal(game.errors.length, 1);
        assert.match(game.elements['#FenCopyStatus'].text, /Unable to copy FEN/);
    }
    let writes = 0;
    const game = createGame({ async writeText() { writes++; } });
    game.elements['#currentFenSpan'].text = ' ';
    await game.context.CopyCurrentFen();
    assert.equal(writes, 0);
    assert.equal(game.errors.length, 1);
    assert.match(game.elements['#FenCopyStatus'].text, /manually/);
});
