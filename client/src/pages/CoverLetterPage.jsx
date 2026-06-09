import { useState, useEffect } from 'react';
import { getResumes, generateCoverLetter } from '../api/resumeApi';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Loader from '../components/ui/Loader';
import toast from 'react-hot-toast';

const tones = [
  { value: 'professional', label: '💼 Professional' },
  { value: 'conversational', label: '💬 Conversational' },
  { value: 'enthusiastic', label: '🔥 Enthusiastic' },
  { value: 'concise', label: '⚡ Concise' },
];

const CoverLetterPage = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [tone, setTone] = useState('professional');
  const [generatedLetter, setGeneratedLetter] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [loading, setLoading] = useState(true);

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
    if (!position.trim()) return toast.error('Position is required');
    if (!selectedResumeId) return toast.error('Select a resume');

    setIsStreaming(true);
    setGeneratedLetter('');

    try {
      await generateCoverLetter(
        {
          resumeId: selectedResumeId,
          company,
          position,
          jobDescription,
          tone,
        },
        (_chunk, fullText) => {
          setGeneratedLetter(fullText);
        }
      );
      toast.success('Cover letter generated!');
    } catch (err) {
      toast.error('Generation failed — check your OpenAI API key');
    } finally {
      setIsStreaming(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLetter);
    toast.success('Copied to clipboard!');
  };

  if (loading) return <Loader size="lg" className="mt-20" />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">AI Cover Letter Generator</h1>
        <p className="text-gray-500 text-sm mt-1">
          Generate tailored cover letters with real-time AI streaming
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input form */}
        <Card>
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Cover Letter Details</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Resume</label>
              <select
                className="input-field"
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
              >
                <option value="">Select resume...</option>
                {resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.fileName} {r.isDefault ? '(Default)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Company"
                placeholder="Google"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
              <Input
                label="Position *"
                placeholder="Senior Frontend Developer"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tone</label>
              <div className="grid grid-cols-2 gap-2">
                {tones.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setTone(t.value)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors
                      ${tone === t.value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Job Description</label>
              <textarea
                className="input-field min-h-[120px]"
                placeholder="Paste the job description for best results..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>

            <Button onClick={handleGenerate} loading={isStreaming} className="w-full">
              {isStreaming ? 'Generating...' : '✨ Generate Cover Letter'}
            </Button>
          </div>
        </Card>

        {/* Output */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-700">Generated Cover Letter</h3>
            {generatedLetter && (
              <Button variant="secondary" size="sm" onClick={copyToClipboard}>
                📋 Copy
              </Button>
            )}
          </div>

          {generatedLetter ? (
            <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
              {generatedLetter}
              {isStreaming && <span className="inline-block w-2 h-5 bg-primary-500 animate-pulse ml-0.5" />}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <span className="text-4xl mb-3">✉️</span>
              <p className="text-sm">Your generated cover letter will appear here</p>
              <p className="text-xs mt-1">Streamed in real-time via SSE</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default CoverLetterPage;
