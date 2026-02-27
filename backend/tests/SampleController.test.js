import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../models/User.js';
import { getUserById } from './userController.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany();
});

test('getUserById returns the correct user', async () => {
  const user = await User.create({ name: 'Vicky', email: 'vicky@test.com' });
  const fetched = await getUserById(user._id);
  expect(fetched.name).toBe('Vicky');
  expect(fetched.email).toBe('vicky@test.com');
});