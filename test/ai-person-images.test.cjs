const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function makePortraitTools(fetchAiSource) {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        const getPersonTopic =');
    const end = code.indexOf('        const askAi =', start);
    assert.ok(start >= 0 && end > start);
    const context = {
        URL, fetchAiSource,
        normalizeTopicTitle: title => (title || '').normalize('NFKC').toLowerCase().replace(/[_\s]+/g, ' ').replace(/[^\p{L}\p{N} ]/gu, '').trim(),
        cleanCommonsMetadata: value => (value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
        isAllowedAiImageSource: source => {
            try { return ['https://thumb.wikimedia.org', 'https://upload.wikimedia.org'].includes(new URL(source).origin); } catch { return false; }
        },
        isAllowedCommonsSourcePage: source => {
            try { const url = new URL(source); return url.origin === 'https://commons.wikimedia.org' && url.pathname.startsWith('/wiki/File:'); } catch { return false; }
        }
    };
    const mathStart = code.indexOf('        const getMathExpression =');
    const mathEnd = code.indexOf('        // Evaluate simple decimal arithmetic', mathStart);
    const dictionaryStart = code.indexOf('        const getDictionaryWord =');
    const dictionaryEnd = code.indexOf('        const lookupDictionary =', dictionaryStart);
    const bookStart = code.indexOf('        const getBookQuery =');
    const bookEnd = code.indexOf('        const lookupBooks =', bookStart);
    assert.ok(mathStart >= 0 && mathEnd > mathStart && dictionaryEnd > dictionaryStart && bookEnd > bookStart);
    const classifiers = code.slice(mathStart, mathEnd) + code.slice(dictionaryStart, dictionaryEnd) + code.slice(bookStart, bookEnd);
    return vm.runInNewContext(`${classifiers}\n${code.slice(start, end)}\n({ getPersonTopic, getPersonTopicForAnswer, getPersonImages, portraitMatchesAnswer })`, context);
}

function wikiPage(title, category = 'Category:1907 births') {
    return { query: { pages: { 1: { title, pageimage: 'Portrait.jpg',
        thumbnail: { source: 'https://thumb.wikimedia.org/portrait.jpg' }, categories: [{ title: category }] } } } };
}

function commonsFile(license = 'CC BY-SA 4.0') {
    return { query: { pages: { 2: { imageinfo: [{
        url: 'https://upload.wikimedia.org/portrait.jpg',
        descriptionurl: 'https://commons.wikimedia.org/wiki/File:Portrait.jpg',
        extmetadata: { Artist: { value: '<a>Artist Name</a>' }, LicenseShortName: { value: license }, AttributionRequired: { value: 'true' } }
    }] } } } };
}

test('finds and credits the matching human article image', async () => {
    const calls = [];
    const tools = makePortraitTools(async input => {
        const url = new URL(input);
        calls.push(url);
        return url.hostname === 'en.wikipedia.org' ? wikiPage('Bhagat Singh') : commonsFile();
    });
    assert.equal(tools.getPersonTopic('Who was Bhagat Singh?'), 'Bhagat Singh');
    const [image] = await tools.getPersonImages('Bhagat Singh');
    assert.equal(image.kind, 'person');
    assert.equal(image.subject, 'Bhagat Singh');
    assert.equal(image.artist, 'Artist Name');
    assert.equal(image.license, 'CC BY-SA 4.0');
    assert.equal(calls[1].searchParams.get('titles'), 'File:Portrait.jpg');
    assert.equal(tools.portraitMatchesAnswer(image, 'Bhagat Singh: An Indian revolutionary.'), true);
    assert.equal(tools.portraitMatchesAnswer(image, 'Mahatma Gandhi: Another person.'), false);
});

test('supports living figures and ancient historical people', async () => {
    const living = makePortraitTools(async input => new URL(input).hostname === 'en.wikipedia.org'
        ? wikiPage('Virat Kohli', 'Category:Living people') : commonsFile());
    const ancient = makePortraitTools(async input => new URL(input).hostname === 'en.wikipedia.org'
        ? wikiPage('Julius Caesar', 'Category:100 BC births') : commonsFile());
    assert.equal((await living.getPersonImages('Virat Kohli'))[0].subject, 'Virat Kohli');
    assert.equal((await ancient.getPersonImages('Julius Caesar'))[0].subject, 'Julius Caesar');
});

test('does not attach portraits for non-people, unrelated pages, or unavailable credits', async () => {
    let calls = 0;
    const nonPerson = makePortraitTools(async () => { calls++; return wikiPage('Battle of Haldighati', 'Category:Battles'); });
    assert.equal((await nonPerson.getPersonImages('Battle of Haldighati')).length, 0);
    assert.equal(calls, 1);
    const wrongPerson = makePortraitTools(async () => wikiPage('Another Person'));
    assert.equal((await wrongPerson.getPersonImages('Bhagat Singh')).length, 0);
    const noLicense = makePortraitTools(async input => new URL(input).hostname === 'en.wikipedia.org' ? wikiPage('Bhagat Singh') : commonsFile(''));
    assert.equal((await noLicense.getPersonImages('Bhagat Singh')).length, 0);
});

test('returns up to three relevant, credited, distinct images for the matched person', async () => {
    const makeFile = (title, index, sha1, license = 'CC BY-SA 4.0') => ({
        title, index, imageinfo: [{
            thumburl: `https://thumb.wikimedia.org/${index}.jpg`,
            url: `https://upload.wikimedia.org/${index}.jpg`,
            descriptionurl: `https://commons.wikimedia.org/wiki/File:Portrait_${index}.jpg`,
            sha1, extmetadata: { Artist: { value: 'Artist Name' }, LicenseShortName: { value: license } }
        }]
    });
    const primary = commonsFile();
    primary.query.pages[2].imageinfo[0].sha1 = 'primary-hash';
    const search = { query: { pages: {
        duplicate: makeFile('File:Bhagat Singh duplicate.jpg', 1, 'primary-hash'),
        unrelated: makeFile('File:Other Person.jpg', 2, 'other-hash'),
        newspaper: makeFile('File:Bhagat Singh newspaper.jpg', 3, 'paper-hash'),
        first: makeFile('File:Bhagat Singh 1929.jpg', 4, 'first-hash'),
        unlicensed: makeFile('File:Bhagat Singh missing.jpg', 5, 'missing-hash', ''),
        second: makeFile('File:Sketch of Bhagat Singh.jpg', 6, 'second-hash'),
        third: makeFile('File:Bhagat Singh other.jpg', 7, 'third-hash')
    } } };
    const tools = makePortraitTools(async input => {
        const url = new URL(input);
        if (url.hostname === 'en.wikipedia.org') return wikiPage('Bhagat Singh');
        return url.searchParams.has('generator') ? search : primary;
    });
    const images = await tools.getPersonImages('Bhagat Singh');
    assert.equal(images.length, 3);
    assert.equal(images[0].subject, 'Bhagat Singh');
    assert.match(images[1].name, /Bhagat Singh 1929/);
    assert.match(images[2].name, /Sketch of Bhagat Singh/);
    assert.equal(new Set(images.map(image => image.imageHash)).size, 3);
    assert.ok(images.every(image => image.license && image.artist));
});

test('keeps available alternatives if the main image lookup fails', async () => {
    const alternative = commonsFile();
    alternative.query.pages[2].title = 'File:Bhagat Singh portrait.jpg';
    alternative.query.pages[2].imageinfo[0].thumburl = 'https://thumb.wikimedia.org/portrait.jpg';
    const tools = makePortraitTools(async input => {
        const url = new URL(input);
        if (url.hostname === 'en.wikipedia.org') return wikiPage('Bhagat Singh');
        if (url.searchParams.has('generator')) return alternative;
        throw new Error('Main file unavailable');
    });
    const images = await tools.getPersonImages('Bhagat Singh');
    assert.equal(images.length, 1);
    assert.match(images[0].name, /Bhagat Singh portrait/);
});

test('recognizes person questions but avoids ambiguous relationships and calculations', () => {
    const tools = makePortraitTools(async () => null);
    assert.equal(tools.getPersonTopic('Tell me about Virat Kohli'), 'Virat Kohli');
    assert.equal(tools.getPersonTopic('Why did Maharana Pratap resist Akbar?'), 'Maharana Pratap resist Akbar');
    assert.equal(tools.getPersonTopic('Who was the father of Maharana Pratap?'), null);
    assert.equal(tools.getPersonTopic('Calculate 2+2'), null);
    assert.equal(tools.getPersonTopic('What happened at Haldighati?'), null);
    assert.equal(tools.getPersonTopicForAnswer('books about Maharana Pratap'), null);
    assert.equal(tools.getPersonTopicForAnswer('What is the meaning of courage?'), null);
    assert.equal(tools.getPersonTopicForAnswer('sqrt(16)'), null);
    assert.equal(tools.getPersonTopicForAnswer('Who was Maharana Pratap?'), 'Maharana Pratap');
});

test('renders multiple portraits as a compact credited image grid', () => {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        const addAiMessage =');
    const end = code.indexOf('        const addAiWelcomeMessage =', start);
    assert.ok(start >= 0 && end > start);
    const element = () => ({
        children: [], dataset: {}, classes: [],
        classList: { values: [], add(value) { this.values.push(value); } },
        appendChild(child) { this.children.push(child); },
        append(...children) { this.children.push(...children); },
        setAttribute() {}
    });
    const chat = { children: [], scrollHeight: 0, appendChild(child) { this.children.push(child); } };
    const context = {
        document: { createElement: element }, aiWindow: chat, createAiMessageHeading: element,
        isAllowedAiImageSource: () => true, isAllowedCommonsSourcePage: () => true,
        stopAiTyping() {}, animateAiAnswer() {}
    };
    const addMessage = vm.runInNewContext(`${code.slice(start, end)}\naddAiMessage`, context);
    const firstImage = {
        kind: 'person', name: 'Image associated with Bhagat Singh', src: 'https://thumb.wikimedia.org/portrait.jpg',
        fullSrc: 'https://upload.wikimedia.org/portrait.jpg', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Portrait.jpg',
        artist: 'Artist Name', license: 'CC BY-SA 4.0'
    };
    addMessage('Synergy AI', 'Bhagat Singh: An Indian revolutionary.', 'bot', { images: [firstImage, { ...firstImage, name: 'Another portrait' }] });
    const grid = chat.children[0].children.find(child => child.className === 'ai-image-results');
    assert.ok(grid.classList.values.includes('is-person-portrait'));
    assert.equal(grid.children.length, 2);
    const card = grid.children[0];
    assert.ok(card.children.some(child => child.className === 'ai-image-credit' && child.textContent.includes('Artist Name')));
    assert.ok(card.children.some(child => child.className === 'ai-image-source'));
});
