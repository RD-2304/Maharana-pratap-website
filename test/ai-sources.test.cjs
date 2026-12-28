const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function makeAssistant(fetch, fetchWikipediaTopic = async () => null, useWikipediaApi = false, useHistory = false) {
    const code = fs.readFileSync('jscript.js', 'utf8');
    const start = code.indexOf('        const fetchAiSource =');
    const end = code.indexOf('        const resetAiChat =', start);
    assert.ok(start >= 0 && end > start);
    const context = {
        URL, AbortController, fetch, window: { setTimeout, clearTimeout, fetch },
        console: { error() {} },
        normalizeUserQuery: value => value.toLowerCase().trim(),
        getConversationAnswer: () => 'hello',
        fetchWikipediaTopic,
        ...(useHistory ? {} : { isPratapHistoryQuestion: () => false })
    };
    const wikiStart = code.indexOf('        const fetchWikipediaTopic =');
    const wikiEnd = code.indexOf('        const buildWikipediaAnswer =', wikiStart);
    const wikiCode = useWikipediaApi ? code.slice(wikiStart, wikiEnd) : '';
    const answerStart = code.indexOf('        const aiAnswers =');
    const historyStart = code.indexOf('        const isPratapHistoryQuestion =');
    const historyEnd = code.indexOf('        const getAiResources =', historyStart);
    const scoringStart = code.indexOf('        const scoreKeywordList =');
    const scoringEnd = code.indexOf('        const getConversationAnswer =', scoringStart);
    const historyCode = useHistory ? code.slice(answerStart, historyStart) + code.slice(historyStart, historyEnd) + code.slice(scoringStart, scoringEnd) : '';
    return vm.runInNewContext(`${historyCode}\n${wikiCode}\n${code.slice(start, end)}\nresolveAiAnswer`, context);
}

function response(body, status = 200) {
    return { status, ok: status >= 200 && status < 300, json: async () => body, text: async () => body };
}

test('routes calculations, English definitions, books and topics to their services', async () => {
    const requests = [];
    const assistant = makeAssistant(async (input, options) => {
        const url = new URL(input);
        requests.push(url);
        assert.equal(options.credentials, 'omit');
        assert.equal(options.redirect, 'error');
        if (url.hostname === 'api.mathjs.org') return response('20');
        if (url.hostname === 'api.dictionaryapi.dev') return response([{ word: 'courage', meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'bravery' }] }] }]);
        if (url.hostname === 'openlibrary.org') return response({ docs: [{ title: 'Maharana Pratap', author_name: ['A Writer'], first_publish_year: 2003 }] });
        return response({ Heading: 'Mewar', AbstractText: 'A historical kingdom.', AbstractSource: 'Wikipedia' });
    });
    const mathReferences = [];
    const calculated = await assistant('calculate (2 + 3) * 4', { references: mathReferences, advanced: true });
    assert.match(calculated, /^\(2 \+ 3\) \* 4 = 20/);
    assert.match(calculated, /Calculation:\n1\. 2 \+ 3 = 5\n2\. 5 × 4 = 20/);
    assert.match(calculated, /Explanation:[\s\S]*order of operations/);
    assert.doesNotMatch(calculated, /math\.js/i);
    assert.equal(mathReferences.length, 0);
    assert.match(await assistant('define courage'), /bravery[\s\S]*Free Dictionary/);
    assert.match(await assistant('books about Maharana Pratap'), /A Writer/);
    assert.match(await assistant('Mewar'), /historical kingdom/);
    assert.deepEqual(requests.map(url => url.hostname), ['api.mathjs.org', 'api.dictionaryapi.dev', 'openlibrary.org', 'api.duckduckgo.com']);
    assert.equal(requests[0].searchParams.get('expr'), '(2 + 3) * 4');
    assert.equal(requests[2].searchParams.get('q'), 'Maharana Pratap');
});

test('routes natural dictionary questions and mathematical expressions without credentials', async () => {
    const requests = [];
    const assistant = makeAssistant(async (input, options) => {
        const url = new URL(input);
        requests.push(url);
        assert.equal(options.credentials, 'omit');
        if (url.hostname === 'api.mathjs.org') return response('4');
        return response([{ word: 'courage', meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'bravery' }] }] }]);
    });
    assert.match(await assistant('What is the meaning of courage?'), /bravery/);
    assert.match(await assistant("What's the definition of courage?"), /bravery/);
    assert.match(await assistant('sqrt(16)'), /sqrt\(16\) = 4/);
    assert.deepEqual(requests.map(url => url.hostname), ['api.dictionaryapi.dev', 'api.dictionaryapi.dev', 'api.mathjs.org']);
    assert.equal(requests.some(url => /(?:api[_-]?key|token)=/i.test(url.search)), false);
});

