export type IssueStatus = 'reported' | 'verified' | 'assigned' | 'in_progress' | 'resolved';
export type IssueCategory = 'pothole' | 'water_leak' | 'broken_light' | 'garbage' | 'other';

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  createdAt: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  location: {
    lat: number;
    lng: number;
    address: string;
    sector: string;
  };
  imageUrl?: string;
  status: IssueStatus;
  upvotes: number;
  confirmedBy: string[]; // user emails or ids
  createdAt: string;
  comments: Comment[];
  aiConfidence?: number;
  aiRating?: number; // scale 1-5 predicted rating
  aiImportance?: 'High' | 'Medium' | 'Low'; // predicted importance
  aiRationale?: string; // AI explanation
  isFlagged?: boolean;
  flagsCount?: number;
  flaggedBy?: string[]; // user emails
  reporter: {
    name: string;
    points: number;
    rank: string;
    avatar: string;
  };
}

export interface LeaderboardUser {
  id: string;
  name: string;
  avatar: string;
  points: number;
  reportsCount: number;
  resolutionsCount: number;
  badge: string; // Dynamic badge string supporting Civic Hero, etc.
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  pointsAwarded: number;
}

