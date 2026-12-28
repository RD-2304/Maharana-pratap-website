const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const code = fs.readFileSync('jscript.js', 'utf8');
const sanitizeStart = code.indexOf('        const sanitizeAiReference =');
const sanitizeEnd = code.indexOf('        const addAiReference =', sanitizeStart);
assert.ok(sanitizeStart >= 0 && sanitizeEnd > sanitizeStart);
const sanitize = vm.runInNewContext(`${code.slice(sanitizeStart, sanitizeEnd)}\nsanitizeAiReference`, { URL });

test('accepts public HTTPS references and rejects unsafe or local URLs', () => {
    assert.equal(sanitize({ label: 'Article', url: 'https://example.org/article', kind: 'web' }).url, 'https://example.org/article');
    for (const url of ['javascript:alert(1)', 'http://example.org/', 'https://127.0.0.1/', 'https://localhost./', 'https://example.local/', 'https://user:pass@example.org/']) {
        assert.equal(sanitize({ label: 'Bad link', url }), null, url);
    }
});

test('retains Wikipedia attribution and renders safe book and website links', () => {
    const start = code.indexOf('        const addAiMessage =');
    const end = code.indexOf('        const addAiWelcomeMessage =', start);
    assert.ok(start >= 0 && end > start);
    const element = () => ({
        children: [], dataset: {}, classList: { add() {} },
        appendChild(child) { this.children.push(child); }, append(...items) { this.children.push(...items); },
        setAttribute() {}
    });
    const chat = { children: [], scrollHeight: 0, appendChild(child) { this.children.push(child); } };
    const context = { URL, document: { createElement: element }, aiWindow: chat, createAiMessageHeading: element,
        sanitizeAiReference: sanitize, stopAiTyping() {}, animateAiAnswer() {} };
    const addMessage = vm.runInNewContext(`${code.slice(start, end)}\naddAiMessage`, context);
    addMessage('Synergy AI', 'An answer.\n\nSource: Wikipedia · CC BY-SA', 'bot', { references: [
        { label: 'An article', url: 'https://example.org/article', kind: 'web' },
        { label: 'A book', url: 'https://openlibrary.org/works/OL123W', kind: 'book' },
        { label: 'Bad', url: 'javascript:alert(1)', kind: 'web' }
    ] });
    const message = chat.children[0];
    const credits = message.children.find(child => child.className === 'ai-text-credits');
    assert.match(credits.children[1].textContent, /Wikipedia.*CC BY-SA/);
    const panel = message.children.find(child => child.className === 'ai-references');
    const links = panel.children[1].children.map(item => item.children[0]);
    assert.equal(links.length, 2);
    assert.match(links[0].textContent, /Website: An article \(example.org\)/);
    assert.match(links[1].textContent, /Book: A book \(openlibrary.org\)/);
    assert.equal(links[0].target, '_blank');
    assert.equal(links[0].rel, 'noopener noreferrer');
    assert.match(panel.children[2].textContent, /not read their full text/);

    addMessage('Synergy AI', 'Old answer.\n\nSource: math.js web service', 'bot', { references: [
        { label: 'Calculation with math.js', url: 'https://api.mathjs.org/v4/?expr=2%2B3', kind: 'web' }
    ] });
    const oldAnswer = chat.children[1];
    assert.equal(oldAnswer.children.some(child => child.className === 'ai-text-credits'), false);
    assert.equal(oldAnswer.children.some(child => child.className === 'ai-references'), false);
    assert.equal(oldAnswer.children[1].textContent, 'Old answer.');

    addMessage('Synergy AI', 'No matching images were found on Wikimedia Commons for "masturbaution". Try a different name or description.', 'bot');
    assert.equal(chat.children[2].children[1].textContent, 'No matching images were found. Try a different name or description.');

    addMessage('Synergy AI', 'A simple answer.', 'bot');
    assert.equal(chat.children[3].children.some(child => child.className === 'ai-references'), false);
    addMessage('Synergy AI', 'A web answer.', 'bot', { references: [
        { label: 'Article', url: 'https://example.org/article', kind: 'web' }
    ] });
    assert.equal(chat.children[4].children.find(child => child.className === 'ai-references').children[0].textContent, 'References');
    addMessage('Synergy AI', 'A book answer.', 'bot', { references: [
        { label: 'Book', url: 'https://openlibrary.org/works/OL123W', kind: 'book' }
    ] });
    assert.equal(chat.children[5].children.find(child => child.className === 'ai-references').children[0].textContent, 'Related books');
});

test('retains valid references in saved chat history', () => {
    const loadStart = code.indexOf('        const loadAiConversations =');
    const loadEnd = code.indexOf('        const saveAiConversations =', loadStart);
    const persistStart = code.indexOf('        const persistAiMessage =');
    const persistEnd = code.indexOf('        const aiAnswers =', persistStart);
    assert.ok(loadStart >= 0 && loadEnd > loadStart && persistStart >= 0 && persistEnd > persistStart);
    let storage = '';
    const context = { aiHistoryStorageKey: 'history', aiHistoryLimit: 40, safeStorageGet: () => storage,
        sanitizeAiReference: sanitize, saveAiConversations() {}, renderAiHistory() {}, console };
    const api = vm.runInNewContext(`let aiConversations = [{ id: 'one', title: 'Question', updatedAt: 1, messages: [] }]; let currentConversationId = 'one';\n${code.slice(loadStart, loadEnd)}\n${code.slice(persistStart, persistEnd)}\n({ persistAiMessage, loadAiConversations, saved: () => JSON.stringify(aiConversations) })`, context);
    api.persistAiMessage('bot', 'Answer', '', [], '', false, [], [
        { label: 'Article', url: 'https://example.org/article', kind: 'web' },
        { label: 'Invalid', url: 'javascript:alert(1)', kind: 'web' }
    ]);
    storage = api.saved();
    const references = api.loadAiConversations()[0].messages[0].references;
    assert.equal(references.length, 1);
    assert.equal(references[0].url, 'https://example.org/article');
});