test('understands common math, dictionary and book question wording', async () => {
    const requests = [];
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        requests.push(url);
        if (url.hostname === 'api.mathjs.org') return response('4');
        if (url.hostname === 'api.dictionaryapi.dev') return response([{ word: 'courage', meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'bravery' }] }] }]);
        return response({ docs: url.searchParams.get('q') === 'Maharana Pratap'
            ? [{ title: 'Maharana Pratap of Mewar', author_name: ['A Historian'] }]
            : [{ title: 'The Hobbit', author_name: ['J. R. R. Tolkien'] }] });
    });
    const squareRoot = await assistant('What is the square root of 16?', { advanced: true });
    assert.match(squareRoot, /sqrt\(16\) = 4/);
    assert.match(squareRoot, /Calculation:[\s\S]*4 × 4 = 16/);
    const multiplication = await assistant('solve 9 × 9', { advanced: true });
    assert.match(multiplication, /^9 \* 9 = 81/);
    assert.match(multiplication, /Calculation:\n1\. 9 × 9 = 81/);
    assert.match(multiplication, /Explanation:[\s\S]*multiplication/);
    assert.match(await assistant('look up courage'), /bravery/);
    assert.match(await assistant('Can you recommend books about Maharana Pratap?'), /Maharana Pratap of Mewar/);
    assert.equal(requests.find(url => url.hostname === 'openlibrary.org').searchParams.get('q'), 'Maharana Pratap');
    assert.match(await assistant('Who wrote the book The Hobbit?'), /J\. R\. R\. Tolkien/);
    const bookRequests = requests.filter(url => url.hostname === 'openlibrary.org');
    assert.equal(bookRequests[1].searchParams.get('q'), 'The Hobbit');
});

test('reports an invalid math expression separately from a service outage', async () => {
    const assistant = makeAssistant(async () => response('Syntax error', 400));
    assert.match(await assistant('calculate sqrt(16'), /could not evaluate/i);
});

test('uses short math answers normally and shows working in Think harder mode', async () => {
    const assistant = makeAssistant(async () => response('20'));
    const cubic = 'Let a, b, and c be the roots of the polynomial x³ - 6x² + 11x - 6 = 0. What is the value of a³ + b³ + c³?';
    const integral = String.raw`\int_{0}^{\pi/2} \frac{\sin^3 x}{\sin^3 x + \cos^3 x} dx`;
    for (const question of ['2 + 2', '(2 + 3) * 4', cubic, integral]) {
        const short = await assistant(question);
        const advanced = await assistant(question, { advanced: true });
        assert.doesNotMatch(short, /Calculation:|Explanation:/, question);
        assert.match(advanced, /Calculation:[\s\S]*Explanation:/, question);
        assert.equal(short.split('\n')[0], advanced.split('\n')[0]);
    }
});

test('calculates simple expressions exactly without depending on math.js', async () => {
    let requests = 0;
    const assistant = makeAssistant(async () => { requests++; throw new Error('offline'); });
    const wholeNumbers = await assistant('2+2=', { advanced: true });
    assert.match(wholeNumbers, /^2\+2 = 4/);
    assert.match(wholeNumbers, /Calculation:[\s\S]*2 \+ 2 = 4[\s\S]*Explanation:/);
    const decimals = await assistant('0.1 + 0.2', { advanced: true });
    assert.match(decimals, /^0\.1 \+ 0\.2 = 0\.3/);
    assert.match(decimals, /0\.1 \+ 0\.2 = 0\.3/);
    const largeNumbers = await assistant('999999999999999999 + 1', { advanced: true });
    assert.match(largeNumbers, /^999999999999999999 \+ 1 = 1000000000000000000/);
    const division = await assistant('1 / 8', { advanced: true });
    assert.match(division, /^1 \/ 8 = 0\.125/);
    assert.match(division, /1 ÷ 8 = 0\.125/);
    const divideByZero = await assistant('1 / 0', { advanced: true });
    assert.match(divideByZero, /^1 \/ 0 = undefined/);
    assert.match(divideByZero, /Division by zero is undefined/);
    assert.equal(requests, 0);
    assert.match(await assistant('2 + 3 * 4'), /Calculator is unavailable/);
    assert.equal(requests, 1);
});

test('solves structured school-math questions locally and keeps full working in Think harder mode', async () => {
    let requests = 0;
    const assistant = makeAssistant(async () => { requests += 1; throw new Error('A school-math answer should not need a network request.'); });

    const percentage = await assistant('What is 25% of 480?', { advanced: true });
    assert.match(percentage, /^Answer: 120/);
    assert.match(percentage, /Calculation:[\s\S]*25 ÷ 100/);

    assert.match(await assistant('Find 3/4 of 200'), /^Answer: 150/);
    assert.match(await assistant('20 is what percent of 80?'), /^Answer: 25%/);
    assert.match(await assistant('Simplify the ratio 12:18'), /^Answer: 2:3/);
    assert.match(await assistant('Divide 100 in the ratio 2:3'), /^Answer: 40 and 60/);
    assert.match(await assistant('Solve 3x + 5 = 20'), /^Answer: x = 5/);
    assert.match(await assistant('Find the average of 12, 15 and 18'), /^Answer: 15/);
    assert.match(await assistant('Find the HCF of 24 and 36'), /^Answer: 12/);
    assert.match(await assistant('Find the area of a rectangle with length 12 cm and width 5 cm'), /^Answer: 60 cm²/);
    assert.match(await assistant('Find the area of a circle with radius 7 cm'), /^Answer: 49π cm²/);
    assert.match(await assistant('Convert 2.5 km to m'), /^Answer: 2500 m/);
    assert.equal(requests, 0);

    const short = await assistant('Find 3/4 of 200');
    assert.equal(short, 'Answer: 150');
});

