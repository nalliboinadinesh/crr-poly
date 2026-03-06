import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, GitBranch, BookOpen, FileText, TrendingUp, Bell } from 'lucide-react';
import api from '../utils/api';

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalBranches: 0,
    totalSubjects: 0,
    totalMaterials: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const cards = [
    { title: 'Total Students', value: stats.totalStudents, icon: Users, color: 'from-blue-500 to-blue-600', iconBg: 'bg-blue-500' },
    { title: 'Total Branches', value: stats.totalBranches, icon: TrendingUp, color: 'from-green-500 to-green-600', iconBg: 'bg-green-500' },
    { title: 'Total Subjects', value: stats.totalSubjects, icon: BookOpen, color: 'from-orange-500 to-orange-600', iconBg: 'bg-orange-500' },
    { title: 'Materials Uploaded', value: stats.totalMaterials, icon: FileText, color: 'from-purple-500 to-purple-600', iconBg: 'bg-purple-500' },
  ];

  const quickActions = [
    { label: 'Add Student', color: 'bg-blue-600 hover:bg-blue-700', indicator: 'bg-blue-500', path: '/students' },
    { label: 'Add Branch', color: 'bg-green-600 hover:bg-green-700', indicator: 'bg-green-500', path: '/branches' },
    { label: 'Add Regulation', color: 'bg-orange-600 hover:bg-orange-700', indicator: 'bg-orange-500', path: '/regulations' },
    { label: 'View Reports', color: 'bg-purple-600 hover:bg-purple-700', indicator: 'bg-purple-500', path: '/' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="text-gray-400 text-sm mb-2">Welcome back,</p>
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-400">CR Reddy Polytechnic Student Management System</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-[#1e293b] rounded-xl p-6 border border-gray-700 hover:border-gray-600 transition">
              <div className="flex items-center justify-between mb-4">
                <div className={`${card.iconBg} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-4xl font-bold text-white mb-2">{card.value}</p>
              <p className="text-gray-400 text-sm">{card.title}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1 bg-[#1e293b] rounded-xl p-6 border border-gray-700">
          <div className="flex items-center mb-6">
            <TrendingUp className="w-5 h-5 text-blue-500 mr-2" />
            <h2 className="text-lg font-bold text-white">Quick Actions</h2>
          </div>
          <div className="space-y-3">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => navigate(action.path)}
                className="w-full flex items-center justify-between px-4 py-3 bg-[#0f172a] hover:bg-gray-800 rounded-lg transition text-left group"
              >
                <span className="text-gray-300 group-hover:text-white">{action.label}</span>
                <div className={`w-2 h-2 rounded-full ${action.indicator}`}></div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Students */}
        <div className="lg:col-span-1 bg-[#1e293b] rounded-xl p-6 border border-gray-700">
          <div className="flex items-center mb-6">
            <Users className="w-5 h-5 text-green-500 mr-2" />
            <h2 className="text-lg font-bold text-white">Recent Students</h2>
          </div>
          <div className="text-center py-8">
            <p className="text-gray-400">No students added yet.</p>
          </div>
        </div>

        {/* Recent Announcements */}
        <div className="lg:col-span-1 bg-[#1e293b] rounded-xl p-6 border border-gray-700">
          <div className="flex items-center mb-6">
            <Bell className="w-5 h-5 text-orange-500 mr-2" />
            <h2 className="text-lg font-bold text-white">Recent Announcements</h2>
          </div>
          <div className="text-center py-8">
            <p className="text-gray-400">No announcements yet.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
