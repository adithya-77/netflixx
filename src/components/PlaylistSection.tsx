import { VideoItem } from '../services/youtube';
import { VideoCard } from './VideoCard';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface PlaylistSectionProps {
  playlistId: string;
  title: string;
  videos: VideoItem[];
  isExpanded: boolean;
  onToggle: (playlistId: string) => void;
  onVideoClick: (videoId: string) => void;
}

export function PlaylistSection({ playlistId, title, videos, isExpanded, onToggle, onVideoClick }: PlaylistSectionProps) {
  if (videos.length === 0) return null;

  return (
    <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800/50 hover:border-gray-700/50 transition-all duration-300">
      {/* Playlist Header - Always Clickable */}
      <div 
        className="flex items-center justify-between cursor-pointer group"
        onClick={() => onToggle(playlistId)}
      >
        <div className="flex-1">
          <div className="flex items-center gap-4 mb-3">
            <h2 className="text-2xl font-bold text-white group-hover:text-red-400 transition-colors duration-200">
              {title}
            </h2>
            <div className="w-12 h-1 bg-gradient-to-r from-red-600 to-red-500 rounded-full"></div>
          </div>
          <p className="text-gray-400 text-sm">
            {videos.length} video{videos.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        <div className="ml-4 p-2 rounded-full bg-gray-800 group-hover:bg-gray-700 transition-colors duration-200">
          {isExpanded ? (
            <ChevronDown size={24} className="text-white" />
          ) : (
            <ChevronRight size={24} className="text-white" />
          )}
        </div>
      </div>

      {/* Videos Grid - Only Show When Expanded */}
      {isExpanded && (
        <div className="mt-8 pt-6 border-t border-gray-800/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
            {videos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                onClick={() => onVideoClick(video.videoId)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