test('sends non-terminating division to math.js instead of presenting a rounded result as exact', async () => {
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        assert.equal(url.hostname, 'api.mathjs.org');
        assert.equal(url.searchParams.get('expr'), '1 / 3');
        return response('0.3333333333333333');
    });
    const answer = await assistant('1 / 3');
    assert.match(answer, /0\.3333333333333333/);
    assert.match(answer, /may be rounded/);
});

test('does not display inaccurate intermediate calculations for large or fractional numbers', async () => {
    const assistant = makeAssistant(async input => {
        const expression = new URL(input).searchParams.get('expr');
        if (expression === '(1 / 3) * 3') return response('1');
        if (expression === '(9007199254740992 - 9007199254740991) * 2') return response('2');
        throw new Error('unexpected request');
    });
    for (const expression of ['(1 / 3) * 3', '(9007199254740992 - 9007199254740991) * 2']) {
        const answer = await assistant(expression, { advanced: true });
        assert.match(answer, /detailed breakdown is not available/i);
        assert.doesNotMatch(answer, /1\. .* = /);
    }
    const exact = await assistant('-999999999999999999 + 1', { advanced: true });
    assert.match(exact, /-999999999999999999 \+ 1 = -999999999999999998/);
    assert.doesNotMatch(exact, /Change the sign/);
});

test('explains sums of cubes of roots of monic cubics using Vieta’s formulas', async () => {
    let requests = 0;
    const assistant = makeAssistant(async () => { requests++; throw new Error('offline'); });
    const answer = await assistant('Let a, b, and c be the roots of the polynomial x³ - 6x² + 11x - 6 = 0. What is the value of a³ + b³ + c³?', { advanced: true });
    assert.match(answer, /Answer: 36/);
    assert.match(answer, /a \+ b \+ c = .* = 6/);
    assert.match(answer, /ab \+ bc \+ ca = q = 11/);
    assert.match(answer, /abc = .* = 6/);
    assert.match(answer, /Use the Algebraic Identity/);
    assert.match(answer, /a³ \+ b³ \+ c³ = 18 \+ \(18\) = 36/);
    assert.match(answer, /\(x − 1\)\(x − 2\)\(x − 3\)/);
    const repeatedRoots = await assistant('Let a, b, and c be the roots of the polynomial x^3 - 3x^2 + 3x - 1 = 0. Find a^3 + b^3 + c^3');
    assert.match(repeatedRoots, /Answer: 3/);
    const sparse = await assistant('Let a, b, and c be the roots of the polynomial x^3 + 1 = 0. Find a^3 + b^3 + c^3');
    assert.match(sparse, /Answer: -3/);
    assert.doesNotMatch(sparse, /\(x − 1\)\(x − 2\)\(x − 3\)/);
    assert.equal(requests, 0);
});

test('solves and explains reciprocal questions with quadratic surds', async () => {
    let requests = 0;
    const assistant = makeAssistant(async () => { requests++; throw new Error('offline'); });
    const question = String.raw`If \(x = 8 - 3\sqrt{7}\), find the value of \(x + \frac{1}{x}\). [[1](https://example.com/source)]`;
    assert.equal(await assistant(question), 'Answer: 16');
    const detailed = await assistant(question, { advanced: true });
    assert.match(detailed, /Answer: 16/);
    assert.match(detailed, /8 − 3√7/);
    assert.match(detailed, /8 \+ 3√7/);
    assert.match(detailed, /8² − 3² × 7 = 1/);
    assert.match(detailed, /x \+ 1\/x = 16/);
    assert.equal(await assistant('If x = 2 + sqrt(3), find x + 1/x'), 'Answer: 4');
    assert.equal(await assistant('If x = 3 - √2, find x + 1/x'), 'Answer: (24 − 6√2) / (7)');
    assert.equal(await assistant('If x = 1 + √2, find x + 1/x'), 'Answer: 2√2');
    assert.match(await assistant('If x = 1 - √1, find x + 1/x'), /cannot yet solve/);
    assert.equal(requests, 0);
});

