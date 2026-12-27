const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('every assistant page permits the required APIs without opening all connections', () => {
    const pages = ['index.html', 'about.html', 'biography.html', 'battles.html', 'timeline.html', 'legacy.html', 'gallery.html', 'contact.html'];
    const services = ['https://en.wikipedia.org', 'https://commons.wikimedia.org', 'https://api.duckduckgo.com',
        'https://api.mathjs.org', 'https://api.dictionaryapi.dev', 'https://openlibrary.org'];
    for (const page of pages) {
        const html = fs.readFileSync(page, 'utf8');
        assert.match(html, /<script\s+src="jscript\.js"/i, page);
        const policy = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)?.[1];
        assert.ok(policy, `${page} must have a content security policy`);
        const directives = policy.split(';').map(value => value.trim());
        const connect = directives.find(value => value.startsWith('connect-src '));
        assert.ok(connect, `${page} must restrict connections`);
        const allowed = new Set(connect.split(/\s+/).slice(1));
        for (const service of services) assert.ok(allowed.has(service), `${page} must allow ${service}`);
        assert.ok(allowed.has("'self'"), page);
        assert.equal(allowed.has('*'), false, page);
        assert.equal(allowed.has('https:'), false, page);
        assert.ok(directives.includes("script-src 'self'"), `${page} must retain script restrictions`);
    }
});
