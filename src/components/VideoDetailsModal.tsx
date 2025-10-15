import { X, Star, Calendar, Clock, Users, Play, ArrowLeft } from 'lucide-react';
import { VideoItem } from '../services/youtube';
import { tmdbService } from '../services/tmdb';

interface VideoDetailsModalProps {
  video: VideoItem;
  onClose: () => void;
  onPlay: (videoId: string) => void;
}

export function VideoDetailsModal({ video, onClose, onPlay }: VideoDetailsModalProps) {
  const tmdbData = video.tmdbData;
  const hasTMDBData = !!tmdbData;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center p-4">
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto bg-gray-900 rounded-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full flex items-center justify-center text-white transition-colors"
          aria-label="Close modal"
        >
          <X size={24} />
        </button>

        {/* Hero Section */}
        <div className="relative h-96 md:h-[500px] overflow-hidden rounded-t-2xl">
          {hasTMDBData && tmdbData.backdrop_path ? (
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: `url(${tmdbService.getBackdropUrl(tmdbData.backdrop_path, 'original')})`
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
            </div>
          ) : (
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: `url(${video.thumbnail})`
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
            </div>
          )}

          {/* Content Overlay */}
          <div className="relative z-10 h-full flex items-end p-8">
            <div className="max-w-4xl">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">
                {hasTMDBData ? tmdbData.title : video.title}
              </h1>
              
              {hasTMDBData && tmdbData.tagline && (
                <p className="text-xl text-gray-300 mb-6 italic">
                  "{tmdbData.tagline}"
                </p>
              )}

              {/* Movie Info */}
              <div className="flex flex-wrap items-center gap-6 mb-6">
                {hasTMDBData && (
                  <>
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-yellow-400 fill-current" />
                      <span className="text-white font-semibold">
                        {tmdbData.vote_average.toFixed(1)}
                      </span>
                      <span className="text-gray-400 text-sm">
                        ({tmdbData.vote_count.toLocaleString()} votes)
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <span className="text-white">
                        {new Date(tmdbData.release_date).getFullYear()}
                      </span>
                    </div>

                    {tmdbData.runtime && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-gray-400" />
                        <span className="text-white">
                          {Math.floor(tmdbData.runtime / 60)}h {tmdbData.runtime % 60}m
                        </span>
                      </div>
                    )}

                    {tmdbData.genres && tmdbData.genres.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400">Genres:</span>
                        <div className="flex gap-2">
                          {tmdbData.genres.slice(0, 3).map((genre) => (
                            <span
                              key={genre.id}
                              className="px-3 py-1 bg-red-600 text-white text-sm rounded-full"
                            >
                              {genre.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-4">
                <button
                  onClick={() => onPlay(video.videoId)}
                  className="flex items-center gap-3 px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-semibold text-lg"
                >
                  <Play size={20} className="fill-white" />
                  Play Now
                </button>
                
                <button
                  onClick={onClose}
                  className="flex items-center gap-3 px-8 py-4 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors font-semibold text-lg"
                >
                  <ArrowLeft size={20} />
                  Back to List
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Plot/Overview */}
              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Overview</h2>
                <p className="text-gray-300 leading-relaxed text-lg">
                  {hasTMDBData && tmdbData.overview 
                    ? tmdbData.overview 
                    : video.description || 'No description available.'}
                </p>
              </div>

              {/* Cast */}
              {hasTMDBData && tmdbData.credits?.cast && tmdbData.credits.cast.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-4">Cast</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {tmdbData.credits.cast.slice(0, 8).map((actor) => (
                      <div key={actor.id} className="text-center">
                        <div className="w-20 h-20 mx-auto mb-3 rounded-full overflow-hidden bg-gray-700">
                          {actor.profile_path ? (
                            <img
                              src={tmdbService.getImageUrl(actor.profile_path, 'w185')}
                              alt={actor.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Users className="w-8 h-8 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <h3 className="text-white font-medium text-sm">{actor.name}</h3>
                        <p className="text-gray-400 text-xs">{actor.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Additional Images */}
              {hasTMDBData && tmdbData.images?.backdrops && tmdbData.images.backdrops.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-4">Images</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {tmdbData.images.backdrops.slice(0, 6).map((image, index) => (
                      <div key={index} className="aspect-video rounded-lg overflow-hidden">
                        <img
                          src={tmdbService.getBackdropUrl(image.file_path, 'w780')}
                          alt={`Backdrop ${index + 1}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Poster */}
              <div className="text-center">
                {hasTMDBData && tmdbData.poster_path ? (
                  <img
                    src={tmdbService.getImageUrl(tmdbData.poster_path, 'w500')}
                    alt={tmdbData.title}
                    className="w-full max-w-xs mx-auto rounded-lg shadow-2xl aspect-[2/3] object-cover"
                  />
                ) : (
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full max-w-xs mx-auto rounded-lg shadow-2xl aspect-[2/3] object-cover"
                  />
                )}
              </div>

              {/* Movie Details */}
              {hasTMDBData && (
                <div className="bg-gray-800 rounded-lg p-6">
                  <h3 className="text-lg font-bold text-white mb-4">Movie Details</h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-gray-400">Status:</span>
                      <span className="text-white ml-2">{tmdbData.status}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Original Language:</span>
                      <span className="text-white ml-2 uppercase">{tmdbData.original_language}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Popularity:</span>
                      <span className="text-white ml-2">{tmdbData.popularity.toFixed(0)}</span>
                    </div>
                    {tmdbData.original_title !== tmdbData.title && (
                      <div>
                        <span className="text-gray-400">Original Title:</span>
                        <span className="text-white ml-2">{tmdbData.original_title}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* YouTube Video Info */}
              <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-bold text-white mb-4">Video Info</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-gray-400">Published:</span>
                    <span className="text-white ml-2">
                      {new Date(video.publishedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Source:</span>
                    <span className="text-white ml-2">YouTube</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