test('explains symmetric trigonometric integrals and refuses different calculus problems', async () => {
    let requests = 0;
    const assistant = makeAssistant(async () => { requests++; throw new Error('offline'); });
    const question = String.raw`explain this equation \(\int_{0}^{\pi/2} \frac{\sin^3 x}{\sin^3 x + \cos^3 x} \, dx\)`;
    const answer = await assistant(question, { advanced: true });
    assert.match(answer, /Answer: π\/4/);
    assert.match(answer, /substitute x = π\/2 − t/i);
    assert.match(answer, /2I = ∫₀\^\(π\/2\) 1 dt = π\/2/);
    assert.match(answer, /Explanation:[\s\S]*swaps sine and cosine/);
    const escaped = String.raw`explain this equation \\(\\int\\_{0}^{\\pi/2} \\frac{\\sin^3 x}{\\sin^3 x + \\cos^3 x} \\, dx\\)`;
    assert.match(await assistant(escaped), /Answer: π\/4/);
    const variant = await assistant(String.raw`solve \int_{0}^{\pi/2} \frac{\sin^{4} y}{\sin^{4} y + \cos^{4} y} dy`, { advanced: true });
    assert.match(variant, /Answer: π\/4/);
    assert.match(variant, /sin\^4\(y\)/);
    const tVariable = await assistant(String.raw`\int_{0}^{\pi/2} \frac{\sin^3 t}{\sin^3 t + \cos^3 t} dt`, { advanced: true });
    assert.match(tVariable, /Substitute t = π\/2 − u/);
    const differentPower = await assistant(String.raw`\int_{0}^{\pi/2} \frac{\sin^3 x}{\sin^3 x + \cos^2 x} dx`);
    assert.match(differentPower, /cannot solve and explain/i);
    assert.doesNotMatch(differentPower, /π\/4/);
    const differentBound = await assistant(String.raw`\int_{0}^{\pi} \frac{\sin^3 x}{\sin^3 x + \cos^3 x} dx`);
    assert.match(differentBound, /cannot solve and explain/i);
    assert.match(await assistant('differentiate x squared'), /cannot solve and explain/i);
    assert.equal(requests, 0);
});

test('serves the original children’s poem collection by topic or title without network requests', async () => {
    let requests = 0;
    const assistant = makeAssistant(async () => { requests++; throw new Error('offline'); });
    const list = await assistant('List all poems for kids');
    assert.equal(list.kind, 'poemChoices');
    const titles = Array.from(list.choices);
    assert.equal(titles.length, 27);
    assert.equal(new Set(titles).size, 27);
    for (const title of titles) {
        const poem = await assistant(title, { advanced: true });
        assert.ok(poem.startsWith(`${title}\n\n`), title);
        assert.equal(poem.split('\n\n')[1].split('\n').length, 4, title);
    }
    assert.match(await assistant('A poem about a rainbow'), /^After the Rain\n\n/);
    assert.match(await assistant('Read the poem Flower by the Wall'), /^Flower by the Wall\n\n/);
    assert.match(await assistant('Tell me a poem about Chetak'), /^Chetak in the Hills\n\n/);
    assert.match(await assistant('A poem about Maharana Pratap'), /^The Story of Pratap\n\n/);
    assert.match(await assistant('A poem about a unicorn'), /do not have a saved poem/i);
    const first = await assistant('A poem for kids');
    const second = await assistant('Another poem for kids');
    const advanced = await assistant('Kids nursery rhymes', { advanced: true });
    const advancedAgain = await assistant('More kids rhymes', { advanced: true });
    assert.equal(first.choices.length, 3);
    assert.equal(new Set(first.choices).size, 3);
    assert.equal((await assistant('List poems for kids')).choices.length, 3);
    assert.notDeepEqual(Array.from(first.choices).sort(), Array.from(second.choices).sort());
    assert.equal(advanced.choices.length, 10);
    assert.equal((await assistant('Kids rhymes in advanced mode', { advanced: true })).choices.length, 10);
    assert.equal(new Set(advanced.choices).size, 10);
    assert.notDeepEqual(Array.from(advanced.choices).sort(), Array.from(advancedAgain.choices).sort());
    assert.equal(requests, 0);
});

test('questions about the meaning or author of a poem do not return a random saved poem', async () => {
    let requests = 0;
    const assistant = makeAssistant(async () => { requests++; return response({}); });
    await assistant('What is a poem?');
    await assistant('Who wrote this poem?');
    assert.equal(requests, 2);
});

test('advanced mode includes available structured details', async () => {
    const assistant = makeAssistant(async () => response({
        Heading: 'Mars', AbstractText: 'Mars is a planet.',
        Infobox: { content: [{ label: 'Moons', value: '2' }, { label: 'Wikidata id', value: 'Q111' }] }
    }));
    const normal = await assistant('Mars');
    const advanced = await assistant('Mars', { advanced: true });
    assert.match(normal, /Moons: 2/);
    assert.match(advanced, /Key details:[\s\S]*Moons: 2/);
    assert.doesNotMatch(advanced, /Wikidata id/);
});

