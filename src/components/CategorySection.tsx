import { VideoItem } from '../services/youtube';
import { ContentRow } from './ContentRow';

interface CategorySectionProps {
  title: string;
  videos: VideoItem[];
  onVideoClick: (videoId: string) => void;
  onVideoDetails: (video: VideoItem) => void;
  maxVideos?: number;
}

export function CategorySection({ 
  title, 
  videos, 
  onVideoClick, 
  onVideoDetails, 
  maxVideos = 20 
}: CategorySectionProps) {
  if (videos.length === 0) return null;

  const displayVideos = videos.slice(0, maxVideos);

  return (
    <ContentRow
      title={title}
      videos={displayVideos}
      onVideoClick={onVideoClick}
      onVideoDetails={onVideoDetails}
    />
  );
}
