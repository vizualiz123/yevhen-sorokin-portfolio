
// Enum for supported image aspect ratios
export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '3:4',
  WIDE = '16:9'
}

export interface GalleryItem {
  url: string;
  name: string;
  year?: string;
  description?: string;
}

export interface ArtPiece {
  id: string;
  url: string;
  title: string;
  description: string;
  author: string;
  tags: string[];
  gallery: GalleryItem[]; // Array of named image or video items
  likes: number;
  isStarred?: boolean; // Featured project flag
}
