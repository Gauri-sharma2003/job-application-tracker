const pdfParse = require('pdf-parse');
const Resume = require('../models/Resume');
const aiService = require('./aiService');

/**
 * Parse PDF buffer and extract text
 */
const parseResumePDF = async (buffer) => {
  const data = await pdfParse(buffer);
  return data.text;
};

/**
 * Upload & parse a resume file
 */
const uploadResume = async (userId, file) => {
  if (!file) {
    const error = new Error('No file uploaded');
    error.statusCode = 400;
    throw error;
  }

  // Parse PDF text
  let rawText = '';
  if (file.mimetype === 'application/pdf') {
    rawText = await parseResumePDF(file.buffer);
  } else {
    // For non-PDF, store buffer as text (DOCX would need mammoth.js)
    rawText = file.buffer.toString('utf-8');
  }

  if (!rawText.trim()) {
    const error = new Error('Could not extract text from resume');
    error.statusCode = 422;
    throw error;
  }

  // AI skill extraction (if OpenAI key is configured)
  let parsedSkills = [];
  try {
    parsedSkills = await aiService.extractSkills(rawText);
  } catch (err) {
    console.warn('Skill extraction skipped (AI unavailable):', err.message);
  }

  // Create resume record
  const resume = await Resume.create({
    userId,
    fileName: file.originalname,
    rawText,
    parsedSkills,
  });

  return resume;
};

/**
 * Get all resumes for a user
 */
const getUserResumes = async (userId) => {
  return Resume.find({ userId }).sort('-createdAt').lean();
};

/**
 * Get a single resume
 */
const getById = async (userId, resumeId) => {
  const resume = await Resume.findOne({ _id: resumeId, userId });
  if (!resume) {
    const error = new Error('Resume not found');
    error.statusCode = 404;
    throw error;
  }
  return resume;
};

/**
 * Delete a resume
 */
const remove = async (userId, resumeId) => {
  const resume = await Resume.findOneAndDelete({ _id: resumeId, userId });
  if (!resume) {
    const error = new Error('Resume not found');
    error.statusCode = 404;
    throw error;
  }
  return resume;
};

/**
 * Set a resume as default
 */
const setDefault = async (userId, resumeId) => {
  await Resume.updateMany({ userId }, { isDefault: false });
  const resume = await Resume.findOneAndUpdate(
    { _id: resumeId, userId },
    { isDefault: true },
    { new: true }
  );
  if (!resume) {
    const error = new Error('Resume not found');
    error.statusCode = 404;
    throw error;
  }
  return resume;
};

module.exports = { uploadResume, getUserResumes, getById, remove, setDefault };
