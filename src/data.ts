import { Issue, LeaderboardUser, Achievement } from './types';

export const INITIAL_ISSUES: Issue[] = [
  {
    id: '1',
    title: 'Crater Pothole on M-Sport Avenue',
    description: 'A deep pothole measuring roughly 1.5 meters wide. Located right in the middle lane, forcing sports vehicles and commuters to weave dangerously into oncoming traffic.',
    category: 'pothole',
    location: {
      lat: 42,
      lng: 58,
      address: '402 M-Sport Avenue, Sector 8',
      sector: 'Sector 8 (High Traffic)'
    },
    imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
    status: 'in_progress',
    upvotes: 48,
    confirmedBy: ['ishanpandit8080@gmail.com', 'user2@gmail.com', 'user3@gmail.com'],
    createdAt: '2026-06-28T09:30:00Z',
    aiConfidence: 94,
    aiRating: 4,
    aiImportance: 'High',
    aiRationale: 'Severe deep pothole in primary fast-lane of major traffic avenue creating immediate wheel-rim and vehicular control danger.',
    reporter: {
      name: 'Michael V.',
      points: 740,
      rank: 'Silver Hero',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael'
    },
    comments: [
      {
        id: 'c1',
        author: 'Sarah Jenkins',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
        text: 'Agreed, this pothole is a menace. Almost dented my rims yesterday. Please fix ASAP!',
        createdAt: '2026-06-28T10:15:00Z'
      },
      {
        id: 'c2',
        author: 'Marcus K.',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus',
        text: 'City works crew was spotted taking photos. Progress timeline updated to In Progress!',
        createdAt: '2026-06-29T14:22:00Z'
      }
    ]
  },
  {
    id: '2',
    title: 'High-Pressure Water Burst on Roundel Boulevard',
    description: 'Main distribution valve leaking significantly. Freshwater streaming down the curb, flooding the bicycle lane and causing soil erosion near the central island.',
    category: 'water_leak',
    location: {
      lat: 68,
      lng: 32,
      address: 'Sector 12 Intersection, Roundel Blvd',
      sector: 'Sector 12'
    },
    imageUrl: 'https://images.unsplash.com/photo-1542013936693-8848e5740a7a?auto=format&fit=crop&q=80&w=600',
    status: 'resolved',
    upvotes: 92,
    confirmedBy: ['ishanpandit8080@gmail.com', 'user4@gmail.com', 'user5@gmail.com', 'user6@gmail.com'],
    createdAt: '2026-06-25T07:12:00Z',
    aiConfidence: 98,
    aiRating: 5,
    aiImportance: 'High',
    aiRationale: 'Massive hydro-leak from core distribution valve, causing rapid lane flooding, soil structural loss, and heavy traffic displacement.',
    reporter: {
      name: 'Elena Rostova',
      points: 1250,
      rank: 'Gold Hero',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena'
    },
    comments: [
      {
        id: 'c3',
        author: 'Dave Miller',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Dave',
        text: 'This is a massive waste of water. Thank goodness municipal engineering responded within 12 hours.',
        createdAt: '2026-06-25T09:00:00Z'
      },
      {
        id: 'c4',
        author: 'Elena Rostova',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena',
        text: 'Confirmed resolved! Valve completely replaced and road patched up neatly.',
        createdAt: '2026-06-26T17:40:00Z'
      }
    ]
  },
  {
    id: '3',
    title: 'Dark Corridor: Five Broken Streetlights',
    description: 'An entire stretch of 200 meters is pitch black at night. The high-mast LED fixtures are dead, posing safety concerns for pedestrians and parking security issues.',
    category: 'broken_light',
    location: {
      lat: 35,
      lng: 22,
      address: 'Lakeside Bypass, Sector 4',
      sector: 'Sector 4'
    },
    imageUrl: 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?auto=format&fit=crop&q=80&w=600',
    status: 'reported',
    upvotes: 18,
    confirmedBy: [],
    createdAt: '2026-06-29T18:45:00Z',
    aiConfidence: 89,
    aiRating: 2,
    aiImportance: 'Medium',
    aiRationale: 'Prolonged blackout of municipal grid lighting on Lakeside Bypass, elevating local security risks and pedestrian vulnerability.',
    reporter: {
      name: 'Tyler Durden',
      points: 310,
      rank: 'Bronze Hero',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tyler'
    },
    comments: [
      {
        id: 'c5',
        author: 'Clara Oswald',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Clara',
        text: 'It gets incredibly eerie here after 9 PM. Voted and confirmed.',
        createdAt: '2026-06-29T21:00:00Z'
      }
    ]
  },
  {
    id: '4',
    title: 'Illegal Industrial Dumping in Green Belt',
    description: 'Bulk dump of construction materials, plastic containers, and dry asphalt piles near the reservation area boundary. Heavy environmental concern.',
    category: 'garbage',
    location: {
      lat: 22,
      lng: 75,
      address: 'Green Belt Parkway East, Sector 9',
      sector: 'Sector 9 (Reserve)'
    },
    imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600',
    status: 'verified',
    upvotes: 31,
    confirmedBy: ['user10@gmail.com'],
    createdAt: '2026-06-27T11:05:00Z',
    aiConfidence: 91,
    aiRating: 3,
    aiImportance: 'Medium',
    aiRationale: 'Non-biodegradable construction rubble deposited illegally, introducing toxin risks to natural reserve margins.',
    reporter: {
      name: 'Bruce W.',
      points: 1840,
      rank: 'Platinum Hero',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bruce'
    },
    comments: [
      {
        id: 'c6',
        author: 'Gordon Jim',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Gordon',
        text: 'This is illegal. Police department should analyze local camera footage. Voted!',
        createdAt: '2026-06-27T14:30:00Z'
      }
    ]
  }
];