test('advanced mode requests and includes relevant article sections without bibliography', async () => {
    const requestedModes = [];
    const extract = 'Mars is a planet. It orbits the Sun.\n\n== Atmosphere ==\nMars has a thin atmosphere composed mostly of carbon dioxide. Its atmosphere affects surface temperatures and weather. Scientists continue to study the planet’s atmosphere.\n\n== Geology ==\nMars has volcanoes and valleys shaped by geological processes. Its surface contains evidence of an ancient geological history. Researchers study its geology using orbiters and rovers.\n\n== References ==\nThis is a long bibliography entry that should not be included in an answer. It contains references rather than explanatory text.';
    const assistant = makeAssistant(async () => response({ Heading: 'Mars', AbstractText: 'Mars is a planet.' }),
        async (question, detailed) => {
            requestedModes.push(detailed);
            return { title: 'Mars', extract };
        });
    const normal = await assistant('Explain the atmosphere of Mars');
    const advanced = await assistant('Explain the atmosphere of Mars', { advanced: true });
    assert.deepEqual(requestedModes, [false, true]);
    assert.doesNotMatch(normal, /More detail:/);
    assert.match(advanced, /More detail:[\s\S]*Atmosphere:[\s\S]*carbon dioxide/);
    assert.doesNotMatch(advanced, /Geology:[\s\S]*volcanoes and valleys/);
    assert.doesNotMatch(advanced, /bibliography entry/);
    assert.match(advanced, /CC BY-SA/);
});

test('advanced mode provides deeper source excerpts while normal mode remains concise', async () => {
    const sections = Array.from({ length: 6 }, (_, index) => {
        const sentences = Array.from({ length: 7 }, (_, item) => `Detail ${index + 1}-${item + 1} explains a different part of this subject in a complete sentence.`).join(' ');
        return `== Topic ${index + 1} ==\n${sentences}`;
    });
    const extract = `Photosynthesis converts light into chemical energy.\n\n${sections.join('\n\n')}\n\n== References ==\nA bibliography entry should not be included.`;
    const assistant = makeAssistant(async () => response({}), async () => ({ title: 'Photosynthesis', extract }));
    const question = 'Write a long answer about photosynthesis';
    const normal = await assistant(question);
    const advanced = await assistant(question, { advanced: true });
    assert.doesNotMatch(normal, /More detail:/);
    assert.match(advanced, /More detail:[\s\S]*Detail 1-6/);
    assert.match(advanced, /Topic 5:/);
    assert.doesNotMatch(advanced, /Topic 6:|bibliography entry/);
    assert.match(advanced, /Wikipedia text: CC BY-SA/);
});

test('advanced mode prefers a matching result over an unrelated higher-ranked article', async () => {
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        if (url.hostname === 'api.duckduckgo.com') return response({});
        if (url.searchParams.get('list') === 'search') return response({ query: { search: [
            { title: 'Battle of Khanwa' }, { title: 'Battle of Haldighati' }
        ] } });
        assert.equal(url.searchParams.get('titles'), 'Battle of Haldighati');
        return response({ query: { pages: { 1: { title: 'Battle of Haldighati', extract: 'The Battle of Haldighati took place in 1576.' } } } });
    }, undefined, true);
    const answer = await assistant('What happened in the Battle of Haldighati?', { advanced: true });
    assert.match(answer, /Battle of Haldighati/);
    assert.doesNotMatch(answer, /Khanwa/);
});

test('searches for the topic rather than long-answer instructions in advanced mode', async () => {
    const wikiQueries = [];
    const fetches = [];
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        fetches.push(url);
        return response({});
    }, async (question, detailed) => {
        wikiQueries.push({ question, detailed });
        return { title: 'Photosynthesis', extract: 'Photosynthesis converts light into chemical energy.\n\n== Process ==\nPhotosynthesis uses light energy to produce chemical energy in plants. The process involves pigments and a series of chemical reactions.' };
    });
    const questions = [
        'Write a long answer about photosynthesis',
        'Could you please provide a detailed essay on photosynthesis in 500 words?',
        'Give me a long, detailed explanation of photosynthesis'
    ];
    for (const question of questions) {
        const answer = await assistant(question, { advanced: true });
        assert.match(answer, /Photosynthesis converts light/);
        assert.doesNotMatch(answer, /unavailable|could not find a reliable answer/i);
    }
    assert.deepEqual(wikiQueries.map(item => item.question.toLowerCase()), ['photosynthesis', 'photosynthesis', 'photosynthesis']);
    assert.ok(wikiQueries.every(item => item.detailed));
    assert.deepEqual(fetches.map(url => url.searchParams.get('q').toLowerCase()), ['photosynthesis', 'photosynthesis', 'photosynthesis']);
});

