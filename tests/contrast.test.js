const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame(preference) {
    const saved = {};
    const body = { 'data-board-theme': 'walnut' };
    const control = {};
    function $(selector) {
        const element = selector === 'body' ? body : control;
        return {
            ajaxComplete() {},
            attr(name, value) { element[name] = value; return this; },
            prop(name, value) {
                if (value === undefined) return element[name];
                element[name] = value;
                return this;
            },
            on(event, callback) { element.change = callback; return this; }
        };
    }
    const context = vm.createContext({
        $, document: {},
        localStorage: {
            getItem() { return preference; },
            setItem(key, value) { saved[key] = value; }
        }
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'main.js'), 'utf8'), context);
    context.InitializeHighContrastBoard();
    return { body, control, saved };
}

test('high contrast defaults off and restores a saved choice', () => {
    for (const preference of [null, 'false', 'true']) {
        const game = createGame(preference);
        assert.equal(game.control.checked, preference === 'true');
        assert.equal(game.body['data-high-contrast'], preference === 'true' ? 'true' : 'false');
    }
});

test('high contrast applies and saves immediately without changing the selected theme', () => {
    const game = createGame(null);
    for (const enabled of [true, false]) {
        game.control.checked = enabled;
        game.control.change.call('#HighContrastBoard');
        assert.equal(game.body['data-high-contrast'], String(enabled));
        assert.equal(game.saved['chaturanga-high-contrast'], String(enabled));
        assert.equal(game.body['data-board-theme'], 'walnut');
    }
});
