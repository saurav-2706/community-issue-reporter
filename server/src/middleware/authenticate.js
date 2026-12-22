import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { HttpError } from "../utils/httpError.js";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (
    !secret ||
    secret.length < 32 ||
    Buffer.byteLength(secret, "utf8") < 32
  ) {
    throw new Error("JWT_SECRET must contain at least 32 characters of random data.");
  }
  return secret;
}

export async function authenticate(request, _response, next) {
  const [scheme, token] = (request.get("authorization") || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return next(new HttpError(401, "Sign in to continue."));
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findById(payload.sub).select("name email role");
    if (!user) {
      return next(new HttpError(401, "Your account could not be found."));
    }

    request.user = user;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return next(new HttpError(401, "Your session is invalid or has expired."));
    }
    return next(error);
  }
}

export function requireRole(...roles) {
  return (request, _response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return next(new HttpError(403, "You do not have permission to do that."));
    }
    return next();
  };
}

export { getJwtSecret };
