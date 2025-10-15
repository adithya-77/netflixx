import React from 'react';
import { ListMusic } from 'lucide-react';

interface Playlist {
  id: string;
  title: string;
  videos: any[];
}

interface NavigationSidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
  playlists?: Playlist[];
  selectedPlaylists?: Set<string>;
  onPlaylistSelect?: (playlistId: string) => void;
}

export function NavigationSidebar({ 
  isCollapsed = false, 
  onToggle, 
  playlists = [],
  selectedPlaylists = new Set(),
  onPlaylistSelect
}: NavigationSidebarProps) {
  const [isHovered, setIsHovered] = React.useState(false);
  const effectiveCollapsed = isCollapsed && !isHovered;

  return (
    <div 
      className={`fixed left-0 top-0 h-full bg-black/40 backdrop-blur-md border-r border-white/10 z-50 transition-all duration-300 ease-in-out overflow-hidden group ${
        effectiveCollapsed ? 'w-16' : 'w-64'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header Section */}
      <div className="flex items-center h-20 border-b border-white/10 px-4">
        {effectiveCollapsed ? (
          <div className="w-full flex items-center justify-center">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <ListMusic className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-xl ml-3 opacity-0 transition-opacity duration-200 absolute left-16 whitespace-nowrap pointer-events-none">My Playlists</span>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <ListMusic className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-xl">My Playlists</span>
          </div>
        )}
      </div>

      {/* Playlists */}
      <nav className="flex flex-col p-4 space-y-2 h-[calc(100vh-160px)] overflow-y-auto overflow-x-hidden scrollbar-hide">
        {playlists.length === 0 ? (
          <div className="text-center py-8">
            <ListMusic size={32} className="text-gray-600 mx-auto mb-3" />
            <p className={`text-gray-400 text-sm transition-all duration-200 ${
              effectiveCollapsed ? 'opacity-0' : 'opacity-100'
            }`}>
              No playlists found
            </p>
          </div>
        ) : (
          playlists.map((playlist) => {
            const isSelected = selectedPlaylists.has(playlist.id);
            
            return (
              <button
                key={playlist.id}
                onClick={() => onPlaylistSelect?.(playlist.id)}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-200 relative w-full min-w-0 ${
                  isSelected 
                    ? 'bg-gradient-to-r from-red-600/20 to-red-500/20 border border-red-500/30 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {/* Active indicator */}
                {isSelected && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-red-500 to-red-600 rounded-r-full" />
                )}
                
                {/* Playlist Icon */}
                <div className={`flex-shrink-0 transition-transform duration-200 ${
                  isSelected ? 'scale-110' : 'hover:scale-105'
                }`}>
                  <ListMusic className={`w-6 h-6 ${isSelected ? 'text-red-400' : ''}`} />
                </div>
                
                {/* Label */}
                <span className={`font-medium transition-all duration-200 text-left truncate flex-1 min-w-0 ${
                  isSelected ? 'text-white' : 'hover:text-white'
                } ${effectiveCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                  {playlist.title}
                </span>
              </button>
            );
          })
        )}
      </nav>

      {/* Collapse Toggle */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
        <button
          onClick={onToggle}
          className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-full flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <div className={`w-4 h-4 transition-transform duration-200 ${isCollapsed ? 'rotate-180' : ''}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </div>
        </button>
      </div>
    </div>
  );
}