import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getJwtSecret } from "../middleware/authenticate.js";
import { HttpError } from "../utils/httpError.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(user) {
  return jwt.sign({ sub: user.id }, getJwtSecret(), { expiresIn: "7d" });
}

function userResponse(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

export async function register(request, response) {
  const body = request.body && typeof request.body === "object" ? request.body : {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string"
    ? body.email.trim().toLowerCase()
    : "";
  const password = body.password;

  if (!name || name.length > 80 || !emailPattern.test(email) || email.length > 254) {
    throw new HttpError(400, "Provide a name and a valid email address.");
  }
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new HttpError(400, "Password must be between 8 and 72 characters.");
  }
  if (await User.exists({ email })) {
    throw new HttpError(409, "An account with that email already exists.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  return response.status(201).json({ token: createToken(user), user: userResponse(user) });
}

export async function login(request, response) {
  const body = request.body && typeof request.body === "object" ? request.body : {};
  const email = typeof body.email === "string"
    ? body.email.trim().toLowerCase()
    : "";
  const password = body.password;

  if (
    !emailPattern.test(email) ||
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new HttpError(400, "Provide a valid email and password.");
  }

  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, "Email or password is incorrect.");
  }

  return response.json({ token: createToken(user), user: userResponse(user) });
}
