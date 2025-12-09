const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté pour Restaurant-Service");
  } catch (err) {
    console.error("❌ Erreur MongoDB Restaurant-Service:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
