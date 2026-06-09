import { useState } from 'react';
import { getInterviewQuestions } from '../api/resumeApi';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';
import { HiOutlineChevronDown, HiOutlineChevronUp } from 'react-icons/hi';

const difficultyOptions = [
  { value: 'easy', label: '🟢 Easy', color: 'green' },
  { value: 'medium', label: '🟡 Medium', color: 'yellow' },
  { value: 'hard', label: '🔴 Hard', color: 'red' },
];

const categoryColors = {
  technical: 'blue',
  behavioral: 'purple',
  situational: 'yellow',
  'culture-fit': 'green',
  general: 'gray',
};

const InterviewPrepPage = () => {
  const [position, setPosition] = useState('');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedQ, setExpandedQ] = useState(null);

  const handleGenerate = async () => {
    if (!position.trim()) return toast.error('Position is required');

    setLoading(true);
    try {
      const { data } = await getInterviewQuestions({
        position,
        company,
        jobDescription,
        difficulty,
      });
      setQuestions(data.data.questions);
      toast.success(`${data.data.questions.length} questions generated!`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Interview Prep</h1>
        <p className="text-gray-500 text-sm mt-1">AI-generated interview questions tailored to your target role</p>
      </div>

      {/* Input section */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <Input
            label="Position *"
            placeholder="Frontend Developer"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
          />
          <Input
            label="Company"
            placeholder="Google (optional)"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Difficulty</label>
          <div className="flex gap-2">
            {difficultyOptions.map((d) => (
              <button
                key={d.value}
                onClick={() => setDifficulty(d.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors
                  ${difficulty === d.value
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Job Description (optional)</label>
          <textarea
            className="input-field min-h-[100px]"
            placeholder="Paste job description for more relevant questions..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </div>

        <Button onClick={handleGenerate} loading={loading}>
          🎯 Generate Interview Questions
        </Button>
      </Card>

      {/* Questions list */}
      {questions.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">
            {questions.length} Questions Generated
          </h2>

          {questions.map((q, idx) => (
            <Card key={idx} padding={false}>
              <button
                onClick={() => setExpandedQ(expandedQ === idx ? null : idx)}
                className="w-full flex items-start gap-3 p-4 text-left hover:bg-gray-50 transition-colors"
              >
                <span className="w-7 h-7 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{q.question}</p>
                  <div className="flex gap-2 mt-1.5">
                    <Badge color={categoryColors[q.category] || 'gray'}>{q.category}</Badge>
                    <Badge color={q.difficulty === 'hard' ? 'red' : q.difficulty === 'easy' ? 'green' : 'yellow'}>
                      {q.difficulty}
                    </Badge>
                  </div>
                </div>
                {expandedQ === idx ? (
                  <HiOutlineChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                ) : (
                  <HiOutlineChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                )}
              </button>

              {expandedQ === idx && (
                <div className="px-4 pb-4 ml-10 space-y-3 border-t border-gray-100 mt-0 pt-3">
                  {q.sampleAnswer && (
                    <div>
                      <p className="text-xs font-semibold text-green-700 mb-1">💡 Sample Answer</p>
                      <p className="text-sm text-gray-600 leading-relaxed">{q.sampleAnswer}</p>
                    </div>
                  )}
                  {q.tips && (
                    <div>
                      <p className="text-xs font-semibold text-primary-700 mb-1">📝 Tips</p>
                      <p className="text-sm text-gray-600">{q.tips}</p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default InterviewPrepPage;
