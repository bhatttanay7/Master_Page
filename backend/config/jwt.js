const jwt = require("jsonwebtoken");

const secret = process.env.JWT_SECRET;

function requireJwtSecret() {
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters.");
  }
  return secret;
}

function signAuthToken(payload) {
  return jwt.sign(payload, requireJwtSecret(), {
    algorithm: "HS256",
    expiresIn: "12h",
  });
}

function verifyAuthToken(token) {
  return jwt.verify(token, requireJwtSecret(), { algorithms: ["HS256"] });
}

function authenticate(req, res, next) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    req.auth = verifyAuthToken(authorization.slice(7));
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired authentication token." });
  }
}

module.exports = { authenticate, signAuthToken, verifyAuthToken };
