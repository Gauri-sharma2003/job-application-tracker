import { useAuth } from '../../context/AuthContext';
import { HiMenu, HiOutlineLogout } from 'react-icons/hi';
import NotificationDropdown from './NotificationDropdown';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-white border-b border-gray-200">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-gray-500 hover:text-gray-700 lg:hidden rounded-lg hover:bg-gray-100"
        >
          <HiMenu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-primary-600 tracking-tight">
          JobTrackr
        </h1>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <NotificationDropdown />

        <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
          <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-sm font-semibold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span className="hidden sm:block text-sm font-medium text-gray-700">
            {user?.name}
          </span>
          <button
            onClick={logout}
            className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100 transition-colors"
            title="Logout"
          >
            <HiOutlineLogout className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
