const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame() {
    const actions = [];
    const document = {
        dialogOpen: false,
        querySelector() { return this.dialogOpen ? {} : null; }
    };
    const context = vm.createContext({
        document,
        $(selector) {
            return {
                ajaxComplete() {},
                trigger(event) { actions.push([selector, event]); return this; },
                focus() { actions.push([selector, 'focus']); return this; }
            };
        }
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'main.js'), 'utf8'), context);
    function press(overrides = {}) {
        const event = {
            key: 'O', altKey: true, shiftKey: true,
            target: { isContentEditable: false, closest() { return null; } },
            preventDefault() { this.prevented = true; },
            ...overrides
        };
        context.HandleFocusShortcut(event);
        return event;
    }
    return { actions, document, press };
}

test('Alt+Shift+O invokes the existing options toggle and returns keyboard focus', () => {
    const game = createGame();
    assert.equal(game.press().prevented, true);
    assert.equal(game.press({ key: 'o' }).prevented, true);
    assert.deepEqual(game.actions, [
        ['#ShowControlsButton', 'click'], ['#ShowControlsButton', 'focus'],
        ['#ShowControlsButton', 'click'], ['#ShowControlsButton', 'focus']
    ]);
});

test('shortcut ignores typing, select menus and open dialogs', () => {
    const game = createGame();
    for (const tag of ['input', 'textarea', 'select', 'textbox']) {
        assert.equal(game.press({
            target: { closest() { return { tag }; } }
        }).prevented, undefined);
    }
    assert.equal(game.press({
        target: { isContentEditable: true }
    }).prevented, undefined);
    game.document.dialogOpen = true;
    assert.equal(game.press().prevented, undefined);
    assert.deepEqual(game.actions, []);
});

test('shortcut ignores unrelated keys, extra modifiers, repeats and composition', () => {
    const game = createGame();
    for (const override of [
        { key: 'f' }, { altKey: false }, { shiftKey: false },
        { ctrlKey: true }, { metaKey: true }, { repeat: true },
        { isComposing: true }, { defaultPrevented: true },
        { originalEvent: { repeat: true } },
        { originalEvent: { isComposing: true } },
        { originalEvent: { defaultPrevented: true } }
    ]) {
        assert.equal(game.press(override).prevented, undefined);
    }
    assert.deepEqual(game.actions, []);
});