test('advanced mode finds relevant articles for the Chetak, family, and Akbar prompts', async () => {
    const requests = [];
    const historyExtract = 'Maharana Pratap ruled Mewar.\n\n== Early life and accession ==\nHis chief consort was Ajabde Bai Punwar of Bijolia. Their eldest son was Amar Singh I. His father was Udai Singh II.\n\n== Background ==\nAkbar sent emissaries to negotiate with Maharana Pratap. Those diplomatic attempts did not succeed and Pratap did not submit.';
    const chetakExtract = 'Chetak is remembered as Maharana Pratap’s horse.\n\n== The story ==\nAccording to tradition, Chetak carried the wounded Pratap away after the Battle of Haldighati. This story is part of later literary tradition.';
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        requests.push(url);
        if (url.hostname === 'api.duckduckgo.com') return response({});
        if (url.searchParams.get('list') === 'search') {
            return response({ query: { search: url.searchParams.get('srsearch').startsWith('Chetak horse')
                ? [{ title: 'Chetak' }, { title: 'Chetak Smarak' }]
                : [{ title: 'Maharana Pratap' }, { title: 'Ajabde' }] } });
        }
        const title = url.searchParams.get('titles');
        return response({ query: { pages: { 1: { title, extract: title === 'Chetak' ? chetakExtract : historyExtract } } } });
    }, undefined, true);
    const questions = [
        ['Tell me about Chetak and the escape after Haldighati.', /Chetak[\s\S]*According to tradition/],
        ["Tell me about Ajabde Bai Punwar and Maharana Pratap's family.", /Early life and accession:[\s\S]*Ajabde Bai/],
        ['Why did Maharana Pratap refuse to submit to Akbar?', /Background:[\s\S]*Akbar sent emissaries/]
    ];
    for (const [question, expected] of questions) {
        const answer = await assistant(question, { advanced: true });
        assert.match(answer, expected);
        assert.doesNotMatch(answer, /online lookup is unavailable|notes built into this site/i);
    }
    assert.ok(requests.some(url => url.searchParams.get('srsearch') === 'Chetak horse Maharana Pratap'));
});

test('advanced mode does not present unrelated result titles or sections as an answer', async () => {
    const assistant = makeAssistant(async () => response({ Heading: 'Battle of Khanwa', AbstractText: 'An unrelated battle.' }),
        async () => ({ title: 'Battle of Khanwa', extract: 'An unrelated battle.' }));
    const answer = await assistant('What happened at Haldighati?', { advanced: true });
    assert.match(answer, /could not find a reliable answer/);
    assert.doesNotMatch(answer, /unrelated battle/);
});

test('combines matching results, removes repeated sentences, and retains attribution', async () => {
    let wikiCalls = 0;
    const assistant = makeAssistant(async () => response({
        Heading: 'Mars', AbstractText: 'Mars is a planet.', AbstractSource: 'Wikipedia',
        AbstractURL: 'https://en.wikipedia.org/wiki/Mars',
        Infobox: { content: [{ label: 'Moons', value: '2' }] }
    }), async () => {
        wikiCalls++;
        return { title: 'Mars', extract: 'Mars is a planet. Its surface has volcanoes.' };
    });
    const answer = await assistant('Mars');
    assert.equal(wikiCalls, 1);
    assert.equal((answer.match(/Mars is a planet/g) || []).length, 1);
    assert.match(answer, /surface has volcanoes/);
    assert.match(answer, /Moons: 2/);
    assert.match(answer, /CC BY-SA/);
});

test('collects real website references and relevant library catalog matches for the answer', async () => {
    const references = [];
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        if (url.hostname === 'api.duckduckgo.com') return response({
            Heading: 'Maharana Pratap', AbstractText: 'He ruled Mewar.', AbstractSource: 'Wikipedia',
            AbstractURL: 'https://en.wikipedia.org/wiki/Maharana_Pratap'
        });
        assert.equal(url.hostname, 'openlibrary.org');
        assert.equal(url.searchParams.get('q'), 'Maharana Pratap');
        return response({ docs: [
            { key: '/works/OL123W', title: 'Maharana Pratap of Mewar', author_name: ['A Historian'] },
            { key: '/works/OL456W', title: 'An Unrelated Subject' },
            { key: '/works/not-a-key', title: 'Maharana Pratap' }
        ] });
    }, async () => ({ title: 'Maharana Pratap', extract: 'He ruled Mewar.' }));
    const answer = await assistant('Who was Maharana Pratap?', { references });
    assert.match(answer, /Web search: DuckDuckGo/);
    assert.doesNotMatch(answer, /Bing/i);
    assert.equal(references.length, 2);
    assert.equal(references[0].url, 'https://en.wikipedia.org/wiki/Maharana_Pratap');
    assert.equal(references[1].url, 'https://openlibrary.org/works/OL123W');
    assert.equal(references[1].kind, 'book');
});

test('finds the matching website and book for The Psychology of Money', async () => {
    const requests = [];
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        requests.push(url);
        if (url.hostname === 'api.duckduckgo.com') return response({
            Heading: 'The Psychology of Money', AbstractText: 'A book about financial behavior.',
            AbstractSource: 'Wikipedia', AbstractURL: 'https://en.wikipedia.org/wiki/The_Psychology_of_Money'
        });
        if (url.hostname === 'openlibrary.org') return response({ docs: [
            { key: '/works/OL123W', title: 'The Psychology of Money', author_name: ['Morgan Housel'] },
            { key: '/works/OL456W', title: 'An unrelated book' }
        ] });
        throw new Error('unexpected request');
    }, async question => {
        assert.doesNotMatch(question, /pyschology/i);
        return { title: 'The Psychology of Money (book)', extract: 'A book about financial behavior.' };
    });
    for (const question of ['let pyschology of money', 'Tell me about the book The Psychology of Money']) {
        const references = [];
        const answer = await assistant(question, { references });
        assert.match(answer, /financial behavior/i);
        assert.ok(references.some(item => item.kind === 'web' && item.url.includes('wikipedia.org')));
        assert.ok(references.some(item => item.kind === 'book' && /Psychology of Money.*Morgan Housel/.test(item.label)));
        assert.equal(references.some(item => /unrelated/i.test(item.label)), false);
    }
    const libraryRequests = requests.filter(url => url.hostname === 'openlibrary.org');
    assert.ok(libraryRequests.every(url => url.searchParams.get('q') === 'The Psychology of Money'));
});

