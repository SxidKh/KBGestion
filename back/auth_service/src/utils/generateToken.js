const jwt = require("jsonwebtoken");

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,       // ID utilisateur
      role: user.role,    // rôle (user, admin, staff)
      email: user.email,  // utile pour chatbot et services
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      issuer: "kbgestion-auth-service",     // PRO
      audience: "kbgestion-users",          // PRO
    }
  );
};

module.exports = generateToken;
