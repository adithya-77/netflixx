import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Plus, ThumbsUp, VolumeX, Volume2, Info, Check } from 'lucide-react';
import { VideoItem } from '../services/youtube';
import { tmdbService } from '../services/tmdb';

interface MovieDetailsPageProps {
  videos: VideoItem[];
  onPlay: (videoId: string) => void;
}

export function MovieDetailsPage({ videos, onPlay }: MovieDetailsPageProps) {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();
  const [movie, setMovie] = useState<VideoItem | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isInList, setIsInList] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    if (videoId) {
      const foundMovie = videos.find(video => video.videoId === videoId);
      setMovie(foundMovie || null);
    }
  }, [videoId, videos]);

  if (!movie) {
    return (
      <div className="min-h-screen bg-[#141414] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-white mb-4">Movie not found</h1>
          <button
            onClick={() => navigate('/')}
            className="bg-white text-black px-6 py-2 rounded hover:bg-white/90 transition-colors font-semibold"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const tmdbData = movie.tmdbData;
  const hasTMDBData = !!tmdbData;

  return (
    <div className="min-h-screen bg-[#141414]">
      {/* Hero Section with Video/Image */}
      <div className="relative h-screen">
        {/* Background Image/Video */}
        <div className="absolute inset-0">
          <img
            src={hasTMDBData && tmdbData.backdrop_path 
              ? tmdbService.getImageUrl(tmdbData.backdrop_path, 'original')
              : movie.thumbnail
            }
            alt={movie.title}
            className="w-full h-full object-cover"
          />
          
          {/* Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#141414] to-transparent" />
        </div>

        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-8 left-8 z-20 bg-black/50 backdrop-blur-sm text-white p-2 rounded-full hover:bg-black/70 transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        {/* Mute Button */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="absolute top-8 right-8 z-20 bg-black/50 backdrop-blur-sm text-white p-2 rounded-full hover:bg-black/70 transition-all border border-white/20"
        >
          {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>

        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 z-10 px-12 pb-32">
          <div className="max-w-2xl">
            {/* Title */}
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-2xl">
              {hasTMDBData ? tmdbData.title : movie.title}
            </h1>

            {/* Metadata */}
            <div className="flex items-center gap-4 mb-6 text-white">
              {hasTMDBData && (
                <>
                  <span className="text-green-400 font-semibold text-lg">
                    {Math.round(tmdbData.vote_average * 10)}% Match
                  </span>
                  <span className="text-lg">
                    {new Date(tmdbData.release_date).getFullYear()}
                  </span>
                  {tmdbData.runtime && (
                    <span className="text-lg">
                      {Math.floor(tmdbData.runtime / 60)}h {tmdbData.runtime % 60}m
                    </span>
                  )}
                  {tmdbData.adult && (
                    <span className="border border-gray-400 px-1 text-sm">18+</span>
                  )}
                </>
              )}
            </div>

            {/* Tagline */}
            {hasTMDBData && tmdbData.tagline && (
              <p className="text-lg text-gray-300 mb-6 italic font-light">
                {tmdbData.tagline}
              </p>
            )}

            {/* Overview */}
            <p className="text-lg text-white mb-8 leading-relaxed line-clamp-3 max-w-xl">
              {hasTMDBData ? tmdbData.overview : movie.description || 'No description available.'}
            </p>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => onPlay(movie.videoId)}
                className="bg-white hover:bg-white/90 text-black px-8 py-3 rounded font-semibold text-lg flex items-center gap-2 transition-all"
              >
                <Play className="w-6 h-6 fill-black" />
                Play
              </button>
              
              <button 
                onClick={() => setIsInList(!isInList)}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all border border-white/40"
                title={isInList ? "Remove from My List" : "Add to My List"}
              >
                {isInList ? <Check className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
              </button>
              
              <button 
                onClick={() => setIsLiked(!isLiked)}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all border border-white/40"
                title="Like"
              >
                <ThumbsUp className={`w-6 h-6 ${isLiked ? 'fill-white' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="relative z-20 bg-[#141414] px-12 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Left Column - Main Info */}
            <div className="lg:col-span-2 space-y-8">
              {/* About Section */}
              <div>
                <h2 className="text-2xl font-semibold text-white mb-4">About</h2>
                <p className="text-gray-300 text-base leading-relaxed">
                  {hasTMDBData ? tmdbData.overview : movie.description || 'No description available.'}
                </p>
              </div>

              {/* Genres */}
              {hasTMDBData && tmdbData.genres && tmdbData.genres.length > 0 && (
                <div>
                  <div className="text-gray-400 text-sm mb-2">
                    <span className="text-white font-semibold">Genres: </span>
                    {tmdbData.genres.map((genre, index) => (
                      <span key={index}>
                        {genre.name}
                        {index < tmdbData.genres.length - 1 && ', '}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Production Info */}
              {hasTMDBData && (
                <div className="space-y-2 text-sm">
                  {tmdbData.production_companies && tmdbData.production_companies.length > 0 && (
                    <div className="text-gray-400">
                      <span className="text-white font-semibold">Production: </span>
                      {tmdbData.production_companies.slice(0, 3).map((company, index) => (
                        <span key={index}>
                          {company.name}
                          {index < Math.min(tmdbData.production_companies.length, 3) - 1 && ', '}
                        </span>
                      ))}
                    </div>
                  )}

                  {tmdbData.production_countries && tmdbData.production_countries.length > 0 && (
                    <div className="text-gray-400">
                      <span className="text-white font-semibold">Country: </span>
                      {tmdbData.production_countries.map((country, index) => (
                        <span key={index}>
                          {country.name}
                          {index < tmdbData.production_countries.length - 1 && ', '}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Divider */}
              <div className="border-t border-gray-800" />

              {/* More Like This Section */}
              <div>
                <h2 className="text-2xl font-semibold text-white mb-6">More Like This</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {videos.slice(0, 6).map((video) => (
                    <div 
                      key={video.videoId}
                      className="bg-[#2f2f2f] rounded overflow-hidden cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => navigate(`/movie/${video.videoId}`)}
                    >
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="w-full aspect-video object-cover"
                      />
                      <div className="p-3">
                        <h3 className="text-white text-sm font-semibold line-clamp-1">{video.title}</h3>
                        <p className="text-gray-400 text-xs mt-1 line-clamp-2">{video.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - Stats & Info */}
            <div className="lg:col-span-1">
              {hasTMDBData && (
                <div className="space-y-6">
                  {/* Rating Card */}
                  <div className="bg-[#2f2f2f] rounded-lg p-6">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-white mb-2">
                        {tmdbData.vote_average.toFixed(1)}
                      </div>
                      <div className="text-yellow-400 text-lg mb-1">★★★★★</div>
                      <div className="text-gray-400 text-sm">
                        {tmdbData.vote_count.toLocaleString()} votes
                      </div>
                    </div>
                  </div>

                  {/* Stats Card */}
                  <div className="bg-[#2f2f2f] rounded-lg p-6 space-y-4">
                    <div>
                      <div className="text-gray-400 text-sm mb-1">Release Date</div>
                      <div className="text-white">
                        {new Date(tmdbData.release_date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                    </div>

                    {tmdbData.runtime && (
                      <div>
                        <div className="text-gray-400 text-sm mb-1">Runtime</div>
                        <div className="text-white">
                          {Math.floor(tmdbData.runtime / 60)}h {tmdbData.runtime % 60}m
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="text-gray-400 text-sm mb-1">Status</div>
                      <div className="text-white">{tmdbData.status}</div>
                    </div>

                    {tmdbData.budget > 0 && (
                      <div>
                        <div className="text-gray-400 text-sm mb-1">Budget</div>
                        <div className="text-white">${(tmdbData.budget / 1000000).toFixed(0)}M</div>
                      </div>
                    )}

                    {tmdbData.revenue > 0 && (
                      <div>
                        <div className="text-gray-400 text-sm mb-1">Box Office</div>
                        <div className="text-white">${(tmdbData.revenue / 1000000).toFixed(0)}M</div>
                      </div>
                    )}

                    <div>
                      <div className="text-gray-400 text-sm mb-1">Popularity</div>
                      <div className="text-white">{tmdbData.popularity.toFixed(0)}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}