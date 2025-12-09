const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Accès non autorisé (aucun token fourni)" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "kbgestion-auth-service",
      audience: "kbgestion-users",
    });

    // decoded = { id, role, email, iat, exp }
    req.user = decoded;

    next();
  } catch (err) {
    console.error("Erreur vérification JWT Gateway:", err.message);
    return res.status(401).json({ message: "Token invalide ou expiré" });
  }
};

module.exports = authMiddleware;
