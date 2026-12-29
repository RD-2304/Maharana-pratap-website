const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const script = fs.readFileSync('jscript.js', 'utf8');

function openSite(storage = new Map()) {
    const events = {};
    const tracks = [];
    const addEventListener = (name, listener) => { events[name] = listener; };
    const location = new URL('https://example.org/tribute/index.html');
    const history = {
        pushState(state, _, url) {
            this.state = state;
            location.href = url.href;
        }
    };
    const head = { querySelectorAll: () => [], append() {} };
    const body = { classList: { toggle() {}, contains: () => false }, appendChild() {} };
    const document = {
        addEventListener, body, head,
        querySelector: () => ({ replaceWith() {}, focus() {} }),
        createElement(tag) {
            if (tag === 'button') {
                return { classList: { toggle() {} }, setAttribute() {}, addEventListener() {} };
            }
            const track = {
                currentTime: 0, starts: 0,
                async play() { this.starts++; this.paused = false; },
                pause() { this.paused = true; }
            };
            tracks.push(track);
            return track;
        }
    };
    const context = vm.createContext({
        location, history, document, URL, AbortController,
        window: {
            addEventListener, scrollTo() {},
            sessionStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) }
        },
        fetch: async url => ({ ok: true, text: async () => url.pathname }),
        DOMParser: class {
            parseFromString(title) {
                return { title, body, head, querySelector: selector => selector.startsWith('body >') ? {} : null };
            }
        }
    });
    vm.runInContext(script, context);
    // Exercise the actual startup and routing code without building unrelated widgets.
    for (const name of ['ensureAssistantMarkup', 'initAssistant', 'initPageControls', 'initWikiSearch', 'initPageContent']) {
        context[name] = () => {};
    }
    context.initVisitorPresence = () => () => {};
    events.DOMContentLoaded();
    const click = (file, options = {}) => {
        let intercepted = false;
        const link = { href: new URL(file, location).href, hasAttribute: () => false };
        events.click({
            target: { closest: () => link }, button: 0,
            preventDefault: () => { intercepted = true; }, ...options
        });
        return intercepted;
    };
    return { events, tracks, click, location, history, document };
}

test('internal links, quick successive clicks and Back keep a single playing track', async () => {
    const site = openSite();
    const [track] = site.tracks;
    track.currentTime = 42.75;
    track.muted = true;
    assert.equal(site.click('gallery.html'), true);
    await new Promise(setImmediate);
    assert.equal(site.document.title, '/tribute/gallery.html');
    site.click('about.html');
    site.click('timeline.html');
    await new Promise(setImmediate);
    assert.equal(site.document.title, '/tribute/timeline.html');
    assert.equal(site.history.state.sitePage, 2);
    site.location.pathname = '/tribute/gallery.html';
    site.history.state = { sitePage: 1 };
    site.events.popstate();
    await new Promise(setImmediate);
    assert.equal(site.document.title, '/tribute/gallery.html');
    assert.equal(site.tracks.length, 1);
    assert.equal(track.starts, 1);
    assert.equal(track.paused, false);
    assert.equal(track.currentTime, 42.75);
    assert.equal(track.muted, true);
    assert.equal(site.click('index.html', { ctrlKey: true }), false);
    assert.equal(site.click('https://elsewhere.example/tribute/gallery.html'), false);
});

test('full reload and back-forward cache restore the latest position in this tab', () => {
    const storage = new Map();
    const first = openSite(storage);
    first.tracks[0].currentTime = 27.5;
    first.events.pagehide();
    assert.equal(first.tracks[0].paused, true);
    const next = openSite(storage);
    assert.equal(next.tracks[0].currentTime, 27.5);
    next.tracks[0].currentTime = 33;
    next.events.pagehide();
    first.events.pageshow({ persisted: true });
    assert.equal(first.tracks[0].currentTime, 33);
    assert.equal(first.tracks[0].paused, false);
    assert.equal(openSite().tracks[0].currentTime, 0);
});
