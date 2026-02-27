import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import WaterMeter from '../models/WaterMeter.js';
import { addMeter } from '../controllers/meterController.js';
import { getGeoCode } from '../utils/geo.js';

jest.mock('../utils/geo.js'); // we still mock API calls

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
  await WaterMeter.deleteMany();
});

describe('addMeter Controller', () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {
        userId: 'user123',
        meterName: 'MainMeter',
        locationString: 'Some Location',
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    jest.clearAllMocks();
  });

  test('should return 400 if meter already exists', async () => {
    // Create meter in DB
    await WaterMeter.create({
      userId: 'user123',
      meterName: 'MainMeter',
      location: { locationName: 'Old', lat: 0, lon: 0 },
    });

    await addMeter(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Water meter already exists',
    });
  });

  test('should return 404 if geolocation not found', async () => {
    getGeoCode.mockResolvedValue(null); // API returns nothing

    await addMeter(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Location not found',
    });
  });

  test('should add new meter successfully', async () => {
    getGeoCode.mockResolvedValue({ lat: 10, lng: 20 });

    await addMeter(req, res);

    const dbMeter = await WaterMeter.findOne({ userId: 'user123', meterName: 'MainMeter' });

    expect(dbMeter).not.toBeNull();
    expect(dbMeter.location.lat).toBe(10);
    expect(dbMeter.location.lon).toBe(20);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'New water meter added successfully',
    });
  });

  test('should return 500 on DB error', async () => {
    // Force DB error
    jest.spyOn(WaterMeter, 'create').mockRejectedValue(new Error('DB error'));

    await addMeter(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: expect.any(Error),
    });
  });
});