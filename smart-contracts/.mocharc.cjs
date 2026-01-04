module.exports = {
  require: ['hardhat/register'],
  extension: ['ts'],
  spec: 'test/**/*.test.ts',
  timeout: 10000,
  bail: true
};
