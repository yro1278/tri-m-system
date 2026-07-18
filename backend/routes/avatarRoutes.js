const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const UserModel = require('../models/userModel');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

const AVATARS_DIR = path.join(__dirname, '..', 'uploads', 'avatars');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

if (!fs.existsSync(AVATARS_DIR)) {
  fs.mkdirSync(AVATARS_DIR, { recursive: true });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, JPEG, PNG, and WEBP images are allowed'));
    }
  },
});

router.use(authenticate);

router.post('/:id/avatar', upload.single('avatar'), asyncHandler(async (req, res) => {
  const userId = parseInt(req.params.id, 10);

  if (req.user.id !== userId && !['Administrator', 'Admin', 'Manager'].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Not authorized to update this avatar' });
  }

  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file provided' });
  }

  const user = await UserModel.findById(userId);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  // Remove old avatar if exists
  if (user.avatar_url) {
    const oldPath = path.join(AVATARS_DIR, path.basename(user.avatar_url));
    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }

  // Process image: resize to 256x256, optimize, convert to webp
  const filename = `avatar-${userId}-${Date.now()}.webp`;
  const filepath = path.join(AVATARS_DIR, filename);

  await sharp(req.file.buffer)
    .resize(256, 256, { fit: 'cover', position: 'center' })
    .webp({ quality: 85 })
    .toFile(filepath);

  const avatarUrl = `/uploads/avatars/${filename}`;
  const updatedUser = await UserModel.updateAvatar(userId, avatarUrl);

  res.json({
    success: true,
    data: { avatar_url: updatedUser.avatar_url },
    message: 'Avatar uploaded successfully',
  });
}));

router.delete('/:id/avatar', asyncHandler(async (req, res) => {
  const userId = parseInt(req.params.id, 10);

  if (req.user.id !== userId && !['Administrator', 'Admin', 'Manager'].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Not authorized to remove this avatar' });
  }

  const user = await UserModel.findById(userId);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  if (user.avatar_url) {
    const filepath = path.join(AVATARS_DIR, path.basename(user.avatar_url));
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }
  }

  await UserModel.removeAvatar(userId);
  res.json({ success: true, message: 'Avatar removed successfully' });
}));

module.exports = router;
