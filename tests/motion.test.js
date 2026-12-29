const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame(preference) {
    const saved = {};
    const body = {};
    const choice = {};
    const errors = [];
    function $(selector) {
        const element = selector === 'body' ? body : choice;
        return {
            attr(name, value) { element[name] = value; return this; },
            val(value) {
                if (value === undefined) return element.value;
                element.value = value;
                return this;
            },
            on(event, callback) { element.change = callback; return this; },
            ajaxComplete() {}
        };
    }
    const context = vm.createContext({
        $, document: {},
        console: { error(...args) { errors.push(args); } },
        localStorage: {
            getItem() { return preference; },
            setItem(key, value) { saved[key] = value; }
        }
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'main.js'), 'utf8'), context);
    context.InitializeMotionPreference();
    return { body, choice, errors, saved };
}

test('motion defaults to system and restores explicit preferences', () => {
    for (const preference of [null, 'system', 'reduced', 'full']) {
        const game = createGame(preference);
        assert.equal(game.body['data-motion'], preference || 'system');
        assert.equal(game.choice.value, preference || 'system');
    }
});

test('changing motion applies and saves the preference immediately', () => {
    const game = createGame('system');
    game.choice.value = 'reduced';
    game.choice.change.call('#MotionChoice');
    assert.equal(game.body['data-motion'], 'reduced');
    assert.equal(game.saved['chaturanga-motion'], 'reduced');
    game.choice.value = 'full';
    game.choice.change.call('#MotionChoice');
    assert.equal(game.body['data-motion'], 'full');
    assert.equal(game.saved['chaturanga-motion'], 'full');
});

test('invalid motion preferences are reported without applying an invalid value', () => {
    const game = createGame('invalid');
    assert.equal(game.errors.length, 1);
    assert.equal(game.body['data-motion'], 'system');
    game.choice.value = 'invalid';
    game.choice.change.call('#MotionChoice');
    assert.equal(game.errors.length, 2);
    assert.equal(game.body['data-motion'], 'system');
    assert.deepEqual(game.saved, {});
});
