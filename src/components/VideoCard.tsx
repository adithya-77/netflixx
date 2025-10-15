import { Play, Star, Info } from 'lucide-react';
import { VideoItem } from '../services/youtube';
import { tmdbService } from '../services/tmdb';

interface VideoCardProps {
  video: VideoItem;
  onClick: () => void;
  onDetailsClick?: () => void;
}

export function VideoCard({ video, onClick, onDetailsClick }: VideoCardProps) {
  const tmdbData = video.tmdbData;
  const hasTMDBData = !!tmdbData;
  return (
    <div
      className="group relative cursor-pointer transition-all duration-300 hover:scale-105 hover:z-10 w-full max-w-full"
      onClick={onClick}
    >
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-800 shadow-lg group-hover:shadow-2xl transition-all duration-300">
        <img
          src={hasTMDBData && tmdbData.poster_path 
            ? tmdbService.getImageUrl(tmdbData.poster_path, 'w342')
            : video.thumbnail
          }
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* TMDB Rating */}
        {hasTMDBData && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black bg-opacity-80 text-white text-xs px-2 py-1 rounded">
            <Star className="w-3 h-3 text-yellow-400 fill-current" />
            <span>{tmdbData.vote_average.toFixed(1)}</span>
          </div>
        )}
        

        {/* Info button */}
        {onDetailsClick && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDetailsClick();
            }}
            className="absolute top-2 right-2 w-8 h-8 bg-black bg-opacity-80 hover:bg-opacity-100 rounded-full flex items-center justify-center text-white transition-all duration-200 opacity-0 group-hover:opacity-100"
            aria-label="View details"
          >
            <Info size={16} />
          </button>
        )}

        {/* Duration badge */}
        <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-2 py-1 rounded">
          {hasTMDBData && tmdbData.runtime 
            ? `${Math.floor(tmdbData.runtime / 60)}h ${tmdbData.runtime % 60}m`
            : 'Video'
          }
        </div>
      </div>
      
      {/* Video info */}
      <div className="mt-3 space-y-1">
        <h3 className="text-white font-medium text-sm leading-tight line-clamp-2 transition-colors duration-200">
          {hasTMDBData ? tmdbData.title : video.title}
        </h3>
        
        {/* TMDB Info */}
        {hasTMDBData && (
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>{new Date(tmdbData.release_date).getFullYear()}</span>
            {tmdbData.genres && tmdbData.genres.length > 0 && (
              <>
                <span>•</span>
                <span>{tmdbData.genres[0].name}</span>
              </>
            )}
          </div>
        )}
        
        <p className="text-gray-400 text-xs">
          {new Date(video.publishedAt).toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}

