const TMDB_API_KEY = "68872c817530adf9fd665f33874e926e";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  original_title: string;
  popularity: number;
  video: boolean;
}

export interface TMDBCast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface TMDBMovieDetails extends TMDBMovie {
  genres: Array<{ id: number; name: string }>;
  runtime: number;
  status: string;
  tagline: string;
  credits: {
    cast: TMDBCast[];
    crew: Array<{
      id: number;
      name: string;
      job: string;
      department: string;
    }>;
  };
  images: {
    backdrops: Array<{
      file_path: string;
      width: number;
      height: number;
    }>;
    posters: Array<{
      file_path: string;
      width: number;
      height: number;
    }>;
  };
}

export interface TMDBSearchResult {
  page: number;
  results: TMDBMovie[];
  total_pages: number;
  total_results: number;
}

class TMDBService {
  private async makeRequest<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.append('api_key', TMDB_API_KEY);
    
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });

    try {
      console.log('🌐 TMDB Debug: Fetching:', url.toString());
      const response = await fetch(url.toString());
      console.log('🌐 TMDB Debug: Response status:', response.status, response.statusText);
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('TMDB API request failed:', error);
      throw error;
    }
  }

  async searchMovie(query: string, year?: number): Promise<TMDBMovie[]> {
    try {
      const params: Record<string, string> = {
        query: query,
        include_adult: 'false',
        language: 'en-US'
      };
      
      if (year) {
        params.year = year.toString();
      }

      const result = await this.makeRequest<TMDBSearchResult>('/search/movie', params);
      return result.results.slice(0, 5); // Return top 5 matches
    } catch (error) {
      console.error('Error searching TMDB:', error);
      return [];
    }
  }

  async getMovieDetails(movieId: number): Promise<TMDBMovieDetails | null> {
    try {
      const details = await this.makeRequest<TMDBMovieDetails>(`/movie/${movieId}`, {
        append_to_response: 'credits,images',
        language: 'en-US'
      });
      return details;
    } catch (error) {
      console.error('Error fetching movie details:', error);
      return null;
    }
  }

  async findBestMatchForVideo(videoTitle: string, videoDescription?: string): Promise<TMDBMovieDetails | null> {
    try {
      // Clean the title for better matching
      const cleanTitle = this.cleanTitleForSearch(videoTitle);
      
      // Try exact match first
      let results = await this.searchMovie(cleanTitle);
      
      if (results.length === 0) {
        // Try without common words
        const simplifiedTitle = this.simplifyTitle(cleanTitle);
        results = await this.searchMovie(simplifiedTitle);
      }

      if (results.length === 0) {
        // Try with description keywords if available
        if (videoDescription) {
          const keywords = this.extractKeywordsFromDescription(videoDescription);
          for (const keyword of keywords) {
            results = await this.searchMovie(keyword);
            if (results.length > 0) break;
          }
        }
      }

      if (results.length === 0) {
        return null;
      }

      // Get detailed information for the best match
      const bestMatch = results[0];
      return await this.getMovieDetails(bestMatch.id);
    } catch (error) {
      console.error('Error finding TMDB match:', error);
      return null;
    }
  }

  private cleanTitleForSearch(title: string): string {
    return title
      .replace(/[^\w\s]/g, '') // Remove special characters
      .replace(/\s+/g, ' ') // Normalize spaces
      .trim();
  }

  private simplifyTitle(title: string): string {
    // Remove common words that might interfere with search
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    return title
      .split(' ')
      .filter(word => !commonWords.includes(word.toLowerCase()))
      .join(' ');
  }

  private extractKeywordsFromDescription(description: string): string[] {
    // Extract potential movie titles or keywords from description
    const words = description
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3)
      .slice(0, 5); // Take first 5 meaningful words
    
    return words;
  }

  getImageUrl(path: string, size: 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w500'): string {
    return `https://image.tmdb.org/t/p/${size}${path}`;
  }

  getBackdropUrl(path: string, size: 'w300' | 'w780' | 'w1280' | 'original' = 'w1280'): string {
    return `https://image.tmdb.org/t/p/${size}${path}`;
  }
}

export const tmdbService = new TMDBService();