test('does not attach unrelated search results or references', async () => {
    const references = [];
    const assistant = makeAssistant(async () => response({
        Heading: 'Unrelated subject', AbstractText: 'This is not the requested topic.',
        AbstractURL: 'https://example.org/unrelated'
    }), async () => ({ title: 'Another unrelated article', extract: 'Unrelated.' }));
    const answer = await assistant('Explain photosynthesis', { references });
    assert.match(answer, /could not find a reliable answer/i);
    assert.equal(references.length, 0);
    const bookReferences = [];
    const bookAssistant = makeAssistant(async () => response({ docs: [
        { key: '/works/OL99W', title: 'An unrelated title', author_name: ['Someone Else'] }
    ] }));
    assert.match(await bookAssistant('books about photosynthesis', { references: bookReferences }), /No Open Library result/);
    assert.equal(bookReferences.length, 0);
});

test('records actual non-Wikipedia web sources and never invents a Bing credit', async () => {
    const references = [];
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        if (url.hostname === 'openlibrary.org') return response({ docs: [] });
        return response({ Heading: 'Grace Hopper', AbstractText: 'A computer scientist.',
            AbstractSource: 'Example Encyclopedia', AbstractURL: 'https://example.org/grace-hopper' });
    });
    const answer = await assistant('Who was Grace Hopper?', { references });
    assert.match(answer, /Web search: DuckDuckGo \(Example Encyclopedia\)/);
    assert.doesNotMatch(answer, /Bing/);
    assert.equal(references.length, 1);
    assert.equal(references[0].url, 'https://example.org/grace-hopper');
});

test('links only actual book records and safe dictionary source URLs', async () => {
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        if (url.hostname === 'openlibrary.org') return response({ docs: [
            { key: '/works/OL123W', title: 'The Hobbit', author_name: ['J. R. R. Tolkien'] },
            { key: 'https://fake.example/', title: 'Untrusted record' }
        ] });
        return response([{ word: 'courage', meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'bravery' }] }],
            sourceUrls: ['javascript:alert(1)', 'https://en.wiktionary.org/wiki/courage'] }]);
    });
    const bookRefs = [];
    await assistant('books about The Hobbit', { references: bookRefs });
    assert.equal(bookRefs.length, 1);
    assert.equal(bookRefs[0].url, 'https://openlibrary.org/works/OL123W');
    const dictionaryRefs = [];
    await assistant('define courage', { references: dictionaryRefs });
    assert.equal(dictionaryRefs.length, 2);
    assert.equal(dictionaryRefs[1].url, 'https://en.wiktionary.org/wiki/courage');
});

test('queries DuckDuckGo and both Wikipedia endpoints for a general question', async () => {
    const requests = [];
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        requests.push(url);
        if (url.hostname === 'api.duckduckgo.com') return response({ Heading: 'Mars', AbstractText: 'Mars is a planet.' });
        if (url.searchParams.get('list') === 'search') return response({ query: { search: [{ title: 'Mars' }] } });
        return response({ query: { pages: { 1: { title: 'Mars', extract: 'Mars is a planet. It has volcanoes.' } } } });
    }, undefined, true);
    const answer = await assistant('What is Mars?');
    assert.match(answer, /It has volcanoes/);
    assert.equal(requests.filter(url => url.hostname === 'api.duckduckgo.com').length, 1);
    assert.equal(requests.filter(url => url.hostname === 'en.wikipedia.org').length, 2);
    assert.equal(requests.find(url => url.searchParams.get('list') === 'search').searchParams.get('srsearch'), 'Mars');
});

test('advanced Wikipedia request retrieves the article beyond the introduction', async () => {
    const requests = [];
    const assistant = makeAssistant(async input => {
        const url = new URL(input);
        requests.push(url);
        if (url.hostname === 'api.duckduckgo.com') return response({ Heading: 'Mars', AbstractText: 'Mars is a planet.' });
        if (url.searchParams.get('list') === 'search') return response({ query: { search: [{ title: 'Mars' }] } });
        return response({ query: { pages: { 1: { title: 'Mars', extract: 'Mars is a planet.' } } } });
    }, undefined, true);
    await assistant('Mars', { advanced: true });
    const extractRequest = requests.find(url => url.searchParams.get('prop') === 'extracts');
    assert.ok(extractRequest);
    assert.equal(extractRequest.searchParams.has('exintro'), false);
});

