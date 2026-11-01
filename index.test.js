const fs = require('fs');
const path = require('path');
const jsdom = require('jsdom');
const { JSDOM } = jsdom;

describe('setLang function', () => {
  let dom;
  let document;
  let window;

  beforeEach(() => {
    const html = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
    // Canvas mock is needed because JSDOM requires an extra package (canvas) to support it,
    // which fails in testing environments without it.
    const virtualConsole = new jsdom.VirtualConsole();
    virtualConsole.sendTo(console, { omitJSDOMErrors: true });

    dom = new JSDOM(html, {
      runScripts: 'dangerously',
      virtualConsole
    });
    document = dom.window.document;
    window = dom.window;

    // Wait a short time for JSDOM to evaluate scripts if needed, though runScripts='dangerously' should block until done.
  });

  test('should update UI elements to English', () => {
    // Wait for window variables to be populated
    if (!window.setLang) {
       throw new Error('setLang function is not defined on window');
    }
    window.setLang('en');

    // currentLang is not exported to window object globally, but since we run
    // scripts dangerously, global variables declared with let are not necessarily on window.
    // Instead we test the effect of the function on the DOM.
    expect(document.getElementById('btn-en').classList.contains('active')).toBe(true);
    expect(document.getElementById('btn-ru').classList.contains('active')).toBe(false);
    expect(document.getElementById('profile-title').textContent).toBe('Python & Rust Developer / AI Engineer');
    expect(document.getElementById('lbl-stack').textContent).toBe('// stack');
    expect(document.getElementById('lbl-activity').textContent).toBe('// live activity calendar');
    expect(document.getElementById('footer-quote').textContent).toBe("// motto: Automation is not laziness. It's leverage.");
  });

  test('should update UI elements to Russian', () => {
    window.setLang('ru');

    expect(document.getElementById('btn-en').classList.contains('active')).toBe(false);
    expect(document.getElementById('btn-ru').classList.contains('active')).toBe(true);
    expect(document.getElementById('profile-title').textContent).toBe('Python & Rust Разработчик / ИИ-Инженер');
    expect(document.getElementById('lbl-stack').textContent).toBe('// стек');
    expect(document.getElementById('lbl-activity').textContent).toBe('// календарь активности');
    expect(document.getElementById('footer-quote').textContent).toBe('// девиз: Автоматизация — это не лень. Это рычаг.');
  });
});
