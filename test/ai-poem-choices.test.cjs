const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('renders selectable poem choices and keeps the composer draft', () => {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        const addAiMessage =');
    const end = code.indexOf('        const addAiWelcomeMessage =', start);
    assert.ok(start >= 0 && end > start);
    const element = () => ({
        children: [], attributes: {}, listeners: {},
        setAttribute(name, value) { this.attributes[name] = value; },
        appendChild(child) { this.children.push(child); },
        append(...children) { this.children.push(...children); },
        addEventListener(type, callback) { this.listeners[type] = callback; }
    });
    const chat = { children: [], scrollHeight: 0, appendChild(child) { this.children.push(child); } };
    const calls = [];
    const context = {
        document: { createElement: element }, aiWindow: chat, createAiMessageHeading: element,
        kidsPoems: [{ title: 'Moonlight on the Floor' }, { title: 'A Pocket of Stars' }],
        askAi: (...args) => calls.push(args), stopAiTyping() {}, animateAiAnswer() {}
    };
    const addMessage = vm.runInNewContext(`${code.slice(start, end)}\naddAiMessage`, context);
    addMessage('Synergy AI', 'Choose one to read:', 'bot', {
        poemChoices: ['Moonlight on the Floor', 'A Pocket of Stars', 'Unknown title']
    });
    const choices = chat.children[0].children.find(child => child.className === 'ai-poem-choices');
    assert.equal(choices.children.length, 2);
    assert.equal(choices.attributes.role, 'group');
    assert.equal(choices.children[0].attributes['aria-label'], 'Read Moonlight on the Floor');
    choices.children[0].listeners.click();
    assert.equal(calls[0][0], 'Moonlight on the Floor');
    assert.equal(calls[0][2].preserveComposer, true);
});

test('saves and reloads the chosen titles with chat history', () => {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const loadStart = code.indexOf('        const loadAiConversations =');
    const loadEnd = code.indexOf('        const saveAiConversations =', loadStart);
    const persistStart = code.indexOf('        const persistAiMessage =');
    const persistEnd = code.indexOf('        const aiAnswers =', persistStart);
    assert.ok(loadStart >= 0 && loadEnd > loadStart && persistStart >= 0 && persistEnd > persistStart);
    let storage = '';
    const context = {
        aiHistoryStorageKey: 'history', aiHistoryLimit: 40,
        safeStorageGet: () => storage, sanitizeAiReference: reference => reference, console,
        saveAiConversations() {}, renderAiHistory() {}
    };
    const api = vm.runInNewContext(`let aiConversations = [{ id: 'one', title: 'Question', updatedAt: 1, messages: [] }]; let currentConversationId = 'one';\n${code.slice(loadStart, loadEnd)}\n${code.slice(persistStart, persistEnd)}\n({ persistAiMessage, loadAiConversations, saved: () => JSON.stringify(aiConversations) })`, context);
    api.persistAiMessage('bot', 'Choose one:', '', [], '', false, ['Moonlight on the Floor', 'A Pocket of Stars']);
    storage = api.saved();
    const choices = api.loadAiConversations()[0].messages[0].poemChoices;
    assert.deepEqual(Array.from(choices), ['Moonlight on the Floor', 'A Pocket of Stars']);
});
