
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const pool = require("../config/database");

const generateTokens = (user) => {
  const access = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || "secret", { expiresIn: "15m" });
  const refresh = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET || "refresh", { expiresIn: "7d" });
  return { access, refresh };
};

exports.register = async (req, res, next) => {
  try {
    const { username, email, password, full_name } = req.body;
    const exists = await pool.query("SELECT id FROM users WHERE username=$1 OR email=$2", [username, email]);
    if (exists.rows.length) return res.status(400).json({ success: false, message: "Username atau email sudah digunakan" });
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      "INSERT INTO users (username,email,password,full_name) VALUES ($1,$2,$3,$4) RETURNING id,username,email,full_name,role",
      [username, email, hash, full_name]
    );
    const { access, refresh } = generateTokens(result.rows[0]);
    res.status(201).json({ success: true, message: "Registrasi berhasil", data: { user: result.rows[0], access_token: access, refresh_token: refresh } });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const result = await pool.query("SELECT * FROM users WHERE (username=$1 OR email=$1) AND is_active=true", [username]);
    if (!result.rows[0]) return res.status(401).json({ success: false, message: "Kredensial tidak valid" });
    const valid = await bcrypt.compare(password, result.rows[0].password);
    if (!valid) return res.status(401).json({ success: false, message: "Kredensial tidak valid" });
    await pool.query("UPDATE users SET last_login=NOW() WHERE id=$1", [result.rows[0].id]);
    const { access, refresh } = generateTokens(result.rows[0]);
    const { password: _, ...user } = result.rows[0];
    res.json({ success: true, message: "Login berhasil", data: { user, access_token: access, refresh_token: refresh } });
  } catch (err) { next(err); }
};

exports.refresh = async (req, res, next) => {
  try {
    const { refresh_token } = req.body;
    const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET || "refresh");
    const result = await pool.query("SELECT id,username,email,role FROM users WHERE id=$1 AND is_active=true", [decoded.id]);
    if (!result.rows[0]) return res.status(401).json({ success: false, message: "User tidak valid" });
    const { access, refresh } = generateTokens(result.rows[0]);
    res.json({ success: true, data: { access_token: access, refresh_token: refresh } });
  } catch (err) { res.status(401).json({ success: false, message: "Refresh token tidak valid" }); }
};

exports.profile = async (req, res) => {
  const result = await pool.query("SELECT id,username,email,full_name,avatar_url,role,created_at,last_login FROM users WHERE id=$1", [req.user.id]);
  res.json({ success: true, data: result.rows[0] });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { full_name, avatar_url } = req.body;
    const result = await pool.query(
      "UPDATE users SET full_name=$1, avatar_url=$2, updated_at=NOW() WHERE id=$3 RETURNING id,username,email,full_name,avatar_url,role",
      [full_name, avatar_url, req.user.id]
    );
    res.json({ success: true, message: "Profil diperbarui", data: result.rows[0] });
  } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { old_password, new_password } = req.body;
    const result = await pool.query("SELECT password FROM users WHERE id=$1", [req.user.id]);
    const valid = await bcrypt.compare(old_password, result.rows[0].password);
    if (!valid) return res.status(400).json({ success: false, message: "Password lama tidak sesuai" });
    const hash = await bcrypt.hash(new_password, 12);
    await pool.query("UPDATE users SET password=$1, updated_at=NOW() WHERE id=$2", [hash, req.user.id]);
    res.json({ success: true, message: "Password berhasil diubah" });
  } catch (err) { next(err); }
};
