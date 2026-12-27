const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function makeTyping({ reducedMotion = false } = {}) {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        let finishAiTyping = null;');
    const end = code.indexOf('        const addAiMessage =', start);
    assert.ok(start >= 0 && end > start);
    const frames = new Map();
    const listeners = new Map();
    let nextFrame = 0;
    let scrollTop = 50;
    const chat = {
        scrollHeight: 100,
        clientHeight: 50,
        get scrollTop() { return scrollTop; },
        set scrollTop(value) { scrollTop = Math.max(0, Math.min(value, this.scrollHeight - this.clientHeight)); },
        addEventListener(type, callback) { listeners.set(type, callback); },
        removeEventListener(type, callback) { if (listeners.get(type) === callback) listeners.delete(type); },
        dispatch(type, event = {}) { listeners.get(type)?.(event); }
    };
    const context = {
        Intl,
        mediaMatches: () => reducedMotion,
        document: { createElement: () => ({}) },
        aiWindow: chat,
        window: {
            requestAnimationFrame: callback => { frames.set(++nextFrame, callback); return nextFrame; },
            cancelAnimationFrame: id => frames.delete(id)
        }
    };
    const api = vm.runInNewContext(`${code.slice(start, end)}\n({ animateAiAnswer, stopAiTyping })`, context);
    const classes = new Set();
    const copy = {
        textContent: 'A😀B',
        classList: { add: value => classes.add(value), remove: value => classes.delete(value) },
        setAttribute(name, value) { this[name] = value; },
        before(node) { this.accessibleText = node; }
    };
    const extra = { hidden: false };
    const message = { isConnected: true, querySelectorAll(selector) { this.supportingSelector = selector; return [extra]; } };
    const step = time => {
        const [id, callback] = frames.entries().next().value;
        frames.delete(id);
        callback(time);
    };
    return { ...api, copy, extra, message, classes, frames, step, chat, listeners };
}

test('reveals a new answer progressively without splitting emoji and exposes full text to assistive technology', () => {
    const ui = makeTyping();
    ui.animateAiAnswer(ui.message, ui.copy, 'A😀B');
    assert.equal(ui.copy.textContent, '');
    assert.equal(ui.copy['aria-hidden'], 'true');
    assert.equal(ui.copy.accessibleText.textContent, 'A😀B');
    assert.equal(ui.extra.hidden, true);
    assert.match(ui.message.supportingSelector, /\.ai-advanced-hint/);
    assert.match(ui.message.supportingSelector, /\.ai-poem-choices/);
    assert.match(ui.message.supportingSelector, /\.ai-references/);
    ui.step(0);
    ui.step(300);
    assert.equal(ui.copy.textContent, 'A');
    ui.step(600);
    assert.equal(ui.copy.textContent, 'A😀');
    ui.step(900);
    assert.equal(ui.copy.textContent, 'A😀B');
    assert.equal(ui.extra.hidden, false);
    assert.equal(ui.classes.has('is-typing'), false);
});

test('finishes immediately when interrupted and skips animation for reduced motion', () => {
    const ui = makeTyping();
    ui.animateAiAnswer(ui.message, ui.copy, 'A😀B');
    ui.stopAiTyping();
    assert.equal(ui.copy.textContent, 'A😀B');
    assert.equal(ui.extra.hidden, false);
    assert.equal(ui.frames.size, 0);
    assert.equal(ui.listeners.size, 0);
    const reduced = makeTyping({ reducedMotion: true });
    reduced.animateAiAnswer(reduced.message, reduced.copy, 'A😀B');
    assert.equal(reduced.copy.textContent, 'A😀B');
    assert.equal(reduced.frames.size, 0);
});

test('typing continues while the reader scrolls up and follows again at the bottom', () => {
    const ui = makeTyping();
    ui.animateAiAnswer(ui.message, ui.copy, 'A😀B');
    ui.step(0);
    ui.chat.dispatch('wheel', { deltaY: -20 });
    ui.chat.scrollTop = 40;
    ui.chat.dispatch('scroll');
    ui.chat.scrollHeight = 120;
    ui.step(300);
    assert.equal(ui.copy.textContent, 'A');
    assert.equal(ui.chat.scrollTop, 40);
    ui.step(600);
    assert.equal(ui.copy.textContent, 'A😀');
    assert.equal(ui.chat.scrollTop, 40);
    ui.chat.scrollTop = 70;
    ui.chat.dispatch('scroll');
    ui.chat.scrollHeight = 140;
    ui.step(900);
    assert.equal(ui.copy.textContent, 'A😀B');
    assert.equal(ui.chat.scrollTop, 90);
    assert.equal(ui.listeners.size, 0);
});

test('scrollbar and touch scrolling also pause automatic following', () => {
    const scrollbar = makeTyping();
    scrollbar.animateAiAnswer(scrollbar.message, scrollbar.copy, 'A😀B');
    scrollbar.step(0);
    scrollbar.chat.scrollTop = 45;
    scrollbar.step(300);
    assert.equal(scrollbar.chat.scrollTop, 45);
    assert.equal(scrollbar.copy.textContent, 'A');

    const touch = makeTyping();
    touch.animateAiAnswer(touch.message, touch.copy, 'A😀B');
    touch.step(0);
    touch.chat.dispatch('touchstart', { touches: [{ clientY: 100 }] });
    touch.chat.dispatch('touchmove', { touches: [{ clientY: 120 }] });
    touch.chat.scrollTop = 45;
    touch.chat.dispatch('scroll');
    touch.step(300);
    assert.equal(touch.chat.scrollTop, 45);
    assert.equal(touch.copy.textContent, 'A');
});
