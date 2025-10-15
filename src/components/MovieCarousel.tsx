import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Play, Info, Volume2, VolumeX } from 'lucide-react';
import { VideoItem } from '../services/youtube';
import { tmdbService } from '../services/tmdb';

interface MovieCarouselProps {
  movies: VideoItem[];
  onMovieClick: (videoId: string) => void;
}

export function MovieCarousel({ movies, onMovieClick }: MovieCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isAutoPlaying || movies.length <= 1 || isHovered) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % movies.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, movies.length, isHovered]);

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? movies.length - 1 : prevIndex - 1
    );
  };

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % movies.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  if (movies.length === 0) return null;

  const currentMovie = movies[currentIndex];

  return (
    <div 
      className="relative w-full h-[56.25vw] max-h-[720px] min-h-[450px] overflow-hidden bg-black max-w-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background Images with proper scaling */}
      {movies.map((movie, index) => (
        <div
          key={movie.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentIndex ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div 
            className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${
                movie.tmdbData?.backdrop_path 
                  ? tmdbService.getBackdropUrl(movie.tmdbData.backdrop_path, 'w1280')
                  : movie.thumbnail
              })`
            }}
          >
            {/* Gradient overlays for better text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          </div>
        </div>
      ))}

      {/* Content Container */}
      <div className="relative z-10 h-full flex flex-col justify-center px-8 md:px-12 lg:px-16">
        <div className="max-w-2xl space-y-4 md:space-y-5">
          {/* Netflix-style badge */}
          <div className="flex items-center gap-3">
            <div className="bg-red-600 px-2 py-0.5 rounded">
              <span className="text-white font-bold text-xs tracking-wider">NEW</span>
            </div>
            <span className="text-gray-300 text-sm font-semibold tracking-wide">
              FEATURED
            </span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black text-white leading-none tracking-tight drop-shadow-2xl">
            {currentMovie.tmdbData?.title || currentMovie.title}
          </h1>

          {/* Metadata */}
          <div className="flex items-center gap-4 text-sm md:text-base flex-wrap">
            {currentMovie.tmdbData?.vote_average && (
              <span className="text-green-400 font-bold text-lg">
                {Math.round(currentMovie.tmdbData.vote_average * 10)}% Match
              </span>
            )}
            {currentMovie.tmdbData?.release_date && (
              <span className="text-white font-medium">
                {new Date(currentMovie.tmdbData.release_date).getFullYear()}
              </span>
            )}
            {currentMovie.tmdbData?.genres && currentMovie.tmdbData.genres.length > 0 && (
              <span className="text-gray-300">
                {currentMovie.tmdbData.genres.slice(0, 3).map(g => g.name).join(' • ')}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-white text-base md:text-lg lg:text-xl leading-relaxed drop-shadow-lg max-w-xl line-clamp-3 font-light">
            {currentMovie.tmdbData?.overview || currentMovie.description || 'Watch this amazing content on your personal streaming platform.'}
          </p>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => onMovieClick(currentMovie.videoId)}
              className="flex items-center gap-3 px-8 py-3 md:py-4 bg-white hover:bg-gray-200 text-black rounded font-bold text-base md:text-lg transition-all duration-200 hover:scale-105 shadow-xl"
            >
              <Play size={24} className="fill-black" />
              Play
            </button>
            
            <button className="flex items-center gap-3 px-6 py-3 md:py-4 bg-gray-500/70 hover:bg-gray-500/50 text-white rounded font-semibold text-base md:text-lg transition-all duration-200 hover:scale-105 backdrop-blur-sm">
              <Info size={24} />
              More Info
            </button>

            {/* Mute Button */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="ml-auto w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-full border-2 border-gray-400 hover:border-white bg-black/30 hover:bg-black/50 backdrop-blur-sm transition-all duration-200"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX size={24} className="text-white" /> : <Volume2 size={24} className="text-white" />}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Right Navigation Controls */}
      {movies.length > 1 && (
        <div className="absolute bottom-8 right-8 z-20 flex items-center gap-2">
          {/* Navigation Buttons */}
          <button
            onClick={goToPrevious}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-black/60 hover:bg-black/80 border border-white/30 hover:border-white/60 text-white transition-all duration-200 hover:scale-110 backdrop-blur-sm"
            aria-label="Previous movie"
          >
            <ChevronLeft size={20} strokeWidth={3} />
          </button>
          
          <button
            onClick={goToNext}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-black/60 hover:bg-black/80 border border-white/30 hover:border-white/60 text-white transition-all duration-200 hover:scale-110 backdrop-blur-sm"
            aria-label="Next movie"
          >
            <ChevronRight size={20} strokeWidth={3} />
          </button>

          {/* Slide Indicators */}
          <div className="flex items-center gap-1 ml-2">
            {movies.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`transition-all duration-300 ${
                  index === currentIndex
                    ? 'w-8 h-1 bg-white'
                    : 'w-2 h-1 bg-white/40 hover:bg-white/60'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      )}


    </div>
  );
}