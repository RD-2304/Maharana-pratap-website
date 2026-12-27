const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('shows the deeper-answer hint only on eligible assistant messages', () => {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        const addAiMessage =');
    const end = code.indexOf('        const addAiWelcomeMessage =', start);
    assert.ok(start >= 0 && end > start);
    const element = () => ({ children: [], appendChild(child) { this.children.push(child); } });
    const chat = { children: [], scrollHeight: 0, appendChild(child) { this.children.push(child); } };
    const context = {
        document: { createElement: element },
        aiWindow: chat,
        createAiMessageHeading: element,
        stopAiTyping() {}, animateAiAnswer() {}
    };
    const addMessage = vm.runInNewContext(`${code.slice(start, end)}\naddAiMessage`, context);
    addMessage('Synergy AI', 'An answer.', 'bot', { suggestAdvanced: true });
    addMessage('Synergy AI', 'A detailed answer.', 'bot');
    const hint = chat.children[0].children.find(child => child.className === 'ai-advanced-hint');
    assert.match(hint.textContent, /Think harder.*\+ menu/);
    assert.equal(chat.children[1].children.some(child => child.className === 'ai-advanced-hint'), false);
});

test('preserves the hint setting when saved conversations are loaded', () => {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        const loadAiConversations =');
    const end = code.indexOf('        const saveAiConversations =', start);
    assert.ok(start >= 0 && end > start);
    const history = [{ id: 'one', title: 'Question', updatedAt: 1, messages: [
        { role: 'bot', content: 'Simple', suggestAdvanced: true },
        { role: 'bot', content: 'Advanced', suggestAdvanced: false },
        { role: 'user', content: 'Question', suggestAdvanced: true }
    ] }];
    const context = {
        safeStorageGet: () => JSON.stringify(history), aiHistoryStorageKey: 'history',
        aiHistoryLimit: 40, console
    };
    const loadHistory = vm.runInNewContext(`${code.slice(start, end)}\nloadAiConversations`, context);
    const messages = loadHistory()[0].messages;
    assert.equal(messages[0].suggestAdvanced, true);
    assert.equal(messages[1].suggestAdvanced, false);
    assert.equal(messages[2].suggestAdvanced, false);
});