test('uses a Wikipedia summary when search or article extraction fails', async () => {
    for (const failingStage of ['search', 'extract', 'search-api-error', 'extract-api-error']) {
        const requests = [];
        const assistant = makeAssistant(async input => {
            const url = new URL(input);
            requests.push(url);
            if (url.hostname === 'api.duckduckgo.com') throw new Error('provider unavailable');
            if (url.pathname.startsWith('/api/rest_v1/page/summary/')) return response({ title: 'Mars', extract: 'Mars is a rocky planet.' });
            if (url.searchParams.get('list') === 'search') {
                if (failingStage === 'search') throw new Error('search unavailable');
                if (failingStage === 'search-api-error') return response({ error: { code: 'readonly' } });
                return response({ query: { search: [{ title: 'Mars' }] } });
            }
            if (failingStage === 'extract-api-error') return response({ error: { code: 'readonly' } });
            throw new Error('extract unavailable');
        }, undefined, true);
        const answer = await assistant('What is Mars?', { advanced: true });
        assert.match(answer, /Mars is a rocky planet/);
        assert.match(answer, /Only a short Wikipedia summary was available/);
        assert.ok(requests.some(url => url.pathname === '/api/rest_v1/page/summary/Mars'));
    }
});

test('uses built-in answers for homepage prompts in both modes when services fail', async () => {
    const assistant = makeAssistant(async () => { throw new Error('offline'); }, async () => { throw new Error('offline'); }, false, true);
    const prompts = [
        ['Who was Maharana Pratap?', /13th Rana of Mewar/],
        ['What happened in the Battle of Haldighati?', /Battle of Haldighati was fought in 1576/],
        ['Tell me about Chetak and the escape after Haldighati.', /Chetak is remembered/],
        ["Tell me about Ajabde Bai Punwar and Maharana Pratap's family.", /Ajabde Bai Punwar/],
        ['Why did Maharana Pratap refuse to submit to Akbar?', /refused Akbar/],
        ["What was Maharana Pratap's strategy after Haldighati?", /guerrilla tactics/],
        ["Explain Maharana Pratap's hill fortress at Chavand / Aravalli base.", /Chavand/],
        ['Who was Rawat Jhala in the Haldighati tradition?', /Rawat Jhala is remembered/],
        ['How did Bhamashah and the Bhil allies help Maharana Pratap?', /Bhamashah and the Bhil allies/],
        ['How did Maharana Pratap die and what happened after?', /died on January 19, 1597[\s\S]*successor was Amar Singh/],
        ["What is Maharana Pratap's legacy and why is Maharana Pratap Jayanti celebrated?", /legacy is courage/],
        ["Give me a timeline of Maharana Pratap's key life events and dates.", /Key dates/]
    ];
    for (const [question, expected] of prompts) {
        assert.match(await assistant(question), expected);
        const advanced = await assistant(question, { advanced: true });
        assert.match(advanced, /notes built into this site/);
        assert.match(advanced, expected);
        assert.match(advanced, /Key details:[\s\S]*Context:/);
    }
    const family = await assistant("Tell me about Ajabde Bai Punwar and Maharana Pratap's family.", { advanced: true });
    assert.match(family, /Their son Amar Singh I succeeded/);
    assert.doesNotMatch(family, /Akbar sought to bring Mewar/);
    const refusal = await assistant('Why did Maharana Pratap refuse to submit to Akbar?', { advanced: true });
    assert.match(refusal, /Diplomatic efforts preceded the Battle of Haldighati/);
    assert.doesNotMatch(refusal, /chief consort/);
    assert.match(await assistant('Who was Akbar?', { advanced: true }), /Online lookup is unavailable/);
});

test('does not claim all lookups are unavailable when one returned no result', async () => {
    const assistant = makeAssistant(async () => { throw new Error('offline'); }, async () => null);
    assert.match(await assistant('an unfamiliar topic'), /could not find a reliable answer.*One online lookup service is unavailable/i);
});

test('avoids mixing different topics and supports either lookup failing', async () => {
    const discordant = makeAssistant(async () => response({ Heading: 'Mercury (planet)', AbstractText: 'A planet.' }),
        async () => ({ title: 'Mercury (element)', extract: 'A chemical element.' }));
    assert.match(await discordant('Mercury'), /different possible matches/);
    const wikiOnly = makeAssistant(async () => { throw new Error('offline'); },
        async () => ({ title: 'Mars', extract: 'A rocky planet.' }));
    assert.match(await wikiOnly('Mars'), /A rocky planet/);
    const duckOnly = makeAssistant(async () => response({ Heading: 'Mars', AbstractText: 'A red planet.' }),
        async () => { throw new Error('offline'); });
    assert.match(await duckOnly('Mars'), /A red planet/);
});

test('reports missing results and service failures without redirecting', async () => {
    const missing = makeAssistant(async () => response({}, 404));
    assert.match(await missing('define nonexistentword'), /No Free Dictionary result/);
    const offline = makeAssistant(async () => { throw new Error('offline'); }, async () => { throw new Error('offline'); });
    assert.match(await offline('calculate 2 + 2', { advanced: true }), /^2 \+ 2 = 4[\s\S]*Calculation:[\s\S]*Explanation:/);
    assert.match(await offline('calculate (2 + 2) * 3'), /Calculator is unavailable/);
    assert.match(await offline('an unfamiliar topic'), /Online lookup is unavailable/);
    assert.match(await offline('books'), /include a title/);
});
