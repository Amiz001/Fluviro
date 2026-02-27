import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import Users from "../models/User.js";

import {
  registerUser,
  validateUser,
  getUsers,
  getUserById,
  deleteUser,
} from "../controllers/UserController.js";

import bcrypt from "bcryptjs";

// Mocks

jest.mock("../controllers/UserController.js", () => {
  const originalModule = jest.requireActual("../controllers/UserController.js");

  return {
    ...originalModule,
    __esModule: true,
    createTransporter: jest.fn(() =>
      Promise.resolve({
        sendMail: jest.fn(() => Promise.resolve()),
      })
    ),
  };
});

jest.mock("googleapis", () => ({
  google: {
    auth: {
      OAuth2: jest.fn().mockImplementation(() => ({
        setCredentials: jest.fn(),
        getAccessToken: jest
          .fn()
          .mockResolvedValue({ token: "fakeAccessToken" }),
      })),
    },
  },
}));

jest.mock("bcryptjs", () => ({
  hash: jest.fn(() => "hashedPassword"),
  compare: jest.fn(),
}));

jest.mock("jsonwebtoken", () => ({
  sign: jest.fn(() => "fakeToken"),
}));

jest.mock("../config/cloudinary.js", () => ({
  uploader: {
    upload: jest.fn(() => Promise.resolve({ secure_url: "cloudinary-url" })),
  },
}));

jest.mock("nodemailer", () => ({
  createTransport: jest.fn(() => ({
    sendMail: jest.fn(() => Promise.resolve()),
  })),
}));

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
  await Users.deleteMany();
});

// mock req/res
const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockReq = (data) => ({
  params: data.params || {},
  body: data.body || {},
  file: data.file || null,
});

// ================= REGISTER =================

test("registerUser returns 400 if user exists", async () => {
  await Users.create({
    fname: "Amila",
    lname: "Malshan",
    age: 21,
    no_of_family: 4,
    location: "Negombo",
    email: "amila@example.com",
    password: "$2b$10$hashedpassword123",
    isVerified: true,
    verificationCode: null,
    verificationCodeExpires: null,
    resetPasswordCode: null,
    resetPasswordCodeExpires: null,
  });

  const req = mockReq({
    body: {
      fname: "Amila",
      lname: "Malshan",
      age: 21,
      no_of_family: 4,
      location: "Negombo",
      email: "amila@example.com",
      password: "$2b$10$hashedpassword123",
      isVerified: true,
      verificationCode: null,
      verificationCodeExpires: null,
      resetPasswordCode: null,
      resetPasswordCodeExpires: null,
    },
  });
  const res = mockRes();

  await registerUser(req, res);

  expect(res.status).toHaveBeenCalledWith(400);
});

test("registerUser creates new user", async () => {
  const req = mockReq({
    body: {
      fname: "Amila",
      lname: "Malshan",
      age: 21,
      no_of_family: 4,
      location: "Negombo",
      email: "amila@example.com",
      password: "$2b$10$hashedpassword123",
      isVerified: true,
      verificationCode: null,
      verificationCodeExpires: null,
      resetPasswordCode: null,
      resetPasswordCodeExpires: null,
    },
  });

  const res = mockRes();

  await registerUser(req, res);

  expect(res.status).toHaveBeenCalledWith(201);
  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({
      message: "User registered successfully!",
    })
  );
});

// ================= VALIDATE =================

test("validateUser returns 404 if user not found", async () => {
  const req = mockReq({
    body: { email: "notfound@test.com", password: "123" },
  });
  const res = mockRes();

  await validateUser(req, res);

  expect(res.status).toHaveBeenCalledWith(404);
});

test("validateUser returns 403 if not verified", async () => {
  await Users.create({
    fname: "Birana",
    lname: "Mahindan",
    age: 22,
    no_of_family: 4,
    location: "Jaffna",
    email: "amila@example.com",
    password: "$2b$10$hashedpassword123",
    isVerified: false,
  });

  const req = mockReq({
    body: { email: "amila@example.com", password: "$2b$10$hashedpassword123" },
  });
  const res = mockRes();

  await validateUser(req, res);

  expect(res.status).toHaveBeenCalledWith(403);
});

test("validateUser returns 401 if password incorrect", async () => {
  bcrypt.compare.mockResolvedValue(false);

  await Users.create({
    fname: "Amila",
    lname: "Malshan",
    age: 21,
    no_of_family: 4,
    location: "Negombo",
    email: "amila@example.com",
    password: "$2b$10$hashedpassword123",
    isVerified: true,
  });

  const req = mockReq({
    body: { email: "amila@example.com", password: "wrong" },
  });
  const res = mockRes();

  await validateUser(req, res);

  expect(res.status).toHaveBeenCalledWith(401);
});

test("validateUser success returns token", async () => {
  bcrypt.compare.mockResolvedValue(true);

  const user = await Users.create({
    fname: "Amila",
    lname: "Malshan",
    age: 21,
    no_of_family: 4,
    location: "Negombo",
    email: "amila@example.com",
    password: "$2b$10$hashedpassword123",
    isVerified: true,
  });

  const req = mockReq({
    body: { email: "amila@example.com", password: "$2b$10$hashedpassword123" },
  });
  const res = mockRes();

  await validateUser(req, res);

  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({
      message: "Login successful!",
      token: "fakeToken",
    })
  );
});

// ================= GET USERS =================

test("getUsers returns 404 if no users", async () => {
  const req = mockReq({});
  const res = mockRes();

  await getUsers(req, res);

  expect(res.status).toHaveBeenCalledWith(404);
});

test("getUsers returns users", async () => {
  await Users.create({
    fname: "Amila",
    lname: "Malshan",
    age: 21,
    no_of_family: 4,
    location: "Negombo",
    email: "amila@example.com",
    password: "$2b$10$hashedpassword123",
    isVerified: true,
  });

  const req = mockReq({});
  const res = mockRes();

  await getUsers(req, res);

  expect(res.json).toHaveBeenCalled();
});

test("getUserById returns 404 if not found", async () => {
  const req = mockReq({
    params: { id: new mongoose.Types.ObjectId() },
  });
  const res = mockRes();

  await getUserById(req, res);

  expect(res.status).toHaveBeenCalledWith(404);
});

// ================= DELETE USER =================

test("deleteUser returns 404 if user not found", async () => {
  const req = mockReq({
    params: { id: new mongoose.Types.ObjectId() },
  });
  const res = mockRes();

  await deleteUser(req, res);

  expect(res.status).toHaveBeenCalledWith(404);
});

test("deleteUser deletes user", async () => {
  const user = await Users.create({
    fname: "Amila",
    lname: "Malshan",
    age: 21,
    no_of_family: 4,
    location: "Negombo",
    email: "amila@example.com",
    password: "$2b$10$hashedpassword123",
    isVerified: true,
  });

  const req = mockReq({
    params: { id: user._id },
  });
  const res = mockRes();

  await deleteUser(req, res);

  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({
      message: "User deleted successfully",
    })
  );
});
