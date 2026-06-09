const asyncWrapper = require('../middleware/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');
const aiService = require('../services/aiService');
const resumeService = require('../services/resumeService');
const { calculateATSScore } = require('../utils/atsScoring');

// POST /api/ai/ats-score
const getATSScore = asyncWrapper(async (req, res) => {
  const { resumeId, jobDescription } = req.body;

  if (!jobDescription) {
    return ApiResponse.error(res, 'Job description is required', 400);
  }

  let resumeText = req.body.resumeText || '';

  // If resumeId provided, fetch from DB
  if (resumeId) {
    const resume = await resumeService.getById(req.user._id, resumeId);
    resumeText = resume.rawText;
  }

  if (!resumeText) {
    return ApiResponse.error(res, 'Resume text or resumeId is required', 400);
  }

  const result = calculateATSScore(resumeText, jobDescription);
  ApiResponse.success(res, { atsResult: result });
});

// POST /api/ai/optimize-resume
const optimizeResume = asyncWrapper(async (req, res) => {
  const { resumeId, jobDescription } = req.body;

  let resumeText = req.body.resumeText || '';

  if (resumeId) {
    const resume = await resumeService.getById(req.user._id, resumeId);
    resumeText = resume.rawText;
  }

  if (!resumeText || !jobDescription) {
    return ApiResponse.error(res, 'Resume text and job description are required', 400);
  }

  const suggestions = await aiService.optimizeResume(resumeText, jobDescription);
  ApiResponse.success(res, { suggestions });
});

// POST /api/ai/cover-letter (SSE streaming)
const generateCoverLetter = asyncWrapper(async (req, res) => {
  const { resumeId, jobDescription, company, position, tone } = req.body;

  let resumeText = req.body.resumeText || '';

  if (resumeId) {
    const resume = await resumeService.getById(req.user._id, resumeId);
    resumeText = resume.rawText;
  }

  if (!resumeText || !position) {
    return ApiResponse.error(res, 'Resume text and position are required', 400);
  }

  // Stream response via SSE
  await aiService.generateCoverLetterStream(res, {
    resumeText,
    jobDescription: jobDescription || '',
    company: company || '',
    position,
    tone: tone || 'professional',
  });
});

// POST /api/ai/interview-questions
const getInterviewQuestions = asyncWrapper(async (req, res) => {
  const { position, company, jobDescription, difficulty } = req.body;

  if (!position) {
    return ApiResponse.error(res, 'Position is required', 400);
  }

  const questions = await aiService.generateInterviewQuestions({
    position,
    company,
    jobDescription,
    difficulty,
  });

  ApiResponse.success(res, { questions });
});

// POST /api/ai/ats-resume
const generateATSResume = asyncWrapper(async (req, res) => {
  const { resumeId, jobDescription } = req.body;

  let resumeText = req.body.resumeText || '';

  if (resumeId) {
    const resume = await resumeService.getById(req.user._id, resumeId);
    resumeText = resume.rawText;
  }

  if (!resumeText || !jobDescription) {
    return ApiResponse.error(res, 'Resume text and job description are required', 400);
  }

  const atsResume = await aiService.generateATSResume(resumeText, jobDescription);

  // Convert structured resume to text for ATS scoring
  let resumeTextForScoring = '';
  if (typeof atsResume === 'object' && !atsResume.rawText) {
    // Flatten ALL fields into text for comprehensive keyword matching
    const parts = [];
    if (atsResume.name) parts.push(atsResume.name);
    if (atsResume.title) parts.push(atsResume.title);
    if (atsResume.summary) parts.push(atsResume.summary);
    if (atsResume.experience) {
      atsResume.experience.forEach((exp) => {
        parts.push(`${exp.title || ''} ${exp.company || ''}`);
        if (exp.bullets) parts.push(exp.bullets.join(' '));
      });
    }
    if (atsResume.projects) {
      atsResume.projects.forEach((p) => {
        parts.push(`${p.name || ''} ${p.description || ''} ${(p.tech || []).join(' ')}`);
      });
    }
    if (atsResume.skills) {
      if (Array.isArray(atsResume.skills.technical)) parts.push(atsResume.skills.technical.join(' '));
      if (Array.isArray(atsResume.skills.tools)) parts.push(atsResume.skills.tools.join(' '));
      if (Array.isArray(atsResume.skills.soft)) parts.push(atsResume.skills.soft.join(' '));
    }
    if (atsResume.education) {
      atsResume.education.forEach((e) => parts.push(`${e.degree || ''} ${e.institution || ''}`));
    }
    if (Array.isArray(atsResume.certifications)) parts.push(atsResume.certifications.join(' '));
    resumeTextForScoring = parts.join(' ');
  } else {
    resumeTextForScoring = atsResume.rawText || JSON.stringify(atsResume);
  }

  // Calculate ATS score using the new phrase-based scoring engine
  const scoreResult = calculateATSScore(resumeTextForScoring, jobDescription);

  // Remove internal _extractedKeywords from response (already used for scoring context)
  const { _extractedKeywords, ...cleanResume } = atsResume;

  ApiResponse.success(res, { atsResume: cleanResume, score: scoreResult });
});

module.exports = { getATSScore, optimizeResume, generateCoverLetter, getInterviewQuestions, generateATSResume };
