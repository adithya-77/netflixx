import { tmdbService } from './tmdb';
import { Capacitor } from '@capacitor/core';
// AppAuth plugin (system browser) for Android sign-in
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { OAuth2Client } from '@byteowls/capacitor-oauth2';

const CLIENT_ID = "673033131613-j6ogdsie3dk0avasalrn4l4fau1lf1u6.apps.googleusercontent.com";
const API_KEY = "AIzaSyAEAJf7QQGeo5brFq8yo9Ckiuds90WWrxc";
const SCOPES = "https://www.googleapis.com/auth/youtube.readonly";
// Android AppAuth endpoints and redirect
const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";

declare global {
  interface Window {
    google: any;
    onYouTubeIframeAPIReady?: () => void;
    YT: any;
  }
}

import { TMDBMovieDetails } from './tmdb';

export interface VideoItem {
  id: string;
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  tmdbData?: TMDBMovieDetails;
}

export interface Playlist {
  id: string;
  title: string;
  videos: VideoItem[];
}

class YouTubeService {
  private googleReady = false;
  private tokenClient: any = null;
  private accessToken: string | null = null;
  private isSignedInState = false;
  private authCallbacks: ((isSignedIn: boolean) => void)[] = [];

  async initialize(): Promise<void> {
    // On Android we use the native/system-browser OAuth flow, no GIS needed
    if (Capacitor.getPlatform() === 'android') {
      this.googleReady = true;
      return;
    }
    if (this.googleReady) {
      return;
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onerror = () => reject(new Error('Failed to load Google Identity Services'));
      script.onload = () => {
        try {
          window.google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: this.handleCredentialResponse.bind(this)
          });

          this.tokenClient = window.google.accounts.oauth2.initTokenClient({
            client_id: CLIENT_ID,
            scope: SCOPES,
            callback: this.handleTokenResponse.bind(this)
          });

          this.googleReady = true;
          console.log('Google Identity Services initialized successfully');
          resolve();
        } catch (error) {
          console.error('Failed to initialize Google Identity Services:', error);
          reject(error);
        }
      };
      document.head.appendChild(script);
    });
  }

  private handleCredentialResponse(response: any) {
    console.log('Credential response received');
  }

  private handleTokenResponse(response: any) {
    if (response.error) {
      console.error('Token response error:', response.error);
      this.isSignedInState = false;
      this.authCallbacks.forEach(callback => callback(false));
      return;
    }

    this.accessToken = response.access_token;
    this.isSignedInState = true;
    this.authCallbacks.forEach(callback => callback(true));
    console.log('Successfully signed in');
  }

  async signIn(): Promise<void> {
    console.log('🔐 Sign in called, platform:', Capacitor.getPlatform());
    console.log('🔐 Capacitor.isNativePlatform:', Capacitor.isNativePlatform());
    console.log('🔐 Capacitor.isPluginAvailable OAuth2Client:', Capacitor.isPluginAvailable('OAuth2Client'));
    
    if (Capacitor.getPlatform() === 'android') {
      console.log('🔐 Running Android OAuth flow...');
      try {
        console.log('🔐 Starting Android OAuth flow...');
        console.log('🔐 OAuth2Client available:', !!OAuth2Client);
        console.log('🔐 OAuth2Client.authenticate available:', !!(OAuth2Client as any).authenticate);
        
        // Use a simpler OAuth configuration
        const result = await (OAuth2Client as any).authenticate({
          appId: 'com.yourcompany.myottapp',
          authorizationBaseUrl: GOOGLE_AUTH_URL,
          accessTokenEndpoint: GOOGLE_TOKEN_URL,
          scope: SCOPES,
          responseType: 'code',
          pkceEnabled: true,
          clientId: CLIENT_ID,
          redirectUrl: 'com.yourcompany.myottapp:/oauth2redirect',
          android: {
            pkceEnabled: true,
            customUrlScheme: 'com.yourcompany.myottapp',
            // Try without Chrome Custom Tabs
            useCustomTabs: false,
            // Additional Android-specific options
            additionalParameters: {
              'access_type': 'offline',
              'prompt': 'consent'
            }
          },
        } as any);

        console.log('🔐 OAuth result:', result);

        // If plugin returns an access token directly, use it
        if (result?.accessToken) {
          this.accessToken = result.accessToken;
          this.isSignedInState = true;
          this.authCallbacks.forEach(cb => cb(true));
          console.log('🔐 Android sign-in complete with access token');
          return;
        }

        // If we get an authorization code, exchange it for a token
        if (result?.code && result?.codeVerifier) {
          console.log('🔐 Exchanging code for token...');
          const body = new URLSearchParams({
            grant_type: 'authorization_code',
            code: result.code,
            client_id: CLIENT_ID,
            code_verifier: result.codeVerifier,
          });
          
          const tokenRes: Response = await fetch(GOOGLE_TOKEN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString(),
          });
          
          const tokenJson: any = await tokenRes.json();
          console.log('🔐 Token response:', tokenJson);
          
          if (tokenJson.access_token) {
            this.accessToken = tokenJson.access_token;
            this.isSignedInState = true;
            this.authCallbacks.forEach(cb => cb(true));
            console.log('🔐 Android token exchange success');
            return;
          }
          throw new Error('Token exchange failed: ' + JSON.stringify(tokenJson));
        }

        throw new Error('No access token or code returned from OAuth flow');
      } catch (error) {
        console.error('🔐 Android sign in error:', error);
        console.error('🔐 Error details:', JSON.stringify(error));
        this.isSignedInState = false;
        this.authCallbacks.forEach(cb => cb(false));
        
        // Show user-friendly error message
        alert('Sign-in failed: ' + (error as Error).message);
        throw error;
      }
    } else {
      console.log('🔐 Running web OAuth flow...');
    }

    // Web/browser flow (GIS)
    console.log('🔐 Sign in (web) called, googleReady:', this.googleReady);
    if (!this.googleReady) {
      console.log('🔐 API not ready, initializing...');
      await this.initialize();
    }
    console.log('🔐 Starting sign in (web)...');
    try {
      this.tokenClient.requestAccessToken();
      console.log('🔐 Token request sent successfully');
    } catch (error) {
      console.error('🔐 Sign in error:', error);
    }
  }

  async signOut(): Promise<void> {
    if (this.accessToken) {
      window.google.accounts.oauth2.revoke(this.accessToken);
      this.accessToken = null;
      this.isSignedInState = false;
      this.authCallbacks.forEach(callback => callback(false));
    }
  }

  isSignedIn(): boolean {
    return this.isSignedInState;
  }

  getCurrentUser(): any {
    // For the new API, we don't have direct access to user profile
    // We'll need to make a separate API call to get user info
    return {
      getBasicProfile: () => ({
        getName: () => 'User' // Placeholder - would need to fetch from API
      })
    };
  }

  onAuthChange(callback: (isSignedIn: boolean) => void): void {
    this.authCallbacks.push(callback);
  }

  async fetchPlaylistVideos(playlistId: string): Promise<VideoItem[]> {
    if (!this.accessToken) {
      throw new Error('Not authenticated');
    }

    try {
      console.log('🌐 Network Debug: Starting playlist fetch for:', playlistId);
      let allVideos: VideoItem[] = [];
      let nextPageToken: string | undefined = undefined;
      let pageCount = 0;
      const maxPages = 20; // Limit to prevent infinite loops

      do {
        const url: string = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=50${nextPageToken ? `&pageToken=${nextPageToken}` : ''}&access_token=${this.accessToken}`;
        
        console.log('🌐 Network Debug: Fetching URL:', url.substring(0, 100) + '...');
        const response: Response = await fetch(url);
        console.log('🌐 Network Debug: Response status:', response.status, response.statusText);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: any = await response.json();
        
        const videos = await Promise.all(
          (data.items || []).map(async (item: any) => {
            const video = {
              id: item.id,
              videoId: item.snippet.resourceId.videoId,
              title: item.snippet.title,
              description: item.snippet.description,
              thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
              publishedAt: item.snippet.publishedAt
            };

            // Try to find TMDB data for this video
            try {
              const tmdbData = await tmdbService.findBestMatchForVideo(
                item.snippet.title,
                item.snippet.description
              );
              return { ...video, tmdbData };
            } catch (error) {
              console.warn(`Failed to fetch TMDB data for video: ${item.snippet.title}`, error);
              return video;
            }
          })
        );

        allVideos = allVideos.concat(videos);
        nextPageToken = data.nextPageToken;
        pageCount++;

        // Add a small delay to avoid rate limiting
        if (nextPageToken && pageCount < maxPages) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      } while (nextPageToken && pageCount < maxPages);

      console.log(`Fetched ${allVideos.length} videos from playlist ${playlistId}`);
      return allVideos;
    } catch (error) {
      console.error('Error fetching playlist videos:', error);
      return [];
    }
  }

  async fetchMyPlaylists(): Promise<Array<{ id: string; title: string; description: string; thumbnail: string }>> {
    if (!this.accessToken) {
      throw new Error('Not authenticated');
    }

    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/playlists?part=snippet&mine=true&maxResults=50&access_token=${this.accessToken}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.items?.map((item: any) => ({
        id: item.id,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnail: item.snippet.thumbnails.medium?.url || ''
      })) || [];
    } catch (error) {
      console.error('Error fetching playlists:', error);
      return [];
    }
  }
}

export const youtubeService = new YouTubeService();

export const loadYouTubeIframeAPI = (): Promise<void> => {
  return new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve();
      return;
    }

    window.onYouTubeIframeAPIReady = () => {
      resolve();
    };

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(script);
  });
};
