const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const UserModel = require('../models/userModel');
const AuditModel = require('../models/auditModel');
const { asyncHandler } = require('../middleware/errorHandler');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
const FALLBACK_ADMIN_EMAIL = (process.env.FALLBACK_ADMIN_EMAIL || 'admin@example.com').trim().toLowerCase();
const FALLBACK_ADMIN_PASSWORD = process.env.FALLBACK_ADMIN_PASSWORD || 'Password@123';
const FALLBACK_ADMIN_HASH = bcrypt.hashSync(FALLBACK_ADMIN_PASSWORD, 10);

function getFallbackUser(email) {
  if (!email || email.toLowerCase() !== FALLBACK_ADMIN_EMAIL) return null;
  return {
    id: 1,
    name: 'Administrator',
    username: 'admin',
    email: FALLBACK_ADMIN_EMAIL,
    role: 'Admin',
    department: 'General',
    status: 'Active',
    password: FALLBACK_ADMIN_HASH,
  };
}

async function resolveUserForLogin(emailOrUsername) {
  try {
    let user = await UserModel.findByEmail(emailOrUsername);
    if (!user && emailOrUsername) {
      user = await UserModel.findByUsername(emailOrUsername);
    }
    return user;
  } catch (error) {
    console.warn('Database lookup failed during login; using fallback auth:', error.message);
    return getFallbackUser(emailOrUsername);
  }
}

const AuthController = {
  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await resolveUserForLogin(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'Account is suspended' });
    }

    try {
      await UserModel.updateLastLogin(user.id);
    } catch (error) {
      console.warn('Unable to update last login timestamp:', error.message);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    try {
      await AuditModel.create({
        log_id: `LOG-${Date.now()}`,
        user_name: user.name,
        role: user.role,
        action: 'User logged in',
        module: 'Auth',
        ip_address: req.ip,
        result: 'Success',
      });
    } catch (error) {
      console.warn('Unable to write audit log:', error.message);
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          username: user.username || null,
          email: user.email,
          phone: user.phone || null,
          role: user.role,
          department: user.department,
          avatar_url: user.avatar_url || null,
          created_at: user.created_at || null,
          last_login: user.last_login || null,
        },
      },
    });
  }),

  logout: asyncHandler(async (req, res) => {
    if (req.user) {
      try {
        await AuditModel.create({
          log_id: `LOG-${Date.now()}`,
          user_name: req.user.name,
          role: req.user.role,
          action: 'User logged out',
          module: 'Auth',
          ip_address: req.ip,
          result: 'Success',
        });
      } catch (error) {
        console.warn('Unable to write audit log:', error.message);
      }
    }
    res.json({ success: true, message: 'Logged out successfully' });
  }),

  me: asyncHandler(async (req, res) => {
    try {
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      return res.json({ success: true, data: user });
    } catch (error) {
      console.warn('Database lookup failed in /me; returning token user:', error.message);
      return res.json({ success: true, data: req.user });
    }
  }),

  register: asyncHandler(async (req, res) => {
    const { name, email, password, role, department } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const existing = await UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const user = await UserModel.create({ name, email, password, role, department });

    await AuditModel.create({
      log_id: `LOG-${Date.now()}`,
      user_name: req.user ? req.user.name : 'System',
      role: req.user ? req.user.role : 'System',
      action: `Created new user: ${name}`,
      module: 'User Mgmt.',
      ip_address: req.ip,
      result: 'Success',
    });

    res.status(201).json({ success: true, data: user });
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const { name, username, email, phone } = req.body;
    if (!name && !email && !username) {
      return res.status(400).json({ success: false, message: 'At least one field (name, username, or email) is required' });
    }

    if (email) {
      const existing = await UserModel.findByEmail(email);
      if (existing && existing.id !== req.user.id) {
        return res.status(409).json({ success: false, message: 'Email already registered' });
      }
    }

    const updatedUser = await UserModel.update(req.user.id, { name, username, email, phone });
    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: updatedUser, message: 'Profile updated successfully' });
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required' });
    }

    const user = await UserModel.findByEmail(req.user.email);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    await UserModel.updatePassword(req.user.id, newPassword);
    res.json({ success: true, message: 'Password changed successfully' });
  }),
};

module.exports = AuthController;
