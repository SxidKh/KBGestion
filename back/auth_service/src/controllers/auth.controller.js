const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// ================================
// 🟩 REGISTER
// ================================
exports.register = async (req, res) => {
  try {
    const { nom, prenom, email, password, telephone } = req.body;
    console.log("Register attempt:", req.body);

    if (!nom || !prenom || !email || !password) {
      return res.status(400).json({ message: "Veuillez remplir tous les champs obligatoires." });
    }

    // Vérifier user existant
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    // Hash du mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Création user
    const user = await User.create({
      nom,
      prenom,
      email,
      password: hashedPassword,
      telephone,
    });

    res.status(201).json({
      message: "Inscription réussie !",
      user,
      token: generateToken(user),
    });
  } catch (error) {
    console.error("Erreur Register :", error.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ================================
// 🟩 LOGIN
// ================================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("Login attempt:", req.body);

    // Vérification champs
    if (!email || !password) {
      return res.status(400).json({ message: "Veuillez remplir tous les champs." });
    }

    // Vérifier user existant
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Email incorrect." });
    }

    // Vérification mot de passe
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Mot de passe incorrect." });
    }

    // Vérifier si le compte est actif
    if (!user.isActive) {
      return res.status(403).json({ message: "Votre compte a été désactivé. Contactez un administrateur." });
    }

    res.status(200).json({
      message: "Connexion réussie !",
      user,
      token: generateToken(user),
    });
  } catch (error) {
    console.error("Erreur Login :", error.message);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ================================
// 🟩 OBTENIR USER CONNECTÉ
// ================================
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }

    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ================================
// 🟩 UPDATE USER INFOS
// ================================
exports.updateUser = async (req, res) => {
  try {
    const updates = req.body;

    // Interdire modifications sensibles
    delete updates.password;
    delete updates.role;

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.status(200).json({
      message: "Profil mis à jour.",
      user,
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ================================
// 🟩 UPDATE PASSWORD
// ================================
exports.updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: "Champs manquants." });
    }

    const user = await User.findById(req.user.id);

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "L'ancien mot de passe est incorrect." });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    await user.save();

    res.status(200).json({ message: "Mot de passe mis à jour." });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ================================
// 🟩 UPDATE AVATAR
// ================================
exports.updateAvatar = async (req, res) => {
  try {

    // Vérifier que multer a bien reçu un fichier
    if (!req.file) {
      return res.status(400).json({ message: "Aucun fichier envoyé" });
    }

    // Récupérer la valeur du fichier
    const avatarName = req.file.filename;

    // Mise à jour du user dans la DB
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: avatarName },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    return res.json({
      message: "Avatar mis à jour",
      user,
    });

  } catch (error) {
    console.error("Erreur avatar:", error);
    return res.status(500).json({ message: "Erreur serveur avatar" });
  }
};


// ================================
// 🟩 DELETE ACCOUNT
// ================================
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.id);
    res.status(200).json({ message: "Compte supprimé." });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ================================
// 🟩 ADMIN: GET ALL USERS
// ================================
exports.getAllUsers = async (req, res) => {
  try {
    const { search } = req.query;

    let query = {};
    if (search) {
      query = {
        $or: [
          { nom: { $regex: search, $options: "i" } },
          { prenom: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      };
    }

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (error) {
    console.error("Erreur getAllUsers:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ================================
// 🟩 ADMIN: UPDATE USER ROLE
// ================================
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Rôle invalide" });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    res.status(200).json({
      message: "Rôle mis à jour",
      user,
    });
  } catch (error) {
    console.error("Erreur updateUserRole:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// ================================
// 🟩 ADMIN: TOGGLE USER STATUS
// ================================
exports.toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      message: user.isActive ? "Compte activé" : "Compte désactivé",
      user: {
        _id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Erreur toggleUserStatus:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
