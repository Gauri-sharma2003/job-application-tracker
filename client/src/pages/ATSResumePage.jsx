import { useState, useEffect, useRef } from 'react';
import { getResumes, generateATSResume } from '../api/resumeApi';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import toast from 'react-hot-toast';
import { HiOutlineDownload, HiOutlineSparkles, HiCheck, HiX } from 'react-icons/hi';

// ─── ATS Score Circle (like jobsuit.ai) ───────────────────────────
const ScoreCircle = ({ score }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#16a34a' : score >= 60 ? '#d97706' : '#dc2626';

  return (
    <div className="flex flex-col items-center">
      <svg width="100" height="100" className="transform -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={radius} fill="none"
          stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ marginTop: '28px' }}>
        <span className="text-2xl font-bold" style={{ color }}>{score}%</span>
        <span className="text-[10px] text-gray-500">ATS Score</span>
      </div>
    </div>
  );
};

// ─── Keyword Category Badge ──────────────────────────────────────
const CategoryBadge = ({ category, data }) => {
  const labels = {
    hardSkills: { name: 'Skills & Tech', emoji: '💻' },
    tools: { name: 'Tools', emoji: '🔧' },
    methodologies: { name: 'Methods', emoji: '⚙️' },
    concepts: { name: 'Concepts', emoji: '📐' },
    certifications: { name: 'Certs', emoji: '🏆' },
    softSkills: { name: 'Soft Skills', emoji: '🤝' },
    otherTerms: { name: 'Other', emoji: '📋' },
  };

  const label = labels[category] || { name: category, emoji: '📌' };
  const pct = data.total > 0 ? Math.round((data.matched / data.total) * 100) : 0;
  const color = pct >= 80 ? 'bg-green-50 border-green-200 text-green-700'
    : pct >= 50 ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
    : 'bg-red-50 border-red-200 text-red-700';

  return (
    <div className={`px-3 py-2 rounded-lg border ${color}`}>
      <div className="flex items-center gap-1.5">
        <span className="text-sm">{label.emoji}</span>
        <span className="text-xs font-semibold">{label.name}</span>
        <span className="text-xs font-bold ml-auto">{data.matched}/{data.total}</span>
      </div>
    </div>
  );
};

