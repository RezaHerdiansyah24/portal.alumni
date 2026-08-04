const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const path = require('path')
const fs = require('fs')
const multer = require('multer')
const { v4: uuidv4 } = require('uuid')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// CORS — allow localhost (dev) + Firebase Hosting + Railway (production)
const ALLOWED_ORIGINS = [
  // Development
  /^http:\/\/localhost(:\d+)?$/,
  // Firebase Hosting
  /^https:\/\/portal-alumni-7dcd9\.web\.app$/,
  /^https:\/\/portal-alumni-7dcd9\.firebaseapp\.com$/,
  // Railway (wildcard untuk semua subdomain railway.app milik project ini)
  /^https:\/\/.*\.railway\.app$/,
  // Custom domain jika nanti pakai
  /^https:\/\/.*\.up\.railway\.app$/,
]

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, Postman, server-to-server)
    if (!origin) return callback(null, true)
    const allowed = ALLOWED_ORIGINS.some(pattern => pattern.test(origin))
    if (allowed) {
      callback(null, true)
    } else {
      console.warn('CORS blocked origin:', origin)
      callback(new Error('Not allowed by CORS'))
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}))

app.use(express.json())

// Serve uploads statically
app.use('/uploads', express.static(uploadsDir))

// Serve img folder statically (e.g. bg login.jpg)
const imgDir = path.resolve(__dirname, 'img')
console.log('📁 Img folder:', imgDir)
app.use('/img', express.static(imgDir))

// Multer setup - use UUID as filename, preserve extension
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const allowedExt = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg']
    if (!allowedExt.includes(ext)) {
      return cb(new Error('Tipe file tidak diizinkan. Hanya gambar yang diterima.'))
    }
    const filename = `${uuidv4()}${ext}`
    cb(null, filename)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Hanya file gambar yang diizinkan'))
    }
    cb(null, true)
  }
})

// Multer setup untuk dokumen (PDF, DOC, DOCX, gambar)
const docStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const allowedExt = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.webp', '.txt']
    if (!allowedExt.includes(ext)) {
      return cb(new Error('Tipe file tidak diizinkan. Gunakan PDF, DOC, DOCX, atau gambar.'))
    }
    const filename = `${uuidv4()}${ext}`
    cb(null, filename)
  }
})

const uploadDoc = multer({
  storage: docStorage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg', 'image/png', 'image/webp', 'image/jpg',
    ]
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Tipe file tidak diizinkan'))
    }
    cb(null, true)
  }
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Upload image
app.post('/upload', (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Ukuran file terlalu besar (max 20MB)' })
      }
      return res.status(400).json({ error: err.message })
    }
    if (err) {
      return res.status(400).json({ error: err.message })
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada file yang diupload' })
    }
    return res.json({
      imageId: req.file.filename,
      message: 'Upload berhasil'
    })
  })
})

// Upload dokumen (PDF, DOC, DOCX, gambar) — untuk lamaran pekerjaan
app.post('/upload-doc', (req, res) => {
  uploadDoc.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Ukuran file terlalu besar (max 20MB)' })
      }
      return res.status(400).json({ error: err.message })
    }
    if (err) {
      return res.status(400).json({ error: err.message })
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada file yang diupload' })
    }
    return res.json({
      fileId: req.file.filename,
      originalName: req.file.originalname,
      message: 'Upload berhasil'
    })
  })
})

// Delete image by imageId
app.delete('/uploads/:imageId', (req, res) => {
  const { imageId } = req.params
  if (imageId.includes('/') || imageId.includes('\\') || imageId.includes('..')) {
    return res.status(400).json({ error: 'ID tidak valid' })
  }
  const filePath = path.join(uploadsDir, imageId)
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File tidak ditemukan' })
  }
  fs.unlinkSync(filePath)
  res.json({ message: 'File berhasil dihapus' })
})

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message)
  res.status(500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`✅ Server berjalan di http://localhost:${PORT}`)
  console.log(`📁 Uploads folder: ${uploadsDir}`)
})

// Keep process alive & log unhandled rejections
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason)
})
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err)
})
