import { useState, useEffect, useCallback, useRef } from 'react';
import { uploadResume, getResumes, deleteResume, setDefaultResume, getATSScore, optimizeResume } from '../api/resumeApi';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Loader from '../components/ui/Loader';
import toast from 'react-hot-toast';
import {
  HiOutlineUpload,
  HiOutlineTrash,
  HiOutlineStar,
  HiOutlineDocumentText,
  HiOutlineLightningBolt,
} from 'react-icons/hi';

const ResumePage = () => {
  const fileInputRef = useRef(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const [atsResult, setAtsResult] = useState(null);
  const [atsLoading, setAtsLoading] = useState(false);
  const [optimizeResult, setOptimizeResult] = useState(null);
  const [optimizeLoading, setOptimizeLoading] = useState(false);
  const [showAtsModal, setShowAtsModal] = useState(false);
  const [showOptimizeModal, setShowOptimizeModal] = useState(false);
  const [jobDescription, setJobDescription] = useState('');

  const fetchResumes = useCallback(async () => {
    try {
      const { data } = await getResumes();
      setResumes(data.data.resumes);
    } catch {
      toast.error('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchResumes(); }, [fetchResumes]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      await uploadResume(file);
      toast.success('Resume uploaded & parsed!');
      fetchResumes();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume?')) return;
    try {
      await deleteResume(id);
      toast.success('Resume deleted');
      fetchResumes();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultResume(id);
      toast.success('Default resume updated');
      fetchResumes();
    } catch {
      toast.error('Failed to set default');
    }
  };

  const handleAtsScore = async () => {
    if (!jobDescription.trim()) return toast.error('Enter a job description');
    setAtsLoading(true);
    try {
      const { data } = await getATSScore({
        resumeId: selectedResume._id,
        jobDescription,
      });
      setAtsResult(data.data.atsResult);
    } catch (err) {
      toast.error(err.response?.data?.error || 'ATS scoring failed');
    } finally {
      setAtsLoading(false);
    }
  };

  const handleOptimize = async () => {
    if (!jobDescription.trim()) return toast.error('Enter a job description');
    setOptimizeLoading(true);
    try {
      const { data } = await optimizeResume({
        resumeId: selectedResume._id,
        jobDescription,
      });
      setOptimizeResult(data.data.suggestions);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Optimization failed');
    } finally {
      setOptimizeLoading(false);
    }
  };

  if (loading) return <Loader size="lg" className="mt-20" />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resumes</h1>
          <p className="text-gray-500 text-sm mt-1">Upload, parse, and optimize your resumes with AI</p>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf,.docx,.txt"
          onChange={handleUpload}
        />
        <Button onClick={() => fileInputRef.current?.click()} loading={uploading}>
          <HiOutlineUpload className="w-4 h-4" /> Upload Resume
        </Button>
      </div>

      {resumes.length === 0 ? (
        <Card className="text-center py-16">
          <HiOutlineDocumentText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No resumes yet</h3>
          <p className="text-gray-500 text-sm">Upload a PDF or DOCX to get started</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resumes.map((resume) => (
            <Card key={resume._id} className="relative">
              {resume.isDefault && (
                <div className="absolute top-3 right-3">
                  <Badge color="indigo">Default</Badge>
                </div>
              )}
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <HiOutlineDocumentText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 truncate">{resume.fileName}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(resume.createdAt).toLocaleDateString()} · v{resume.version}
                  </p>
                </div>
              </div>

              {/* Parsed skills */}
              {resume.parsedSkills?.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-medium text-gray-500 mb-2">Extracted Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {resume.parsedSkills.slice(0, 8).map((skill) => (
                      <Badge key={skill} color="blue">{skill}</Badge>
                    ))}
                    {resume.parsedSkills.length > 8 && (
                      <Badge color="gray">+{resume.parsedSkills.length - 8}</Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                <button
                  onClick={() => { setSelectedResume(resume); setShowAtsModal(true); setAtsResult(null); setJobDescription(''); }}
                  className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium"
                >
                  <HiOutlineLightningBolt className="w-3.5 h-3.5" /> ATS Score
                </button>
                <button
                  onClick={() => { setSelectedResume(resume); setShowOptimizeModal(true); setOptimizeResult(null); setJobDescription(''); }}
                  className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 font-medium"
                >
                  <HiOutlineStar className="w-3.5 h-3.5" /> Optimize
                </button>
                <div className="ml-auto flex gap-1">
                  {!resume.isDefault && (
                    <button
                      onClick={() => handleSetDefault(resume._id)}
                      className="p-1.5 text-gray-400 hover:text-indigo-600 rounded"
                      title="Set as default"
                    >
                      <HiOutlineStar className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(resume._id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded"
                  >
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ATS Score Modal */}
      <Modal
        isOpen={showAtsModal}
        onClose={() => setShowAtsModal(false)}
        title="ATS Compatibility Score"
        size="lg"
      >
        <div className="space-y-4">
          <textarea
            className="input-field min-h-[120px]"
            placeholder="Paste the job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
          <Button onClick={handleAtsScore} loading={atsLoading}>
            Calculate ATS Score
          </Button>

          {atsResult && (
            <div className="mt-6 space-y-4">
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full text-3xl font-bold
                  ${atsResult.score >= 70 ? 'bg-green-100 text-green-700' :
                    atsResult.score >= 40 ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'}`}>
                  {atsResult.score}%
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-green-700 mb-2">✅ Matched Keywords ({atsResult.matchedKeywords.length})</p>
                  <div className="flex flex-wrap gap-1">
                    {atsResult.matchedKeywords.map((k) => (
                      <Badge key={k} color="green">{k}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-red-700 mb-2">❌ Missing Keywords ({atsResult.missingKeywords.length})</p>
                  <div className="flex flex-wrap gap-1">
                    {atsResult.missingKeywords.map((k) => (
                      <Badge key={k} color="red">{k}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Optimize Modal */}
      <Modal
        isOpen={showOptimizeModal}
        onClose={() => setShowOptimizeModal(false)}
        title="AI Resume Optimization"
        size="xl"
      >
        <div className="space-y-4">
          <textarea
            className="input-field min-h-[120px]"
            placeholder="Paste the target job description..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
          <Button onClick={handleOptimize} loading={optimizeLoading}>
            Get AI Suggestions
          </Button>

          {optimizeResult && (
            <div className="mt-6 space-y-4">
              {optimizeResult.overallScore && (
                <div className="flex items-center gap-3 p-4 bg-primary-50 rounded-lg">
                  <span className="text-2xl font-bold text-primary-700">{optimizeResult.overallScore}/10</span>
                  <span className="text-sm text-primary-600">Overall Resume Score</span>
                </div>
              )}

              {optimizeResult.suggestions?.map((s, i) => (
                <div key={i} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge color={s.priority === 'high' ? 'red' : s.priority === 'medium' ? 'yellow' : 'green'}>
                      {s.priority}
                    </Badge>
                    <span className="text-sm font-medium text-gray-700">{s.section}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{s.issue}</p>
                  <p className="text-sm text-green-700 mt-1">💡 {s.recommendation}</p>
                </div>
              ))}

              {optimizeResult.rawAdvice && (
                <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-700 whitespace-pre-wrap">
                  {optimizeResult.rawAdvice}
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default ResumePage;
