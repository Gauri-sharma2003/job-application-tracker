const express = require('express');
const multer = require('multer');
const router = express.Router();
const { protect } = require('../middleware/auth');
const resumeController = require('../controllers/resumeController');

// Multer config — store in memory for pdf-parse processing
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOCX, and TXT files are allowed'), false);
    }
  },
});

router.use(protect);

router.post('/upload', upload.single('resume'), resumeController.upload);
router.get('/', resumeController.getAll);
router.get('/:id', resumeController.getById);
router.delete('/:id', resumeController.remove);
router.patch('/:id/default', resumeController.setDefault);

module.exports = router;
