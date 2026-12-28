const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const code = fs.readFileSync('jscript.js', 'utf8');
const filtersStart = code.indexOf('        const blockedSexualQueryRegexes =');
const filtersEnd = code.indexOf('        const addAiWarning =', filtersStart);
const askStart = code.indexOf('        const askAi =');
assert.ok(askStart >= 0 && filtersStart > askStart && filtersEnd > filtersStart);

function makeAssistant() {
    const warnings = [];
    const calls = [];
    const context = {
        isKidsPoemRequest: () => false,
        addAiWarning: text => warnings.push(text),
        stopAiTyping: () => calls.push('started'),
        fetch: () => { calls.push('network'); throw new Error('Unexpected network request'); }
    };
    const api = vm.runInNewContext(`${code.slice(filtersStart, filtersEnd)}\n${code.slice(askStart, filtersStart)}\n({ isBlockedQuery, askAi })`, context);
    return { ...api, warnings, calls };
}

test('blocks explicit and abusive image requests before starting a search', async () => {
    const ui = makeAssistant();
    for (const question of [
        'show images of masturbation', 'images of masturabtion', 'images of masturbaution', 'photos of masturbating',
        'show MASTURBATION pictures', 'show mas\u200bturbation pictures',
        'show porn pictures', 'generate images of bitch', 'show f.u.c.k images'
    ]) {
        assert.equal(ui.isBlockedQuery(question), true, question);
        await ui.askAi(question);
    }
    assert.equal(ui.warnings.length, 9);
    assert.ok(ui.warnings.every(warning => /can’t help/i.test(warning) && !/wikimedia/i.test(warning)));
    assert.equal(ui.calls.length, 0);
});

test('does not block ordinary image and educational questions containing similar letters', () => {
    const ui = makeAssistant();
    for (const question of ['Who was Maharana Pratap?', 'Show images of Chetak', 'What is a sextant?', 'Who lived in Sussex?', 'What is a class?']) {
        assert.equal(ui.isBlockedQuery(question), false, question);
    }
});
