import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getApplicationStats } from '../api/applicationApi';
import { getResumes } from '../api/resumeApi';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Loader from '../components/ui/Loader';
import {
  HiOutlineBriefcase,
  HiOutlineDocumentText,
  HiOutlineChatAlt2,
  HiOutlineTrendingUp,
} from 'react-icons/hi';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [resumeCount, setResumeCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, resumesRes] = await Promise.all([
          getApplicationStats(),
          getResumes(),
        ]);
        setStats(statsRes.data.data.stats);
        setResumeCount(resumesRes.data.data.resumes.length);
      } catch {
        // Stats may be empty for new users
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader size="lg" className="mt-20" />;

  const statCards = [
    {
      label: 'Total Applications',
      value: stats?.total || 0,
      icon: HiOutlineBriefcase,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Interviews',
      value: stats?.statusBreakdown?.interview || 0,
      icon: HiOutlineChatAlt2,
      color: 'text-yellow-600 bg-yellow-50',
    },
    {
      label: 'Offers',
      value: stats?.statusBreakdown?.offer || 0,
      icon: HiOutlineTrendingUp,
      color: 'text-green-600 bg-green-50',
    },
    {
      label: 'Resumes',
      value: resumeCount,
      icon: HiOutlineDocumentText,
      color: 'text-purple-600 bg-purple-50',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's an overview of your job search progress.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <Link to="/applications">
          <Card className="hover:border-primary-300 hover:shadow-md transition-all cursor-pointer">
            <h3 className="font-semibold text-gray-900 mb-1">📋 Kanban Board</h3>
            <p className="text-sm text-gray-500">
              Track applications across stages with drag-and-drop
            </p>
          </Card>
        </Link>
        <Link to="/resumes">
          <Card className="hover:border-primary-300 hover:shadow-md transition-all cursor-pointer">
            <h3 className="font-semibold text-gray-900 mb-1">📄 Resume Analyzer</h3>
            <p className="text-sm text-gray-500">
              Upload resume, get ATS score & AI optimization tips
            </p>
          </Card>
        </Link>
        <Link to="/cover-letter">
          <Card className="hover:border-primary-300 hover:shadow-md transition-all cursor-pointer">
            <h3 className="font-semibold text-gray-900 mb-1">✉️ Cover Letter AI</h3>
            <p className="text-sm text-gray-500">
              Generate tailored cover letters with streaming AI
            </p>
          </Card>
        </Link>
      </div>

      {/* Status breakdown */}
      {stats?.statusBreakdown && (
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Application Status Breakdown</h3>
          <div className="flex flex-wrap gap-4">
            {Object.entries(stats.statusBreakdown).map(([status, count]) => (
              <div key={status} className="flex items-center gap-2">
                <Badge status={status}>{status}</Badge>
                <span className="text-lg font-semibold text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default DashboardPage;
