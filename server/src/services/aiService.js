const OpenAI = require('openai');
const { GROQ_API_KEY } = require('../config/env');
const { extractKeywordsFromJD } = require('../utils/atsScoring');

// Groq is OpenAI-compatible — just change the baseURL
const groq = GROQ_API_KEY
  ? new OpenAI({
      apiKey: GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1',
    })
  : null;

const MODEL = 'llama-3.3-70b-versatile'; // Free, fast, high-quality

const assertAI = () => {
  if (!groq) {
    const error = new Error('Groq API key not configured');
    error.statusCode = 503;
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────────
// 1. Extract skills from resume text
// ─────────────────────────────────────────────────────────────────
const extractSkills = async (resumeText) => {
  assertAI();

  const completion = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.2,
    messages: [
      {
        role: 'system',
        content:
          'You are a resume parser. Extract all technical skills, tools, programming languages, frameworks, and soft skills from the resume text. Return ONLY a JSON array of strings, no duplicates, sorted alphabetically. Example: ["AWS","Docker","JavaScript","React","Team Leadership"]. No markdown, no explanation, just the JSON array.',
      },
      { role: 'user', content: resumeText.slice(0, 8000) },
    ],
  });

  const raw = completion.choices[0].message.content.trim();
  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      // fallback
    }
  }
  return raw.split(/[,\n]/).map((s) => s.replace(/["\[\]]/g, '').trim()).filter(Boolean);
};

// ─────────────────────────────────────────────────────────────────
// 2. Resume optimization suggestions
// ─────────────────────────────────────────────────────────────────
const optimizeResume = async (resumeText, jobDescription) => {
  assertAI();

  const completion = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.4,
    messages: [
      {
        role: 'system',
        content: `You are a professional resume coach. Given a resume and a job description, provide specific, actionable optimization suggestions. Return ONLY a valid JSON object (no markdown, no code blocks) with this exact structure:
{
  "overallScore": <1-10>,
  "suggestions": [
    { "section": "...", "issue": "...", "recommendation": "...", "priority": "high|medium|low" }
  ],
  "keywordsToAdd": ["..."],
  "toneAdvice": "..."
}`,
      },
      {
        role: 'user',
        content: `RESUME:\n${resumeText.slice(0, 6000)}\n\nJOB DESCRIPTION:\n${jobDescription.slice(0, 3000)}`,
      },
    ],
  });

  const raw = completion.choices[0].message.content.trim();
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      return { rawAdvice: raw };
    }
  }
  return { rawAdvice: raw };
};

// ─────────────────────────────────────────────────────────────────
// 3. Cover letter generator (streaming via SSE)
// ─────────────────────────────────────────────────────────────────
const generateCoverLetterStream = async (res, { resumeText, jobDescription, company, position, tone }) => {
  assertAI();

  const toneGuide = {
    professional: 'formal and professional',
    conversational: 'friendly yet professional, conversational',
    enthusiastic: 'enthusiastic and passionate',
    concise: 'brief, direct, and to the point',
  };

  const stream = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.7,
    stream: true,
    messages: [
      {
        role: 'system',
        content: `You are an expert cover letter writer. Write a compelling cover letter that is ${toneGuide[tone] || toneGuide.professional}. Tailor it to the specific role and company. Use details from the resume to highlight relevant experience.`,
      },
      {
        role: 'user',
        content: `Write a cover letter for:\n\nPosition: ${position}\nCompany: ${company || 'the company'}\n\nMy Resume:\n${resumeText.slice(0, 5000)}\n\nJob Description:\n${(jobDescription || 'Not provided').slice(0, 3000)}`,
      },
    ],
  });

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      res.write(`data: ${JSON.stringify({ content })}\n\n`);
    }
  }

  res.write('data: [DONE]\n\n');
  res.end();
};

// ─────────────────────────────────────────────────────────────────
// 4. Interview question generator
// ─────────────────────────────────────────────────────────────────
const generateInterviewQuestions = async ({ position, company, jobDescription, difficulty }) => {
  assertAI();

  const completion = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.6,
    messages: [
      {
        role: 'system',
        content: `You are a senior technical interviewer. Generate interview questions for the given role. Return ONLY a valid JSON array (no markdown, no code blocks) of objects:
[
  {
    "question": "...",
    "category": "technical|behavioral|situational|culture-fit",
    "difficulty": "easy|medium|hard",
    "sampleAnswer": "...",
    "tips": "..."
  }
]
Generate 10 questions with a mix of categories. Difficulty level: ${difficulty || 'medium'}.`,
      },
      {
        role: 'user',
        content: `Position: ${position}\nCompany: ${company || 'Not specified'}\n\nJob Description:\n${(jobDescription || '').slice(0, 3000)}`,
      },
    ],
  });

  const raw = completion.choices[0].message.content.trim();
  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      return [{ question: raw, category: 'general', difficulty: 'medium', sampleAnswer: '', tips: '' }];
    }
  }
  return [{ question: raw, category: 'general', difficulty: 'medium', sampleAnswer: '', tips: '' }];
};

