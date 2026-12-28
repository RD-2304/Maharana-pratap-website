const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('renders math steps and their continuation lines as separate sections', () => {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        const addAiMessage =');
    const end = code.indexOf('        const addAiWelcomeMessage =', start);
    assert.ok(start >= 0 && end > start);
    const element = () => ({
        children: [], classList: { add() {} },
        appendChild(child) { this.children.push(child); },
        replaceChildren(...children) { this.children = children; }
    });
    const chat = { children: [], appendChild(child) { this.children.push(child); } };
    let finish;
    const context = {
        document: { createElement: element }, aiWindow: chat,
        createAiMessageHeading: element,
        stopAiTyping() {}, animateAiAnswer(message, copy, text, callback) { finish = callback; }
    };
    const add = vm.runInNewContext(`${code.slice(start, end)}\naddAiMessage`, context);
    const answer = 'Answer: 20\n\nCalculation:\n1. Add: 2 + 3 = 5\n   This is inside the parentheses.\n2. Multiply: 5 × 4 = 20\n\nExplanation:\nUse the order of operations.';
    add('Synergy AI', answer, 'bot', { animate: true });
    const copy = chat.children[0].children[1];
    assert.deepEqual(copy.children.map(child => child.className), [
        'ai-math-result', 'ai-math-section-title', 'ai-math-step', 'ai-math-step',
        'ai-math-section-title', 'ai-math-explanation'
    ]);
    assert.match(copy.children[2].textContent, /inside the parentheses/);
    copy.children = [];
    finish();
    assert.equal(copy.children[3].textContent, '2. Multiply: 5 × 4 = 20');
    add('Synergy AI', 'A normal answer.', 'bot');
    assert.equal(chat.children[1].children[1].textContent, 'A normal answer.');
    add('Synergy AI', 'Answer: 36\n\nCalculation:\n1. Apply Vieta’s Formulas:\n   a + b + c = 6\n2. Solve:\n   a³ + b³ + c³ = 36\n\nExplanation:\nUse the coefficients.', 'bot');
    const formatted = chat.children[2].children[1];
    assert.equal(formatted.children[1].textContent, 'Step-by-Step Solution');
    assert.equal(formatted.children[2].children[0].textContent, '1. Apply Vieta’s Formulas:');
    assert.equal(formatted.children[2].children[1].textContent, '   a + b + c = 6');
});
