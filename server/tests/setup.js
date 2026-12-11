const mongoose = require('mongoose');
const env = require('../config/environment');

beforeAll(async () => {
  const testName = expect.getState().testPath.split(/[\\/]/).pop().replace('.test.js', '');
  const testUri = env.MONGODB_URI.replace('flashera', `flashera_test_${testName}`);
  
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  await mongoose.connect(testUri);
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
});
