const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const aiController = require('../controllers/aiController');

router.use(protect);
router.use(aiLimiter);

router.post('/ats-score', aiController.getATSScore);
router.post('/optimize-resume', aiController.optimizeResume);
router.post('/cover-letter', aiController.generateCoverLetter);
router.post('/interview-questions', aiController.getInterviewQuestions);
router.post('/ats-resume', aiController.generateATSResume);

module.exports = router;
