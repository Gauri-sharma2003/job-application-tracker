/**
 * ATS (Applicant Tracking System) scoring engine — Jobsuit.ai-inspired.
 *
 * Instead of naive word tokenization, this engine:
 * 1. Extracts MEANINGFUL keywords/phrases from the JD (skills, tools, technologies, methodologies)
 * 2. Uses multi-word phrase matching (bigrams/trigrams)
 * 3. Categorizes keywords (hard skills, tools, soft skills, qualifications)
 * 4. Weights categories appropriately (hard skills > tools > industry terms > soft skills)
 * 5. Scores resume against these targeted keywords
 */

// ─── Skill & Technology Dictionary ───────────────────────────────
// Common technical skills, tools, frameworks categorized for smart extraction
const SKILL_PATTERNS = {
  languages: [
    'javascript', 'typescript', 'python', 'java', 'c\\+\\+', 'c#', 'ruby', 'go', 'golang',
    'rust', 'swift', 'kotlin', 'php', 'scala', 'r', 'matlab', 'perl', 'dart', 'lua',
    'sql', 'nosql', 'html', 'css', 'sass', 'less', 'graphql', 'bash', 'shell',
    'objective-c', 'assembly', 'haskell', 'elixir', 'clojure', 'solidity',
  ],
  frameworks: [
    'react', 'react.js', 'reactjs', 'next.js', 'nextjs', 'angular', 'vue', 'vue.js', 'vuejs',
    'svelte', 'node.js', 'nodejs', 'express', 'express.js', 'django', 'flask', 'fastapi',
    'spring', 'spring boot', '.net', 'asp.net', 'rails', 'ruby on rails', 'laravel',
    'flutter', 'react native', 'electron', 'gatsby', 'nuxt', 'remix', 'nest.js', 'nestjs',
    'tailwind', 'tailwindcss', 'bootstrap', 'material ui', 'mui', 'chakra ui',
    'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'pandas', 'numpy', 'scipy',
    'hadoop', 'spark', 'kafka', 'airflow', 'dbt', 'streamlit',
  ],
  tools: [
    'git', 'github', 'gitlab', 'bitbucket', 'docker', 'kubernetes', 'k8s',
    'jenkins', 'circleci', 'travis ci', 'github actions', 'terraform', 'ansible',
    'aws', 'amazon web services', 'azure', 'gcp', 'google cloud', 'heroku', 'vercel', 'netlify',
    'jira', 'confluence', 'slack', 'figma', 'sketch', 'adobe xd', 'postman', 'swagger',
    'webpack', 'vite', 'babel', 'eslint', 'prettier', 'npm', 'yarn', 'pnpm',
    'linux', 'unix', 'windows server', 'nginx', 'apache',
    'redis', 'elasticsearch', 'rabbitmq', 'celery', 'grafana', 'prometheus',
    'datadog', 'splunk', 'new relic', 'sentry',
    'vs code', 'intellij', 'visual studio', 'eclipse', 'xcode',
    'tableau', 'power bi', 'looker', 'metabase',
    'excel', 'microsoft excel', 'google sheets', 'powerpoint',
    'salesforce', 'hubspot', 'zendesk', 'intercom',
  ],
  databases: [
    'mongodb', 'postgresql', 'postgres', 'mysql', 'sqlite', 'oracle',
    'sql server', 'dynamodb', 'cassandra', 'firebase', 'firestore',
    'supabase', 'neo4j', 'couchdb', 'mariadb', 'aurora',
  ],
  methodologies: [
    'agile', 'scrum', 'kanban', 'lean', 'waterfall', 'devops', 'devsecops',
    'ci/cd', 'ci cd', 'continuous integration', 'continuous deployment', 'continuous delivery',
    'tdd', 'test-driven development', 'bdd', 'pair programming', 'code review',
    'microservices', 'monolith', 'serverless', 'event-driven', 'domain-driven design',
    'rest', 'restful', 'rest api', 'rest apis', 'graphql', 'grpc', 'soap', 'websocket',
    'oop', 'object-oriented', 'functional programming', 'design patterns',
    'mvvm', 'mvc', 'clean architecture', 'solid principles',
    'etl', 'elt', 'data pipeline', 'data pipelines', 'data warehouse',
    'machine learning', 'deep learning', 'natural language processing', 'nlp',
    'computer vision', 'neural network', 'reinforcement learning',
    'a/b testing', 'unit testing', 'integration testing', 'e2e testing', 'end-to-end testing',
    'load testing', 'performance testing', 'security testing',
  ],
  concepts: [
    'data structures', 'algorithms', 'system design', 'scalability', 'high availability',
    'load balancing', 'caching', 'api design', 'database design', 'schema design',
    'authentication', 'authorization', 'oauth', 'jwt', 'sso', 'saml',
    'encryption', 'security', 'cybersecurity', 'penetration testing',
    'cloud computing', 'distributed systems', 'concurrency', 'multithreading',
    'big data', 'data mining', 'data analysis', 'data analytics', 'data visualization',
    'data modeling', 'data governance', 'business intelligence',
    'version control', 'source control', 'infrastructure as code',
    'containerization', 'orchestration', 'deployment', 'monitoring', 'logging',
    'responsive design', 'cross-browser', 'accessibility', 'wcag',
    'seo', 'web performance', 'core web vitals',
    'project management', 'stakeholder management', 'risk management',
    'technical documentation', 'api documentation',
    'real-time', 'real time', 'automation', 'optimization', 'performance optimization',
    'data cleaning', 'data preprocessing', 'feature engineering',
    'statistical analysis', 'predictive modeling', 'regression',
    'classification', 'clustering', 'dimensionality reduction',
  ],
  certifications: [
    'aws certified', 'azure certified', 'gcp certified', 'google certified',
    'pmp', 'prince2', 'itil', 'cissp', 'cism', 'comptia',
    'scrum master', 'csm', 'psm', 'safe',
    'cka', 'ckad', 'cks',
    'ocp', 'oracle certified',
  ],
  softSkills: [
    'leadership', 'communication', 'collaboration', 'teamwork', 'team player',
    'problem solving', 'problem-solving', 'critical thinking', 'analytical thinking',
    'time management', 'self-motivated', 'attention to detail', 'detail-oriented',
    'mentoring', 'coaching', 'cross-functional', 'stakeholder communication',
    'presentation skills', 'decision making', 'conflict resolution',
    'adaptability', 'initiative', 'ownership', 'accountability',
  ],
};

