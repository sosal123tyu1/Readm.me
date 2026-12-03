const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');

describe('initGridCanvas', () => {
  let canvas;
  let ctx;
  let addEventListenerSpy;

  beforeAll(() => {
    // We only need to run the script once for all tests in this block
    document.documentElement.innerHTML = html.toString();

    // Evaluate the inline scripts in the JSDOM environment safely
    const scripts = Array.from(document.querySelectorAll('script'));
    scripts.forEach(oldScript => {
      if (oldScript.src) return;

      const newScript = document.createElement('script');
      newScript.textContent = oldScript.textContent;
      document.body.appendChild(newScript);
    });
  });

  beforeEach(() => {
    // Reset standard mocks
    window.requestAnimationFrame = jest.fn();
    window.innerWidth = 1024;
    window.innerHeight = 768;

    addEventListenerSpy = jest.spyOn(window, 'addEventListener');

    canvas = document.getElementById('grid-canvas');
    ctx = {
      fillRect: jest.fn(),
      beginPath: jest.fn(),
      moveTo: jest.fn(),
      lineTo: jest.fn(),
      stroke: jest.fn(),
      createRadialGradient: jest.fn().mockReturnValue({
        addColorStop: jest.fn()
      }),
    };
    canvas.getContext = jest.fn().mockReturnValue(ctx);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    document.documentElement.innerHTML = '';
  });

  it('should initialize the canvas correctly', () => {
    window.initGridCanvas();

    expect(canvas.getContext).toHaveBeenCalledWith('2d');
    expect(canvas.width).toBe(1024);
    expect(canvas.height).toBe(768);
  });

  it('should update canvas dimensions on window resize', () => {
    window.initGridCanvas();

    // Find the resize listener
    const resizeCall = addEventListenerSpy.mock.calls.find(call => call[0] === 'resize');
    expect(resizeCall).toBeDefined();

    const resizeHandler = resizeCall[1];

    window.innerWidth = 800;
    window.innerHeight = 600;

    resizeHandler();

    expect(canvas.width).toBe(800);
    expect(canvas.height).toBe(600);
  });

  it('should register a mousemove listener', () => {
    window.initGridCanvas();

    const mousemoveCall = addEventListenerSpy.mock.calls.find(call => call[0] === 'mousemove');
    expect(mousemoveCall).toBeDefined();

    // We can't directly test the mouse object inside, but we can verify the handler runs without errors
    const mousemoveHandler = mousemoveCall[1];
    expect(() => mousemoveHandler({ clientX: 100, clientY: 200 })).not.toThrow();
  });

  it('should perform drawing operations', () => {
    window.initGridCanvas();

    // Initial draw is called synchronously at the end of initGridCanvas
    expect(ctx.fillRect).toHaveBeenCalled();
    expect(ctx.beginPath).toHaveBeenCalled();
    expect(ctx.moveTo).toHaveBeenCalled();
    expect(ctx.lineTo).toHaveBeenCalled();
    expect(ctx.stroke).toHaveBeenCalled();
    expect(ctx.createRadialGradient).toHaveBeenCalled();

    // requestAnimationFrame should have been called for the next frame
    expect(window.requestAnimationFrame).toHaveBeenCalled();
  });
});
