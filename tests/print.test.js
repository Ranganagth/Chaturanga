const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame(print) {
    const status = { text: 'Previous error' };
    const errors = [];
    const context = vm.createContext({
        document: {}, window: { print },
        console: { error(...args) { errors.push(args); } },
        $() {
            return {
                ajaxComplete() {},
                text(value) { status.text = value; return this; }
            };
        }
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'main.js'), 'utf8'), context);
    return { context, status, errors };
}

test('printing clears an earlier error without claiming the user completed printing', () => {
    let calls = 0;
    const game = createGame(() => { calls++; });
    game.context.PrintGameNotation();
    assert.equal(calls, 1);
    assert.equal(game.status.text, '');
    assert.deepEqual(game.errors, []);
});

test('unavailable printing reports an error and suggests PGN download', () => {
    for (const print of [undefined, () => { throw new Error('Printing blocked'); }]) {
        const game = createGame(print);
        game.context.PrintGameNotation();
        assert.equal(game.errors.length, 1);
        assert.match(game.status.text, /Unable to print notation/);
        assert.match(game.status.text, /Download the PGN/);
    }
});
