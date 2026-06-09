import { useState, useEffect } from 'react';
import { getApplicationStats } from '../api/applicationApi';
import Card from '../components/ui/Card';
import Loader from '../components/ui/Loader';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const STATUS_COLORS = {
  saved: '#9ca3af',
  applied: '#3b82f6',
  interview: '#eab308',
  offer: '#22c55e',
  rejected: '#ef4444',
};

const AnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await getApplicationStats();
        setStats(data.data.stats);
      } catch {
        // empty for new users
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <Loader size="lg" className="mt-20" />;

  const pieData = stats?.statusBreakdown
    ? Object.entries(stats.statusBreakdown)
        .filter(([_, count]) => count > 0)
        .map(([name, value]) => ({ name, value }))
    : [];

  const barData = stats?.timeline || [];

  const responseRate = stats?.total
    ? Math.round(
        ((stats.statusBreakdown.interview + stats.statusBreakdown.offer) /
          stats.total) *
          100
      )
    : 0;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Track your job search performance</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <Card>
          <p className="text-sm text-gray-500 mb-1">Total Applications</p>
          <p className="text-3xl font-bold text-gray-900">{stats?.total || 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500 mb-1">Response Rate</p>
          <p className="text-3xl font-bold text-primary-600">{responseRate}%</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500 mb-1">Offers</p>
          <p className="text-3xl font-bold text-green-600">
            {stats?.statusBreakdown?.offer || 0}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Pie Chart */}
        <Card>
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Status Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLORS[entry.name] || '#6b7280'}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
              No data yet — add applications to see charts
            </div>
          )}
        </Card>

        {/* Monthly Timeline Bar Chart */}
        <Card>
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Application Timeline</h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
              No timeline data yet
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsPage;
