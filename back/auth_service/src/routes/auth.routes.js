const express = require("express");
const router = express.Router();

const upload = require("../middleware/multer");
const authMiddleware = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/authMiddleware");
const {
  register,
  login,
  getMe,
  updateUser,
  updatePassword,
  updateAvatar,
  deleteUser,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
} = require("../controllers/auth.controller");




// ==========================
// 📌 ROUTES PUBLIQUES
// ==========================

// REGISTER
router.post("/register", register);

// LOGIN
router.post("/login", login);

// ==========================
// 📌 ROUTES PROTÉGÉES (JWT)
// ==========================

// GET USER CONNECTÉ
router.get("/me", authMiddleware, getMe);

// UPDATE USER INFOS
router.put("/update", authMiddleware, updateUser);

// UPDATE PASSWORD
router.put("/password", authMiddleware, updatePassword);

// UPDATE AVATAR
router.put("/avatar", authMiddleware, upload.single("avatar"), updateAvatar);

// DELETE USER
router.delete("/delete", authMiddleware, deleteUser);

// ==========================
// 📌 ROUTES ADMIN
// ==========================

// GET ALL USERS
router.get("/admin/users", authMiddleware, requireAdmin, getAllUsers);

// UPDATE USER ROLE
router.put("/admin/users/:id/role", authMiddleware, requireAdmin, updateUserRole);

// TOGGLE USER STATUS
router.put("/admin/users/:id/status", authMiddleware, requireAdmin, toggleUserStatus);

module.exports = router;
