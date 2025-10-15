import { Youtube, LogOut, Search, Menu } from 'lucide-react';

interface HeaderProps {
  isSignedIn: boolean;
  userName?: string;
  onSignOut: () => void;
  onSearchChange?: (query: string) => void;
  onMenuToggle?: () => void;
}

export function Header({ isSignedIn, userName, onSignOut, onSearchChange, onMenuToggle }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 bg-gradient-to-b from-black/95 to-transparent backdrop-blur-sm">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Hamburger menu removed - now handled by NavigationSidebar */}
        </div>

        {isSignedIn && (
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search videos..."
                className="bg-gray-800 bg-opacity-80 text-white pl-10 pr-4 py-2 rounded-full focus:outline-none focus:ring-2 focus:ring-red-600 w-64"
                onChange={(e) => onSearchChange?.(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-white text-sm hidden sm:block">{userName}</span>
              <button
                onClick={onSignOut}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
