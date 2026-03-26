const jwt = require("jsonwebtoken");
const pool = require("../config/database");

const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, message: "Token tidak ditemukan" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    const result = await pool.query("SELECT id, username, email, role FROM users WHERE id = $1 AND is_active = true", [decoded.id]);
    if (!result.rows[0]) return res.status(401).json({ success: false, message: "User tidak valid" });
    req.user = result.rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Token tidak valid" });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ success: false, message: "Akses ditolak" });
  next();
};

module.exports = { authenticate, authorize };
