import { NavLink } from 'react-router-dom';
import {
  HiOutlineViewBoards,
  HiOutlineDocumentText,
  HiOutlineClipboardList,
  HiOutlineChatAlt2,
  HiOutlineChartBar,
  HiOutlineTemplate,
  HiOutlineSparkles,
} from 'react-icons/hi';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: HiOutlineTemplate },
  { to: '/applications', label: 'Applications', icon: HiOutlineViewBoards },
  { to: '/resumes', label: 'Resumes', icon: HiOutlineDocumentText },
  { to: '/ats-resume', label: 'ATS Resume', icon: HiOutlineSparkles },
  { to: '/cover-letter', label: 'Cover Letter', icon: HiOutlineClipboardList },
  { to: '/interview-prep', label: 'Interview Prep', icon: HiOutlineChatAlt2 },
  { to: '/analytics', label: 'Analytics', icon: HiOutlineChartBar },
];

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 bg-white border-r border-gray-200 
        transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:z-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <nav className="flex flex-col gap-1 p-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