// Generic/noise words to always exclude
const NOISE_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does',
  'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'shall',
  'this', 'that', 'these', 'those', 'it', 'its', 'our', 'their', 'your', 'my', 'his', 'her',
  'i', 'you', 'he', 'she', 'we', 'they', 'me', 'him', 'us', 'them', 'who', 'whom', 'which',
  'what', 'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'not', 'only', 'same', 'so', 'than', 'too',
  'very', 'just', 'about', 'also', 'then', 'as', 'if', 'from', 'up', 'out', 'over',
  'after', 'before', 'between', 'under', 'again', 'further', 'once', 'here', 'there',
  'any', 'because', 'into', 'through', 'during', 'against', 'below', 'above', 'while',
  'must', 'including', 'within', 'without', 'along', 'well', 'get', 'getting',
  'able', 'please', 'looking', 'join', 'work', 'working', 'like', 'etc', 'per',
  'need', 'needs', 'needed', 'want', 'wants', 'new', 'make', 'makes', 'making',
  'take', 'takes', 'taking', 'use', 'uses', 'using', 'used', 'ensure', 'ensuring',
  'provide', 'providing', 'provided', 'include', 'including', 'included', 'includes',
  'company', 'role', 'position', 'job', 'candidate', 'ideal', 'opportunity',
  'responsibilities', 'requirements', 'qualifications', 'experience', 'years', 'year',
  'strong', 'excellent', 'good', 'great', 'required', 'preferred', 'must', 'minimum',
  'plus', 'bonus', 'nice', 'knowledge', 'understanding', 'ability', 'skills', 'skill',
  'develop', 'developing', 'developed', 'build', 'building', 'built', 'create', 'creating',
  'manage', 'managing', 'managed', 'support', 'supporting', 'supported',
  'help', 'helping', 'helped', 'lead', 'leading', 'led',
  'based', 'related', 'relevant', 'similar', 'appropriate', 'specific',
]);

/**
 * Extract meaningful keywords/phrases from job description text.
 * Like jobsuit.ai, focuses on skills, tools, technologies, and meaningful terms.
 */
