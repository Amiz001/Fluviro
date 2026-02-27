import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import WaterMeter from '../models/WaterMeter.js';
import { addMeter } from '../controllers/WaterMeterController.js';
import { getGeoCode } from '../utils/geocode.js';

jest.mock('../utils/geocode.js');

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
  let userId;

  beforeEach(() => {
    userId = new mongoose.Types.ObjectId();

    req = {
      body: {
        userId: userId.toString(),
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
    await WaterMeter.create({
      userId,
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

    const dbMeter = await WaterMeter.findOne({ userId, meterName: 'MainMeter' });

    expect(dbMeter).not.toBeNull();
    expect(dbMeter.location.lat).toBe(10);
    expect(dbMeter.location.lon).toBe(20);
    expect(dbMeter.location.locationName).toBe('Some Location');

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: 'New water meter added successfully',
    });
  });

  test('should return 500 on DB error', async () => {
    getGeoCode.mockResolvedValue({ lat: 10, lng: 20 });
    jest.spyOn(WaterMeter.prototype, 'save').mockRejectedValue(new Error('DB error'));

    await addMeter(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: expect.any(Error),
    });
  });
});