module.exports = {
  testEnvironment: 'jsdom',
  setupFiles: ['./setup.js'],
  transformIgnorePatterns: [
    "/node_modules/(?!(@exodus/bytes|jsdom)/)"
  ]
};