// ─── Keyword Pills (matched/missing) ────────────────────────────
const KeywordPills = ({ matched, missing }) => (
  <div className="space-y-3">
    {matched.length > 0 && (
      <div>
        <p className="text-xs font-semibold text-green-700 mb-1.5 flex items-center gap-1">
          <HiCheck className="w-3.5 h-3.5" /> Matched ({matched.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {matched.map((kw) => (
            <span key={kw} className="px-2 py-0.5 text-[11px] font-medium bg-green-100 text-green-800 rounded-full border border-green-200">
              {kw}
            </span>
          ))}
        </div>
      </div>
    )}
    {missing.length > 0 && (
      <div>
        <p className="text-xs font-semibold text-red-700 mb-1.5 flex items-center gap-1">
          <HiX className="w-3.5 h-3.5" /> Missing ({missing.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {missing.map((kw) => (
            <span key={kw} className="px-2 py-0.5 text-[11px] font-medium bg-red-50 text-red-700 rounded-full border border-red-200">
              {kw}
            </span>
          ))}
        </div>
      </div>
    )}
  </div>
);

// ─── Resume Renderer (Overleaf/LaTeX style) ──────────────────────

/**
 * Normalize a URL — handles all possible AI output formats:
 * - "https://linkedin.com/in/user" → as is
 * - "linkedin.com/in/user" → add https://
 * - "www.linkedin.com/in/user" → add https://
 * - "in/user" or "/in/user" → build full linkedin URL
 * - "user" (just a handle) → build full URL based on type
 * - "https://https://..." → fix duplicate protocols
 */
const normalizeUrl = (url, type = 'generic') => {
  if (!url) return '';
  let cleaned = url.trim();

  // Strip duplicate protocols (https://https://...)
  cleaned = cleaned.replace(/^(https?:\/\/)+/gi, '');
  // Strip leading slashes
  cleaned = cleaned.replace(/^\/+/, '');

  // LinkedIn-specific handling
  if (type === 'linkedin') {
    // If it's just a username/handle (no domain, no path prefix)
    if (!cleaned.includes('linkedin') && !cleaned.includes('/')) {
      return `https://linkedin.com/in/${cleaned}`;
    }
    // If it starts with "in/" (path only)
    if (cleaned.startsWith('in/')) {
      return `https://linkedin.com/${cleaned}`;
    }
    // If it has linkedin but no full domain
    if (cleaned.startsWith('linkedin.com')) {
      return `https://${cleaned}`;
    }
    if (cleaned.startsWith('www.linkedin.com')) {
      return `https://${cleaned}`;
    }
  }

  // GitHub-specific handling
  if (type === 'github') {
    if (!cleaned.includes('github') && !cleaned.includes('/')) {
      return `https://github.com/${cleaned}`;
    }
    if (cleaned.startsWith('github.com')) {
      return `https://${cleaned}`;
    }
    if (cleaned.startsWith('www.github.com')) {
      return `https://${cleaned}`;
    }
  }

  // Generic: just ensure https://
  if (!cleaned.startsWith('http')) {
    return `https://${cleaned}`;
  }
  return `https://${cleaned}`;
};

// Get clean display text for a URL
const displayUrl = (url, type = 'generic') => {
  if (!url) return '';
  let cleaned = url.trim().replace(/^(https?:\/\/)?(www\.)?/i, '');

  // For linkedin, ensure it shows as "linkedin.com/in/..."
  if (type === 'linkedin') {
    if (!cleaned.includes('linkedin.com')) {
      if (cleaned.startsWith('in/')) return `linkedin.com/${cleaned}`;
      if (!cleaned.includes('/')) return `linkedin.com/in/${cleaned}`;
    }
  }

  // For github, ensure it shows as "github.com/..."
  if (type === 'github') {
    if (!cleaned.includes('github.com')) {
      if (!cleaned.includes('/')) return `github.com/${cleaned}`;
    }
  }

  return cleaned;
};

const ResumePreview = ({ data, resumeRef }) => {
  if (!data || data.rawText) {
    return (
      <div ref={resumeRef} className="resume-container p-8 bg-white text-gray-900 font-serif text-sm leading-relaxed">
        <pre className="whitespace-pre-wrap font-serif">{data?.rawText || ''}</pre>
      </div>
    );
  }

  return (
    <div ref={resumeRef} className="resume-container bg-white text-gray-900" style={{ fontFamily: "'Times New Roman', 'CMU Serif', Georgia, serif", padding: '40px 50px', lineHeight: '1.4' }}>
      {/* Header — Name & Contact */}
      <div style={{ textAlign: 'center', marginBottom: '16px', borderBottom: '2px solid #111', paddingBottom: '12px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 'bold', margin: '0 0 4px', letterSpacing: '1px', textTransform: 'uppercase' }}>
          {data.name}
        </h1>
        {data.title && (
          <p style={{ fontSize: '12px', color: '#444', margin: '0 0 8px', fontStyle: 'italic' }}>{data.title}</p>
        )}
        {data.contact && (
          <div style={{ fontSize: '10px', color: '#333', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px' }}>
            {data.contact.email && <span><a href={`mailto:${data.contact.email}`} style={{ color: '#1a0dab', textDecoration: 'underline' }}>{data.contact.email}</a></span>}
            {data.contact.phone && <span>| {data.contact.phone}</span>}
            {data.contact.location && <span>| {data.contact.location}</span>}
            {data.contact.linkedin && (
              <span>| <a href={normalizeUrl(data.contact.linkedin, 'linkedin')} target="_blank" rel="noopener noreferrer" style={{ color: '#1a0dab', textDecoration: 'underline' }}>{displayUrl(data.contact.linkedin, 'linkedin')}</a></span>
            )}
            {data.contact.github && (
              <span>| <a href={normalizeUrl(data.contact.github, 'github')} target="_blank" rel="noopener noreferrer" style={{ color: '#1a0dab', textDecoration: 'underline' }}>{displayUrl(data.contact.github, 'github')}</a></span>
            )}
            {data.contact.portfolio && (
              <span>| <a href={normalizeUrl(data.contact.portfolio)} target="_blank" rel="noopener noreferrer" style={{ color: '#1a0dab', textDecoration: 'underline' }}>{displayUrl(data.contact.portfolio)}</a></span>
            )}
          </div>
        )}
      </div>

      {/* Summary */}
      {data.summary && (
        <Section title="Professional Summary">
          <p style={{ fontSize: '11px', color: '#222', margin: 0 }}>{data.summary}</p>
        </Section>
      )}

      {/* Experience */}
      {data.experience?.length > 0 && (
        <Section title="Experience">
          {data.experience.map((exp, i) => (
            <div key={i} style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <strong style={{ fontSize: '12px' }}>{exp.title}</strong>
                <span style={{ fontSize: '10px', color: '#555' }}>{exp.startDate} — {exp.endDate}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <em style={{ fontSize: '11px', color: '#333' }}>{exp.company}</em>
                {exp.location && <span style={{ fontSize: '10px', color: '#555' }}>{exp.location}</span>}
              </div>
              {exp.bullets?.length > 0 && (
                <ul style={{ margin: '4px 0 0 16px', padding: 0, listStyleType: 'disc' }}>
                  {exp.bullets.map((bullet, j) => (
                    <li key={j} style={{ fontSize: '11px', color: '#222', marginBottom: '2px' }}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Projects */}
      {data.projects?.length > 0 && (
        <Section title="Projects">
          {data.projects.map((proj, i) => (
            <div key={i} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <strong style={{ fontSize: '12px' }}>{proj.name}</strong>
                {proj.link && (
                  <a href={normalizeUrl(proj.link)} target="_blank" rel="noopener noreferrer" style={{ fontSize: '9px', color: '#1a0dab', textDecoration: 'underline' }}>
                    [{displayUrl(proj.link)}]
                  </a>
                )}
              </div>
              <p style={{ fontSize: '11px', color: '#222', margin: '2px 0' }}>{proj.description}</p>
              {proj.tech?.length > 0 && (
                <p style={{ fontSize: '10px', color: '#555', margin: '2px 0', fontStyle: 'italic' }}>
                  Tech: {proj.tech.join(', ')}
                </p>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Skills */}
      {data.skills && (
        <Section title="Technical Skills">
          <div style={{ fontSize: '11px' }}>
            {data.skills.technical?.length > 0 && (
              <p style={{ margin: '2px 0' }}><strong>Languages & Frameworks:</strong> {data.skills.technical.join(', ')}</p>
            )}
            {data.skills.tools?.length > 0 && (
              <p style={{ margin: '2px 0' }}><strong>Tools & Platforms:</strong> {data.skills.tools.join(', ')}</p>
            )}
            {data.skills.soft?.length > 0 && (
              <p style={{ margin: '2px 0' }}><strong>Soft Skills:</strong> {data.skills.soft.join(', ')}</p>
            )}
          </div>
        </Section>
      )}

      {/* Education */}
      {data.education?.length > 0 && (
        <Section title="Education">
          {data.education.map((edu, i) => (
            <div key={i} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <strong style={{ fontSize: '12px' }}>{edu.degree}</strong>
                <span style={{ fontSize: '10px', color: '#555' }}>{edu.year}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <em style={{ fontSize: '11px', color: '#333' }}>{edu.institution}</em>
                {edu.location && <span style={{ fontSize: '10px', color: '#555' }}>{edu.location}</span>}
              </div>
              {edu.gpa && <p style={{ fontSize: '10px', color: '#444', margin: '2px 0' }}>GPA: {edu.gpa}</p>}
            </div>
          ))}
        </Section>
      )}

      {/* Certifications */}
      {data.certifications?.length > 0 && (
        <Section title="Certifications">
          <ul style={{ margin: '0 0 0 16px', padding: 0, listStyleType: 'disc' }}>
            {data.certifications.map((cert, i) => (
              <li key={i} style={{ fontSize: '11px', color: '#222', marginBottom: '2px' }}>{cert}</li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
};

const Section = ({ title, children }) => (
  <div style={{ marginBottom: '14px' }}>
    <h2 style={{ fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #555', paddingBottom: '2px', margin: '0 0 6px', color: '#111' }}>
      {title}
    </h2>
    {children}
  </div>
);

// ─── Main Page ───────────────────────────────────────────────────
const ATSResumePage = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [generatedResume, setGeneratedResume] = useState(null);
  const [scoreResult, setScoreResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const resumeRef = useRef(null);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const { data } = await getResumes();
        setResumes(data.data.resumes);
        const def = data.data.resumes.find((r) => r.isDefault);
        if (def) setSelectedResumeId(def._id);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchResumes();
  }, []);

  const handleGenerate = async () => {
    if (!selectedResumeId) return toast.error('Select a resume');
    if (!jobDescription.trim()) return toast.error('Paste the job description');

    setGenerating(true);
    setGeneratedResume(null);
    setScoreResult(null);

    try {
      const { data } = await generateATSResume({
        resumeId: selectedResumeId,
        jobDescription,
      });
      setGeneratedResume(data.data.atsResume);
      setScoreResult(data.data.score);
      toast.success('ATS-optimized resume generated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to generate ATS resume');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!resumeRef.current) return;

    const html2pdf = (await import('html2pdf.js')).default;

    const opt = {
      margin: 0,
      filename: 'ATS_Optimized_Resume.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
    };

    html2pdf().set(opt).from(resumeRef.current).save();
    toast.success('PDF downloading...');
  };

  if (loading) return <Loader size="lg" className="mt-20" />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">ATS Resume Builder</h1>
        <p className="text-gray-500 text-sm mt-1">
          AI extracts exact keywords from the job description and rewrites your resume to match 85-100% — like Jobsuit.ai
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <Card>
          <h3 className="text-sm font-semibold text-gray-700 mb-4">📄 Input</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Select Your Resume
              </label>
              <select
                className="input-field"
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
              >
                <option value="">Choose a resume...</option>
                {resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.fileName} {r.isDefault ? '(Default)' : ''}
                  </option>
                ))}
              </select>
              {resumes.length === 0 && (
                <p className="text-xs text-red-500 mt-1">
                  No resumes uploaded. Go to Resumes page first.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Job Description *
              </label>
              <textarea
                className="input-field min-h-[280px]"
                placeholder="Paste the full job description here. Include requirements, responsibilities, and qualifications for best results..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>

            <Button onClick={handleGenerate} loading={generating} className="w-full">
              <HiOutlineSparkles className="w-4 h-4" />
              {generating ? 'Generating ATS Resume...' : 'Generate ATS-Friendly Resume'}
            </Button>

            {generating && (
              <p className="text-xs text-gray-400 text-center animate-pulse">
                AI is rewriting your resume to maximize ATS compatibility...
              </p>
            )}
          </div>
        </Card>

        {/* Output Panel */}
        <div className="space-y-4">
          {/* Score Breakdown — jobsuit.ai style */}
          {scoreResult && (
            <Card className="!p-4">
              <div className="flex items-start gap-4">
                {/* Score Circle */}
                <div className="relative flex-shrink-0">
                  <ScoreCircle score={scoreResult.score} />
                </div>

                {/* Category Breakdown */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-bold text-gray-900">Keyword Match</h4>
                    <span className="text-xs text-gray-500">
                      {scoreResult.breakdown.matchedCount}/{scoreResult.breakdown.totalJDKeywords} keywords
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {scoreResult.categories && Object.entries(scoreResult.categories).map(([cat, data]) => (
                      <CategoryBadge key={cat} category={cat} data={data} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Keyword Pills */}
              <div className="mt-4 pt-3 border-t border-gray-100">
                <KeywordPills
                  matched={scoreResult.matchedKeywords || []}
                  missing={scoreResult.missingKeywords || []}
                />
              </div>
            </Card>
          )}

          {/* Controls */}
          {generatedResume && (
            <div className="flex items-center justify-end">
              <Button size="sm" onClick={handleDownloadPDF}>
                <HiOutlineDownload className="w-4 h-4" /> Download PDF
              </Button>
            </div>
          )}

          {/* Resume Preview */}
          <div className="border border-gray-300 rounded-lg shadow-sm overflow-hidden max-h-[75vh] overflow-y-auto bg-white">
            {generatedResume ? (
              <ResumePreview data={generatedResume} resumeRef={resumeRef} />
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-gray-400">
                <HiOutlineSparkles className="w-12 h-12 mb-3 text-gray-300" />
                <p className="text-sm font-medium">Your ATS-optimized resume will appear here</p>
                <p className="text-xs mt-1">Professional format with proper sections, links & PDF download</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ATSResumePage;
