import { X, Play } from 'lucide-react';
import { Playlist } from '../services/youtube';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  playlists: Playlist[];
  selectedPlaylists: Set<string>;
  onPlaylistSelect: (playlistId: string) => void;
}

export function Sidebar({ isOpen, onClose, playlists, selectedPlaylists, onPlaylistSelect }: SidebarProps) {
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-gray-900 border-r border-gray-800 z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-xl font-bold text-white">Playlists</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
            aria-label="Close sidebar"
          >
            <X size={20} className="text-white" />
          </button>
        </div>

        <div className="p-4 space-y-3 max-h-[calc(100vh-80px)] overflow-y-auto">
          {playlists.length === 0 ? (
            <div className="text-center py-8">
              <Play size={48} className="text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No playlists found</p>
            </div>
          ) : (
            playlists.map((playlist) => (
              <div
                key={playlist.id}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                  selectedPlaylists.has(playlist.id)
                    ? 'border-red-500 bg-red-500/10'
                    : 'border-gray-700 bg-gray-800/50 hover:border-gray-600 hover:bg-gray-800'
                }`}
                onClick={() => onPlaylistSelect(playlist.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    {playlist.videos.length > 0 ? (
                      <img
                        src={playlist.videos[0].thumbnail}
                        alt={playlist.title}
                        className="w-12 h-8 rounded object-cover"
                      />
                    ) : (
                      <div className="w-12 h-8 bg-gray-700 rounded flex items-center justify-center">
                        <Play size={16} className="text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium text-sm leading-tight line-clamp-2 mb-1">
                      {playlist.title}
                    </h3>
                    <p className="text-gray-400 text-xs">
                      {playlist.videos.length} video{playlist.videos.length !== 1 ? 's' : ''}
                    </p>
                  </div>

                  {selectedPlaylists.has(playlist.id) && (
                    <div className="flex-shrink-0">
                      <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800 bg-gray-900">
          <p className="text-gray-400 text-xs text-center">
            Select playlists to view their content
          </p>
        </div>
      </div>
    </>
  );
}
