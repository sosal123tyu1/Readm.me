const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

describe('index.html script', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('handles GitHubCalendar failure and logs error', () => {
    const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
    const mockError = new Error('Mock error');

    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      beforeParse(window) {
        window.console.error = consoleErrorSpy;

        window.GitHubCalendar = jest.fn(() => {
          throw mockError;
        });

        // Mock requestAnimationFrame which is called by the inline script (initGridCanvas -> requestAnimationFrame)
        window.requestAnimationFrame = jest.fn();
      }
    });

    // The inline script sets up DOMContentLoaded listener.
    // Trigger it manually.
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));

    expect(consoleErrorSpy).toHaveBeenCalledWith("GitHubCalendar failed:", mockError);
  });
});
