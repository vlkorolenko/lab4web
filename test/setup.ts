// @ts-nocheck
import { JSDOM } from 'jsdom';

// Створюємо середовище jsdom
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', { url: 'http://localhost' });

// Копіюємо властивості у глобальний простір, щоб тести могли працювати з DOM
Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    localStorage: dom.window.localStorage,
});

// Акуратно змінюємо userAgent без переписування navigator
Object.defineProperty(globalThis.navigator, 'userAgent', {
    value: 'node.js',
    configurable: true,
});

console.log('✅ JSDOM environment setup complete.');
