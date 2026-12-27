const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function makeClearHistory({ fail = false, empty = false } = {}) {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        const applyClearedAiHistory =');
    const end = code.indexOf('        const getImageSearchTopic =', start);
    assert.ok(start >= 0 && end > start);
    const removed = [];
    const input = { value: 'Unsent draft' };
    const status = { textContent: '' };
    const close = { focused: false, focus() { this.focused = true; } };
    const state = { resets: 0, opened: false };
    const context = {
        window: { localStorage: { removeItem(key) { if (fail) throw new Error('blocked'); removed.push(key); } } },
        aiHistoryStorageKey: 'pratapAiChatHistoryV1', aiInput: input, aiHistoryStatus: status, aiHistoryClose: close,
        resetAiChat: () => { state.resets++; input.value = ''; },
        setAiHistoryOpen: value => { state.opened = value; },
        console: { error() {} }
    };
    const api = vm.runInNewContext(`let aiConversations = ${empty ? '[]' : '[{ id: "one" }, { id: "two" }]' };\n${code.slice(start, end)}\n({ clearAiHistory, historyCount: () => aiConversations.length })`, context);
    return { ...api, removed, input, status, close, state };
}

test('one click removes only chat history and preserves an unsent draft', () => {
    const ui = makeClearHistory();
    ui.clearAiHistory();
    assert.deepEqual(ui.removed, ['pratapAiChatHistoryV1']);
    assert.equal(ui.historyCount(), 0);
    assert.equal(ui.input.value, 'Unsent draft');
    assert.equal(ui.state.resets, 1);
    assert.equal(ui.state.opened, true);
    assert.equal(ui.status.textContent, 'Chat history cleared.');
    assert.equal(ui.close.focused, true);
});

test('keeps existing history and draft if browser storage cannot be cleared', () => {
    const ui = makeClearHistory({ fail: true });
    ui.clearAiHistory();
    assert.equal(ui.historyCount(), 2);
    assert.equal(ui.input.value, 'Unsent draft');
    assert.equal(ui.state.resets, 0);
    assert.match(ui.status.textContent, /Could not clear/);
});

test('does nothing when history is already empty', () => {
    const ui = makeClearHistory({ empty: true });
    ui.clearAiHistory();
    assert.equal(ui.removed.length, 0);
    assert.equal(ui.state.resets, 0);
});

test('clears the in-memory view in other tabs only for the matching removal', () => {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf("        window.addEventListener('storage', event => {");
    const end = code.indexOf('        if (aiHistoryList) {', start);
    assert.ok(start >= 0 && end > start);
    let listener;
    const calls = [];
    const status = { textContent: '' };
    const context = {
        window: { addEventListener: (type, callback) => { if (type === 'storage') listener = callback; } },
        aiHistoryStorageKey: 'pratapAiChatHistoryV1', aiHistoryPanel: { hidden: false },
        aiHistoryStatus: status, applyClearedAiHistory: open => calls.push(open)
    };
    vm.runInNewContext(code.slice(start, end), context);
    listener({ key: 'another-key', newValue: null });
    listener({ key: 'pratapAiChatHistoryV1', newValue: '[]' });
    assert.equal(calls.length, 0);
    listener({ key: 'pratapAiChatHistoryV1', newValue: null });
    assert.deepEqual(calls, [true]);
    assert.match(status.textContent, /another tab/);
});

test('disables the clear button for an empty list and enables it for saved chats', () => {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        const renderAiHistory =');
    const end = code.indexOf('        const persistAiMessage =', start);
    assert.ok(start >= 0 && end > start);
    const element = () => ({
        dataset: {}, classList: { toggle() {} }, children: [],
        setAttribute() {}, appendChild(child) { this.children.push(child); },
        append(...children) { this.children.push(...children); },
        replaceChildren() { this.children = []; }
    });
    const list = element();
    const clearButton = { disabled: false };
    const status = { textContent: 'Chat history cleared.' };
    const context = { document: { createElement: element }, aiHistoryList: list,
        aiHistoryClear: clearButton, aiHistoryStatus: status, Intl };
    const api = vm.runInNewContext(`let aiConversations = []; let currentConversationId = null;\n${code.slice(start, end)}\n({ renderAiHistory, addChat: () => aiConversations.push({ id: 'one', title: 'Question', updatedAt: 1 }) })`, context);
    api.renderAiHistory();
    assert.equal(clearButton.disabled, true);
    assert.match(list.children[0].textContent, /appear here/);
    api.addChat();
    api.renderAiHistory();
    assert.equal(clearButton.disabled, false);
    assert.equal(status.textContent, '');
});

test('reset invalidates a pending answer before clearing the current view', () => {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        const resetAiChat =');
    const end = code.indexOf('        const applyClearedAiHistory =', start);
    assert.ok(start >= 0 && end > start);
    const input = { value: 'Draft' };
    const state = { stopped: false, welcome: false };
    const context = {
        stopAiTyping: () => { state.stopped = true; }, setAiFormBusy() {},
        aiWindow: { setAttribute() {}, innerHTML: 'old' }, setAiToolsMenuOpen() {}, setAiHistoryOpen() {},
        aiToolShell: { classList: { remove() {} } }, addAiWelcomeMessage: () => { state.welcome = true; },
        aiInput: input, renderAiHistory() {}
    };
    const api = vm.runInNewContext(`let aiRequestToken = 3; let currentConversationId = 'one';\n${code.slice(start, end)}\n({ resetAiChat, token: () => aiRequestToken, current: () => currentConversationId })`, context);
    api.resetAiChat();
    assert.equal(api.token(), 4);
    assert.equal(api.current(), null);
    assert.equal(state.stopped, true);
    assert.equal(state.welcome, true);
});
