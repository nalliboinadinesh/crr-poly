import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  GitBranch, 
  BookOpen, 
  Users, 
  ClipboardCheck, 
  FileText, 
  LogOut 
} from 'lucide-react';

function Layout({ children, setIsAuthenticated }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    setIsAuthenticated(false);
    navigate('/login');
  };

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/branches', icon: GitBranch, label: 'Branches' },
    { path: '/regulations', icon: BookOpen, label: 'Regulations' },
    { path: '/students', icon: Users, label: 'Students' },
    { path: '/attendance', icon: ClipboardCheck, label: 'Attendance' },
    { path: '/marks', icon: FileText, label: 'Marks' },
  ];

  return (
    <div className="flex h-screen" style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a8a)' }}>
      {/* Sidebar */}
      <div className="w-64 bg-[#1e293b] border-r border-gray-700">
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center space-x-2 mb-1">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">●</span>
            </div>
            <h1 className="text-lg font-bold text-white">Admin Portal</h1>
          </div>
        </div>

        <div className="px-3 py-4">
          <p className="text-xs text-gray-400 uppercase tracking-wider px-3 mb-3">Management</p>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-3 py-2.5 rounded-lg transition ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  <span className="font-medium">{item.label}</span>
                  {isActive && <span className="ml-auto">›</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="absolute bottom-0 w-64 p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="flex items-center px-3 py-2.5 hover:bg-red-600 transition w-full text-left rounded-lg text-gray-400 hover:text-white"
          >
            <LogOut className="w-5 h-5 mr-3" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
}

export default Layout;
