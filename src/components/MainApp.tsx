import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useSearchParams } from 'react-router-dom';
import { youtubeService, loadYouTubeIframeAPI, Playlist, VideoItem } from '../services/youtube';
import { Header } from './Header';
import { SignInScreen } from './SignInScreen';
import { Sidebar } from './Sidebar';
import { NavigationSidebar } from './NavigationSidebar';
import { MovieCarousel } from './MovieCarousel';
import { VideoPlayer } from './VideoPlayer';
import { VideoDetailsModal } from './VideoDetailsModal';
import { CategorySection } from './CategorySection';
import { MovieDetailsPage } from './MovieDetailsPage';
import { Loader2 } from 'lucide-react';
import { useTVNavigation } from '../hooks/useTVNavigation';

function MainContent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isSignedIn, setIsSignedIn] = useState(false);
  const tvNavigationRef = useTVNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNavSidebarCollapsed, setIsNavSidebarCollapsed] = useState(false);
  const [selectedPlaylists, setSelectedPlaylists] = useState<Set<string>>(new Set());
  const [selectedVideoForDetails, setSelectedVideoForDetails] = useState<VideoItem | null>(null);

  useEffect(() => {
    const init = async () => {
      console.log('Starting initialization...');
      setIsInitializing(false);

      try {
        await youtubeService.initialize();
        console.log('YouTube service initialized');

        await loadYouTubeIframeAPI();
        console.log('YouTube IFrame API loaded');

        const isUserSignedIn = youtubeService.isSignedIn();
        console.log('User signed in:', isUserSignedIn);
        setIsSignedIn(isUserSignedIn);

        if (isUserSignedIn) {
          const user = youtubeService.getCurrentUser();
          const profile = user.getBasicProfile();
          setUserName(profile.getName());
          await loadPlaylists();
        }

        youtubeService.onAuthChange((signedIn) => {
          console.log('Auth state changed:', signedIn);
          setIsSignedIn(signedIn);
          if (signedIn) {
            const user = youtubeService.getCurrentUser();
            const profile = user.getBasicProfile();
            setUserName(profile.getName());
            loadPlaylists();
          } else {
            setUserName('');
            setPlaylists([]);
          }
        });

      } catch (error) {
        console.error('Initialization error:', error);
        setIsInitializing(false);
      }
    };

    init();
  }, []);

  const loadPlaylists = async () => {
    setIsLoading(true);
    try {
      const userPlaylists = await youtubeService.fetchMyPlaylists();

      const playlistsWithVideos = await Promise.all(
        userPlaylists.map(async (playlist) => {
          const videos = await youtubeService.fetchPlaylistVideos(playlist.id);
          return {
            id: playlist.id,
            title: playlist.title,
            videos
          };
        })
      );

      setPlaylists(playlistsWithVideos.filter(p => p.videos.length > 0));
    } catch (error) {
      console.error('Error loading playlists:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async () => {
    try {
      setIsLoading(true);
      await youtubeService.signIn();
    } catch (error) {
      console.error('Sign in error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await youtubeService.signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };


  const handleClosePlayer = () => {
    setSelectedVideoId(null);
  };

  const handlePlayVideo = (videoId: string) => {
    // Close any existing video player first
    setSelectedVideoId(null);
    // Then open the new one after a short delay
    setTimeout(() => {
      setSelectedVideoId(videoId);
    }, 50);
  };

  const handleVideoDetails = (video: VideoItem) => {
    setSelectedVideoForDetails(video);
  };

  const handleCloseDetails = () => {
    setSelectedVideoForDetails(null);
  };

  const handlePlaylistSelect = (playlistId: string) => {
    setSelectedPlaylists(prev => {
      const newSet = new Set(prev);
      if (newSet.has(playlistId)) {
        newSet.delete(playlistId);
      } else {
        newSet.add(playlistId);
      }
      return newSet;
    });
  };

  // Filter playlists based on selection or default to movie playlists
  const targetPlaylistNames = ['movies t', 'movies t1', 'temp', 'imdb 7'];
  
  const filteredPlaylists = playlists
    .filter(playlist => {
      // If no playlists are selected, use default movie playlists
      if (selectedPlaylists.size === 0) {
        return targetPlaylistNames.some(targetName => 
          playlist.title.toLowerCase().includes(targetName.toLowerCase())
        );
      }
      // Otherwise, use selected playlists
      return selectedPlaylists.has(playlist.id);
    })
    .map(playlist => ({
      ...playlist,
      videos: playlist.videos.filter(video =>
        video.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }))
    .filter(playlist => playlist.videos.length > 0);

  // Flatten all videos from filtered playlists and sort by date (latest first)
  const allFilteredVideos = filteredPlaylists
    .flatMap(playlist => 
      playlist.videos.map(video => ({
        ...video,
        playlistTitle: playlist.title
      }))
    )
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  // Get latest 4 movies for carousel
  const latestMovies = allFilteredVideos.slice(0, 4);
  

  const handleMovieClick = (videoId: string) => {
    navigate(`/movie/${videoId}`);
  };

  // Handle auto-play from URL parameter
  useEffect(() => {
    const playVideoId = searchParams.get('play');
    if (playVideoId && !selectedVideoId) {
      setSelectedVideoId(playVideoId);
      // Clean up the URL after a short delay to prevent multiple triggers
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 100);
    }
  }, [searchParams, selectedVideoId, navigate]);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-red-600 animate-spin" />
      </div>
    );
  }

  if (!isSignedIn) {
    return <SignInScreen onSignIn={handleSignIn} />;
  }

  return (
    <div ref={tvNavigationRef} className="min-h-screen bg-black group overflow-x-hidden">
      <Header
        isSignedIn={isSignedIn}
        userName={userName}
        onSignOut={handleSignOut}
        onSearchChange={setSearchQuery}
        onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="flex">
        {/* Sidebar */}
        <Sidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)}
          playlists={playlists}
          selectedPlaylists={selectedPlaylists}
          onPlaylistSelect={handlePlaylistSelect}
        />

        {/* Navigation Sidebar */}
        <NavigationSidebar
          isCollapsed={isNavSidebarCollapsed}
          onToggle={() => setIsNavSidebarCollapsed(!isNavSidebarCollapsed)}
          playlists={playlists}
          selectedPlaylists={selectedPlaylists}
          onPlaylistSelect={handlePlaylistSelect}
        />

        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 overflow-x-hidden ${
          isNavSidebarCollapsed ? 'ml-16' : 'ml-64'
        }`}>
          <div className="p-8">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-red-600 animate-spin mr-3" />
                <span className="text-white">Loading movies...</span>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Hero Carousel - Show when there are movies */}
                {latestMovies.length > 0 && (
                  <div className="mb-12">
                    <div className="mb-6">
                      <h2 className="text-3xl font-bold text-white mb-2">Featured Movies</h2>
                      <div className="w-16 h-1 bg-gradient-to-r from-red-600 to-red-500 rounded-full"></div>
                    </div>
                    <MovieCarousel 
                      movies={latestMovies} 
                      onMovieClick={handleMovieClick} 
                    />
                  </div>
                )}

                {/* Content Rows */}
                <div className="space-y-8">
                  {/* Latest Movies Row */}
                  <CategorySection
                    title="Latest Movies"
                    videos={allFilteredVideos.slice(0, 20)}
                    onVideoClick={handleMovieClick}
                    onVideoDetails={handleVideoDetails}
                  />

                  {/* Comedy Movies */}
                  {(() => {
                    const comedyVideos = allFilteredVideos.filter(video => 
                      video.title.toLowerCase().includes('comedy') ||
                      video.title.toLowerCase().includes('funny') ||
                      video.title.toLowerCase().includes('laugh') ||
                      (video.tmdbData?.genres?.some(genre => 
                        genre.name.toLowerCase().includes('comedy')
                      ))
                    );
                    return comedyVideos.length > 0 ? (
                      <CategorySection
                        title="Comedy Carnival"
                        videos={comedyVideos.slice(0, 20)}
                        onVideoClick={handleMovieClick}
                        onVideoDetails={handleVideoDetails}
                      />
                    ) : null;
                  })()}

                  {/* Action Movies */}
                  {(() => {
                    const actionVideos = allFilteredVideos.filter(video => 
                      video.title.toLowerCase().includes('action') ||
                      video.title.toLowerCase().includes('fight') ||
                      video.title.toLowerCase().includes('adventure') ||
                      (video.tmdbData?.genres?.some(genre => 
                        genre.name.toLowerCase().includes('action')
                      ))
                    );
                    return actionVideos.length > 0 ? (
                      <CategorySection
                        title="Action Packed"
                        videos={actionVideos.slice(0, 20)}
                        onVideoClick={handleMovieClick}
                        onVideoDetails={handleVideoDetails}
                      />
                    ) : null;
                  })()}

                  {/* Drama Movies */}
                  {(() => {
                    const dramaVideos = allFilteredVideos.filter(video => 
                      video.title.toLowerCase().includes('drama') ||
                      video.title.toLowerCase().includes('emotional') ||
                      video.title.toLowerCase().includes('story') ||
                      (video.tmdbData?.genres?.some(genre => 
                        genre.name.toLowerCase().includes('drama')
                      ))
                    );
                    return dramaVideos.length > 0 ? (
                      <CategorySection
                        title="Drama Collection"
                        videos={dramaVideos.slice(0, 20)}
                        onVideoClick={handleMovieClick}
                        onVideoDetails={handleVideoDetails}
                      />
                    ) : null;
                  })()}

                  {/* Horror Movies */}
                  {(() => {
                    const horrorVideos = allFilteredVideos.filter(video => 
                      video.title.toLowerCase().includes('horror') ||
                      video.title.toLowerCase().includes('scary') ||
                      video.title.toLowerCase().includes('fright') ||
                      (video.tmdbData?.genres?.some(genre => 
                        genre.name.toLowerCase().includes('horror') ||
                        genre.name.toLowerCase().includes('thriller')
                      ))
                    );
                    return horrorVideos.length > 0 ? (
                      <CategorySection
                        title="Horror Night"
                        videos={horrorVideos.slice(0, 20)}
                        onVideoClick={handleMovieClick}
                        onVideoDetails={handleVideoDetails}
                      />
                    ) : null;
                  })()}

                  {/* All Movies Row */}
                  <CategorySection
                    title={selectedPlaylists.size === 0 ? 'All Movies' : 'Selected Playlists'}
                    videos={allFilteredVideos}
                    onVideoClick={handleMovieClick}
                    onVideoDetails={handleVideoDetails}
                  />
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {selectedVideoId && (
        <VideoPlayer videoId={selectedVideoId} onClose={handleClosePlayer} />
      )}

      {selectedVideoForDetails && (
        <VideoDetailsModal
          video={selectedVideoForDetails}
          onClose={handleCloseDetails}
          onPlay={handlePlayVideo}
        />
      )}
    </div>
  );
}

function MovieDetailsRoute() {
  const navigate = useNavigate();
  
  // We need to get the videos data here - for now we'll use a simple approach
  // In a real app, you might want to use context or state management
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load videos data - you might want to move this to a context provider
    const loadVideos = async () => {
      try {
        setIsLoading(true);
        await youtubeService.initialize();
        const userPlaylists = await youtubeService.fetchMyPlaylists();
        
        // Load ALL playlists with videos, not just target ones
        // This ensures we have access to any video that might be clicked
        const playlistsWithVideos = await Promise.all(
          userPlaylists.map(async (playlist) => {
            const videos = await youtubeService.fetchPlaylistVideos(playlist.id);
            return {
              id: playlist.id,
              title: playlist.title,
              videos
            };
          })
        );

        const allVideos = playlistsWithVideos
          .flatMap(playlist => playlist.videos)
          .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

        setVideos(allVideos);
      } catch (error) {
        console.error('Error loading videos for details page:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadVideos();
  }, []);

  const handlePlay = (videoId: string) => {
    // Navigate back to home with video ID in URL to trigger video player
    navigate(`/?play=${videoId}`, { replace: true });
  };

  // Show loading state while videos are being fetched
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-red-600 animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading movie details...</p>
        </div>
      </div>
    );
  }

  return (
    <MovieDetailsPage videos={videos} onPlay={handlePlay} />
  );
}

export function MainApp() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainContent />} />
        <Route path="/movie/:videoId" element={<MovieDetailsRoute />} />
      </Routes>
    </Router>
  );
}