// ─────────────────────────────────────────────────────────────────
// 5. ATS-Optimized Resume Generator (Jobsuit.ai-style two-pass approach)
//    Pass 1: Extract exact keywords from JD
//    Pass 2: Generate resume with ALL keywords naturally integrated
// ─────────────────────────────────────────────────────────────────
const generateATSResume = async (resumeText, jobDescription) => {
  assertAI();

  // ─── PASS 1: Extract keywords from JD using our scoring engine ───
  const jdKeywords = extractKeywordsFromJD(jobDescription);

  // Flatten all keywords into a single list for the AI prompt
  const allKeywords = [
    ...jdKeywords.hardSkills,
    ...jdKeywords.tools,
    ...jdKeywords.methodologies,
    ...jdKeywords.concepts,
    ...jdKeywords.certifications,
    ...jdKeywords.softSkills,
    ...jdKeywords.otherTerms,
  ];

  // Build a keyword instruction block for the AI
  const keywordInstruction = `
CRITICAL — YOU MUST INCLUDE ALL OF THESE KEYWORDS/PHRASES VERBATIM IN THE RESUME:

Hard Skills & Technologies: ${jdKeywords.hardSkills.join(', ') || 'None detected'}
Tools & Platforms: ${jdKeywords.tools.join(', ') || 'None detected'}
Methodologies & Processes: ${jdKeywords.methodologies.join(', ') || 'None detected'}
Technical Concepts: ${jdKeywords.concepts.join(', ') || 'None detected'}
Certifications: ${jdKeywords.certifications.join(', ') || 'None detected'}
Soft Skills: ${jdKeywords.softSkills.join(', ') || 'None detected'}
Other Important Terms: ${jdKeywords.otherTerms.join(', ') || 'None detected'}

TOTAL KEYWORDS TO INCLUDE: ${allKeywords.length}
TARGET: Include at least 90% of these keywords naturally in the resume.`;

  // ─── PASS 2: Generate the resume with forced keyword integration ───
  const completion = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.3,
    max_tokens: 4000,
    messages: [
      {
        role: 'system',
        content: `You are an elite ATS resume optimization expert (like Jobsuit.ai). Your job is to rewrite resumes to achieve 85-100% ATS keyword match scores.

## YOUR STRATEGY (5 Integration Methods):

1. **ADDITION** — Add new bullet points that naturally incorporate missing keywords
2. **MODIFICATION** — Enhance existing bullet points by weaving in relevant keywords  
3. **SKILLS REINFORCEMENT** — Add keywords to the skills section that the candidate likely has
4. **CONTEXTUAL INTEGRATION** — Add keywords in context where they make sense (summary, project descriptions)
5. **NATURAL PLACEMENT** — Ensure every keyword appears at least once somewhere in the resume

## RULES:
- You MUST include EVERY keyword from the list below at least once in the output
- Place keywords in bullet points, summary, skills section, and project descriptions
- Use exact keyword phrases (not paraphrases) — ATS systems match exact text
- Maintain truthfulness — rephrase and reorganize, don't fabricate entire roles
- You CAN add reasonable skills the person likely has based on their experience
- Use quantifiable achievements (numbers, percentages, metrics)
- Use strong action verbs matching the job requirements
- If a keyword doesn't fit experience, add it to the skills section
- LINKS MUST be full URLs with https:// (e.g. "https://linkedin.com/in/username", "https://github.com/username")
- Keep the EXACT same contact details (email, phone, links) from the original resume — do NOT change or fabricate them

${keywordInstruction}

## OUTPUT FORMAT:
Return ONLY a valid JSON object (no markdown, no code blocks) with this EXACT structure:
{
  "name": "Full Name",
  "title": "Target Job Title matching the JD",
  "contact": {
    "email": "email@example.com",
    "phone": "+91-xxxxxxxxxx",
    "location": "City, State",
    "linkedin": "https://linkedin.com/in/username",
    "github": "https://github.com/username",
    "portfolio": "https://portfolio-url.com"
  },
  "summary": "A 3-4 sentence professional summary PACKED with keywords from the list above. Mention key technologies, methodologies, and domain expertise.",
  "experience": [
    {
      "title": "Job Title (use JD's exact title if applicable)",
      "company": "Company Name",
      "location": "City, State",
      "startDate": "Month Year",
      "endDate": "Month Year or Present",
      "bullets": [
        "Achievement bullet with 2-3 keywords woven in naturally + metrics",
        "Another bullet targeting different keywords from the list"
      ]
    }
  ],
  "skills": {
    "technical": ["INCLUDE ALL hard skills and tools from keyword list here"],
    "tools": ["INCLUDE ALL tools and platforms from keyword list"],
    "soft": ["INCLUDE ALL soft skills from keyword list"]
  },
  "education": [
    {
      "degree": "Degree Name",
      "institution": "University Name",
      "location": "City, State",
      "year": "Year",
      "gpa": "GPA if notable"
    }
  ],
  "certifications": ["Include any relevant certs"],
  "projects": [
    {
      "name": "Project Name",
      "description": "Brief description weaving in 3-4 keywords from the list",
      "tech": ["Put remaining keywords as tech stack here"],
      "link": "project-url.com"
    }
  ]
}

IMPORTANT: The skills.technical and skills.tools arrays MUST contain every hard skill, tool, methodology, and concept keyword. This alone will boost the ATS score to 80%+.`,
      },
      {
        role: 'user',
        content: `ORIGINAL RESUME:\n${resumeText.slice(0, 6000)}\n\nTARGET JOB DESCRIPTION:\n${jobDescription.slice(0, 3000)}\n\nRewrite this resume to score 90-100% ATS match. Include EVERY keyword from the system prompt's keyword list at least once.`,
      },
    ],
  });

  const raw = completion.choices[0].message.content.trim();

  // Extract JSON from response
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      // Attach the extracted keywords for frontend display
      parsed._extractedKeywords = jdKeywords;
      return parsed;
    } catch {
      return { rawText: raw, _extractedKeywords: jdKeywords };
    }
  }
  return { rawText: raw, _extractedKeywords: jdKeywords };
};

module.exports = {
  extractSkills,
  optimizeResume,
  generateCoverLetterStream,
  generateInterviewQuestions,
  generateATSResume,
};
