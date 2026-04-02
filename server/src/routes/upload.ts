/**
 * 文件上传路由 - 支持图片和视频
 */

import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// 所有上传路由都需要认证
router.use(authMiddleware);

// 确保上传目录存在
const uploadDir = path.join(__dirname, '../../uploads');
const imageDir = path.join(uploadDir, 'images');
const videoDir = path.join(uploadDir, 'videos');
const audioDir = path.join(uploadDir, 'audio');

[uploadDir, imageDir, videoDir, audioDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// 存储配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const fieldname = file.fieldname;
    let dir: string;
    if (fieldname === 'video') {
      dir = videoDir;
    } else if (fieldname === 'audio') {
      dir = audioDir;
    } else {
      dir = imageDir;
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  },
});

// 文件过滤
const imageFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('只允许上传图片文件'));
  }
};

const videoFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('只允许上传视频文件'));
  }
};

const audioFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('audio/')) {
    cb(null, true);
  } else {
    cb(new Error('只允许上传音频文件'));
  }
};

// 上传中间件
const uploadImage = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: imageFilter,
});

const uploadVideo = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: videoFilter,
});

const uploadAudio = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: audioFilter,
});

/**
 * POST /api/upload/image - 上传图片
 */
router.post('/image', uploadImage.single('file'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: '未选择文件' });
      return;
    }

    // 生成访问 URL
    const imageUrl = `/uploads/images/${req.file.filename}`;

    res.status(200).json({
      success: true,
      url: imageUrl,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  } catch (error) {
    console.error('图片上传失败:', error);
    res.status(500).json({ error: '图片上传失败' });
  }
});

/**
 * POST /api/upload/video - 上传视频
 */
router.post('/video', uploadVideo.single('file'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: '未选择文件' });
      return;
    }

    // 生成访问 URL
    const videoUrl = `/uploads/videos/${req.file.filename}`;

    res.status(200).json({
      success: true,
      url: videoUrl,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  } catch (error) {
    console.error('视频上传失败:', error);
    res.status(500).json({ error: '视频上传失败' });
  }
});

/**
 * POST /api/upload/audio - 上传音频
 */
router.post('/audio', uploadAudio.single('file'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: '未选择文件' });
      return;
    }

    // 生成访问 URL
    const audioUrl = `/uploads/audio/${req.file.filename}`;

    res.status(200).json({
      success: true,
      url: audioUrl,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  } catch (error) {
    console.error('音频上传失败:', error);
    res.status(500).json({ error: '音频上传失败' });
  }
});

export default router;