const extractKeywordsFromJD = (jobDescription) => {
  const jdLower = jobDescription.toLowerCase();
  const keywords = {
    hardSkills: [],    // Languages, frameworks, databases — weight: 3
    tools: [],         // Tools and platforms — weight: 3
    methodologies: [], // Processes, methodologies — weight: 2.5
    concepts: [],      // Technical concepts — weight: 2
    certifications: [],// Certifications — weight: 3
    softSkills: [],    // Interpersonal skills — weight: 1
    otherTerms: [],    // Important terms extracted contextually — weight: 1.5
  };

  // Phrase matching helper
  const matchPhrase = (phrase) => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    return regex.test(jdLower);
  };

  // Phase 1: Pattern-based extraction (multi-word phrases FIRST for accuracy)
  [...SKILL_PATTERNS.frameworks, ...SKILL_PATTERNS.languages].forEach((skill) => {
    if (matchPhrase(skill)) {
      const normalized = skill.replace(/\\/g, '');
      if (!keywords.hardSkills.includes(normalized)) {
        keywords.hardSkills.push(normalized);
      }
    }
  });

  SKILL_PATTERNS.databases.forEach((db) => {
    if (matchPhrase(db)) {
      if (!keywords.hardSkills.includes(db)) keywords.hardSkills.push(db);
    }
  });

  SKILL_PATTERNS.tools.forEach((tool) => {
    if (matchPhrase(tool)) {
      if (!keywords.tools.includes(tool)) keywords.tools.push(tool);
    }
  });

  SKILL_PATTERNS.methodologies.forEach((method) => {
    if (matchPhrase(method)) {
      if (!keywords.methodologies.includes(method)) keywords.methodologies.push(method);
    }
  });

  SKILL_PATTERNS.concepts.forEach((concept) => {
    if (matchPhrase(concept)) {
      if (!keywords.concepts.includes(concept)) keywords.concepts.push(concept);
    }
  });

  SKILL_PATTERNS.certifications.forEach((cert) => {
    if (matchPhrase(cert)) {
      if (!keywords.certifications.includes(cert)) keywords.certifications.push(cert);
    }
  });

  SKILL_PATTERNS.softSkills.forEach((skill) => {
    if (matchPhrase(skill)) {
      if (!keywords.softSkills.includes(skill)) keywords.softSkills.push(skill);
    }
  });

  // Phase 2: Extract additional important terms via N-gram analysis
  const allFound = new Set([
    ...keywords.hardSkills, ...keywords.tools,
    ...keywords.methodologies, ...keywords.concepts,
    ...keywords.certifications, ...keywords.softSkills,
  ]);

  const words = jdLower
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);

  // Bigrams — find repeated meaningful 2-word phrases
  const bigramCounts = {};
  for (let i = 0; i < words.length - 1; i++) {
    if (NOISE_WORDS.has(words[i]) || NOISE_WORDS.has(words[i + 1])) continue;
    if (words[i].length < 3 || words[i + 1].length < 3) continue;
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (!allFound.has(bigram)) {
      bigramCounts[bigram] = (bigramCounts[bigram] || 0) + 1;
    }
  }

  // Only keep bigrams that appear 2+ times (indicates importance in JD)
  Object.entries(bigramCounts)
    .filter(([, count]) => count >= 2)
    .forEach(([bigram]) => {
      if (!keywords.otherTerms.includes(bigram)) {
        keywords.otherTerms.push(bigram);
      }
    });

  // Important single terms — acronyms and tech-specific words repeated 3+ times
  const singleCounts = {};
  words.forEach((word) => {
    if (word.length < 2 || NOISE_WORDS.has(word) || allFound.has(word)) return;
    // Acronyms (2-6 uppercase-like chars) or tech terms with numbers/special chars
    const isSignificant = (word.length <= 6 && word.length >= 2 && /^[a-z0-9+#]+$/.test(word))
      || /[0-9]/.test(word) || /[+#]/.test(word);
    if (isSignificant) {
      singleCounts[word] = (singleCounts[word] || 0) + 1;
    }
  });

  Object.entries(singleCounts)
    .filter(([, count]) => count >= 3)
    .forEach(([term]) => {
      if (!keywords.otherTerms.includes(term) && !allFound.has(term)) {
        keywords.otherTerms.push(term);
      }
    });

  return keywords;
};

// ─── Category weights (like jobsuit.ai's weighted scoring) ───────
const CATEGORY_WEIGHTS = {
  hardSkills: 3,
  tools: 3,
  methodologies: 2.5,
  concepts: 2,
  certifications: 3,
  softSkills: 1,
  otherTerms: 1.5,
};

/**
 * Calculate ATS compatibility score (0–100)
 * Uses phrase-based matching against categorized keywords from JD.
 *
 * @param {string} resumeText — full text from parsed/generated resume
 * @param {string} jobDescription — job posting text
 * @returns {{ score, matchedKeywords, missingKeywords, breakdown, categories }}
 */
const calculateATSScore = (resumeText, jobDescription) => {
  if (!resumeText || !jobDescription) {
    return { score: 0, matchedKeywords: [], missingKeywords: [], breakdown: {}, categories: {} };
  }

  const resumeLower = resumeText.toLowerCase();
  const keywords = extractKeywordsFromJD(jobDescription);

  let totalWeight = 0;
  let matchedWeight = 0;
  const allMatched = [];
  const allMissing = [];
  const categoryResults = {};

  // Score each category
  Object.entries(keywords).forEach(([category, terms]) => {
    if (terms.length === 0) return;

    const weight = CATEGORY_WEIGHTS[category] || 1;
    const matched = [];
    const missing = [];

    terms.forEach((term) => {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');

      if (regex.test(resumeLower)) {
        matched.push(term);
        matchedWeight += weight;
      } else {
        // Try partial/variant match for compound terms
        // e.g., "react.js" should match "reactjs" or "react"
        const variants = getTermVariants(term);
        const partialMatch = variants.some((v) => {
          const vEscaped = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return new RegExp(`\\b${vEscaped}\\b`, 'i').test(resumeLower);
        });

        if (partialMatch) {
          matched.push(term);
          matchedWeight += weight * 0.7; // 70% credit for variant match
        } else {
          missing.push(term);
        }
      }
      totalWeight += weight;
    });

    categoryResults[category] = {
      total: terms.length,
      matched: matched.length,
      missing: missing.length,
      terms: { matched, missing },
      weight,
    };

    allMatched.push(...matched);
    allMissing.push(...missing);
  });

  // Calculate final score
  const rawScore = totalWeight > 0 ? (matchedWeight / totalWeight) * 100 : 0;
  const score = Math.round(Math.min(rawScore, 100));
  const totalKeywords = allMatched.length + allMissing.length;

  return {
    score,
    matchedKeywords: allMatched,
    missingKeywords: allMissing,
    breakdown: {
      totalJDKeywords: totalKeywords,
      matchedCount: allMatched.length,
      missingCount: allMissing.length,
      matchPercentage: totalKeywords > 0 ? Math.round((allMatched.length / totalKeywords) * 100) : 0,
    },
    categories: categoryResults,
  };
};

/**
 * Generate common variants of a term for flexible matching
 */
const getTermVariants = (term) => {
  const variants = [];

  // "react.js" → "react", "reactjs"
  if (term.includes('.')) {
    variants.push(term.replace(/\./g, ''));
    variants.push(term.split('.')[0]);
  }

  // "node.js" → "nodejs", "node"
  if (term.includes('.js')) {
    variants.push(term.replace('.js', 'js'));
    variants.push(term.replace('.js', ''));
  }

  // "ci/cd" → "ci cd", "cicd"
  if (term.includes('/')) {
    variants.push(term.replace(/\//g, ' '));
    variants.push(term.replace(/\//g, ''));
  }

  // "problem-solving" → "problem solving"
  if (term.includes('-')) {
    variants.push(term.replace(/-/g, ' '));
  }

  // "machine learning" → "ml" (common abbreviations)
  const abbreviations = {
    'machine learning': ['ml'],
    'artificial intelligence': ['ai'],
    'natural language processing': ['nlp'],
    'continuous integration': ['ci'],
    'continuous deployment': ['cd'],
    'user interface': ['ui'],
    'user experience': ['ux'],
    'application programming interface': ['api'],
    'test-driven development': ['tdd'],
    'behavior-driven development': ['bdd'],
    'amazon web services': ['aws'],
    'google cloud platform': ['gcp'],
    'infrastructure as code': ['iac'],
  };

  if (abbreviations[term]) {
    variants.push(...abbreviations[term]);
  }

  return variants;
};

module.exports = { calculateATSScore, extractKeywordsFromJD };