export const INITIAL_LEADERBOARD: LeaderboardUser[] = [
  {
    id: 'l1',
    name: 'Bruce Wayne',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bruce',
    points: 1840,
    reportsCount: 34,
    resolutionsCount: 22,
    badge: 'Platinum'
  },
  {
    id: 'l2',
    name: 'Elena Rostova',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena',
    points: 1250,
    reportsCount: 21,
    resolutionsCount: 15,
    badge: 'Gold'
  },
  {
    id: 'l3',
    name: 'Marcus Vance',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus',
    points: 980,
    reportsCount: 18,
    resolutionsCount: 10,
    badge: 'Silver'
  },
  {
    id: 'l4',
    name: 'Sarah Jenkins',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    points: 740,
    reportsCount: 12,
    resolutionsCount: 8,
    badge: 'Silver'
  },
  {
    id: 'l5',
    name: 'Tyler Durden',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tyler',
    points: 310,
    reportsCount: 5,
    resolutionsCount: 2,
    badge: 'Bronze'
  }
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach1',
    title: 'First Responder',
    description: 'Submit your first hyperlocal infrastructure report',
    icon: 'Shield',
    unlockedAt: '2026-06-29T22:30:00Z',
    pointsAwarded: 100
  },
  {
    id: 'ach2',
    title: 'Civic Validator',
    description: 'Confirm or verify 10 active infrastructure issues',
    icon: 'CheckCircle',
    pointsAwarded: 250
  },
  {
    id: 'ach3',
    title: 'Hyperlocal Sentinel',
    description: 'Report an urgent pothole or leak that gets successfully resolved by the city works',
    icon: 'Award',
    pointsAwarded: 500
  },
  {
    id: 'ach4',
    title: 'Top Tier Patriot',
    description: 'Reach Gold Tier status on the civic leaderboard',
    icon: 'Zap',
    pointsAwarded: 1000
  },
  {
    id: 'ach5',
    title: 'Civic Hero',
    description: 'Reach the ultimate civic pinnacle status of 100,000 XP points',
    icon: 'Trophy',
    pointsAwarded: 5000
  }
];

export const PREDICTIVE_INSIGHTS = [
  {
    id: 'p1',
    title: 'Rainfall Degradation Risk',
    location: 'Sector 12 & Roundel Boulevard Junction',
    riskLevel: 'High',
    riskScore: 88,
    metric: '92% Rainfall Saturation + Heavy Vehicle Load',
    potholePrediction: 'High risk of 3+ potholes forming within 7 days unless pre-patched.',
    actionRequired: 'Pre-emptive asphalt sealing requested.'
  },
  {
    id: 'p2',
    title: 'Thermal Strain Fluctuations',
    location: 'Sector 4 Bypass & Express Overpass',
    riskLevel: 'Medium',
    riskScore: 64,
    metric: 'Extreme Day-Night Temperature Delta (+18°C)',
    potholePrediction: 'Concrete expansion joint micro-fracturing detected via sensory trends.',
    actionRequired: 'Schedule maintenance check in 14 days.'
  },
  {
    id: 'p3',
    title: 'Grid Overload Prediction',
    location: 'Sector 8 Commercial District',
    riskLevel: 'Low',
    riskScore: 32,
    metric: 'Transformer thermal dissipation optimal',
    potholePrediction: 'No streetlight electrical outages expected this week.',
    actionRequired: 'Routine inspection.'
  }
];
