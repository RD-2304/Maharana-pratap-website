const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const code = fs.readFileSync('jscript.js', 'utf8');
const start = code.indexOf('const chatWallpapers =');
const end = code.indexOf('function initChatWallpaper', start);
assert.ok(start >= 0 && end > start);
const { read, paint, presets } = vm.runInNewContext(code.slice(start, end) +
    '({ read: readChatWallpaper, paint: paintChatWallpaper, presets: chatWallpapers })');

function chatWindow() {
    const values = new Map();
    return { dataset: {}, values, style: {
        setProperty: (name, value) => values.set(name, value),
        removeProperty: name => values.delete(name)
    } };
}

test('each built-in wallpaper uses an existing local image and restores its dimming', () => {
    for (const image of Object.keys(presets).filter(key => key !== 'default')) {
        const chat = chatWindow();
        paint(chat, read(JSON.stringify({ image, dim: 43 })));
        assert.equal(chat.dataset.wallpaper, image);
        assert.equal(chat.values.get('--chat-dim'), '43%');
        const asset = 'wallpaper-' + image + '.jpg';
        assert.equal(chat.values.get('--chat-art'), 'url("' + asset + '")');
        assert.equal(fs.readFileSync(asset).readUInt16BE(0), 0xffd8);

        const tile = chatWindow();
        paint(tile, { image, dim: 0, thumbnail: true });
        const thumbnail = 'wallpaper-thumbs/' + asset;
        assert.equal(tile.values.get('--chat-art'), 'url("' + thumbnail + '")');
        assert.equal(fs.readFileSync(thumbnail).readUInt16BE(0), 0xffd8);
        assert.ok(fs.statSync(thumbnail).size < fs.statSync(asset).size);
    }
});

test('restoring a device photo and resetting to Default clears the custom background', () => {
    const chat = chatWindow();
    const image = 'data:image/jpeg;base64,/9j/2Q==';
    paint(chat, read(JSON.stringify({ image, dim: 0 })));
    assert.equal(chat.dataset.wallpaper, 'photo');
    assert.equal(chat.values.get('--chat-dim'), '0%');
    assert.equal(chat.values.get('--chat-art'), 'url("' + image + '")');
    paint(chat, read(JSON.stringify({ image: 'default', dim: 25 })));
    assert.equal(chat.dataset.wallpaper, undefined);
    assert.equal(chat.values.size, 0);
});

test('untrusted or damaged wallpaper preferences fall back to the original chat', () => {
    const invalid = [null, '{', 'null', '{"image":"lotus","dim":81}', '{"image":"moonlake","dim":"20"}'];
    for (const image of ['constructor', '../other', 'https://example.org/a.jpg',
        'data:image/svg+xml;base64,AA==', 'data:image/jpeg;base64,AA=="),url("other.jpg']) {
        invalid.push(JSON.stringify({ image, dim: 25 }));
    }
    for (const value of invalid) assert.equal(read(value).image, 'default');
});
