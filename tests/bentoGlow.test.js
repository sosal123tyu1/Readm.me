const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

describe('initBentoGlow', () => {
  let dom;
  let document;
  let window;

  beforeEach(() => {
    const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
    dom = new JSDOM(html, { runScripts: 'dangerously' });
    document = dom.window.document;
    window = dom.window;

    // Suppress console.error inside JSDOM to avoid noise from canvas and other unimplemented features
    window.console.error = jest.fn();
    window.console.log = jest.fn();

    // Polyfill requestAnimationFrame
    window.requestAnimationFrame = jest.fn((cb) => setTimeout(cb, 0));
  });

  afterEach(() => {
    // Clean up timers
    jest.clearAllTimers();
  });

  test('adds mousemove event listeners and updates CSS variables for all bento-items', () => {
    const items = document.querySelectorAll('.bento-item');
    expect(items.length).toBeGreaterThan(0);

    const item1 = items[0];
    const item2 = items[1];

    // Mock getBoundingClientRect
    item1.getBoundingClientRect = jest.fn(() => ({
      left: 100,
      top: 50,
      width: 200,
      height: 100
    }));

    item2.getBoundingClientRect = jest.fn(() => ({
      left: 400,
      top: 200,
      width: 200,
      height: 100
    }));

    window.initBentoGlow();

    // Dispatch mousemove event on item1
    const event1 = new window.MouseEvent('mousemove', {
      clientX: 150,
      clientY: 75
    });
    item1.dispatchEvent(event1);

    expect(item1.style.getPropertyValue('--mouse-x')).toBe('50px');
    expect(item1.style.getPropertyValue('--mouse-y')).toBe('25px');

    // Dispatch mousemove event on item2
    const event2 = new window.MouseEvent('mousemove', {
      clientX: 450,
      clientY: 210
    });
    item2.dispatchEvent(event2);

    expect(item2.style.getPropertyValue('--mouse-x')).toBe('50px');
    expect(item2.style.getPropertyValue('--mouse-y')).toBe('10px');
  });

  test('does not throw errors if bento-items are not present', () => {
    document.body.innerHTML = '<div>No items here</div>';
    expect(() => {
      window.initBentoGlow();
    }).not.toThrow();
  });
});
