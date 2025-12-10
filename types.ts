
export enum UserType {
  SEEKER = 'SEEKER', // Looking for a room
  PROVIDER = 'PROVIDER' // Has a room/flat share available
}

export type Gender = 'Male' | 'Female' | 'Non-Binary' | 'Any';

export interface Habit {
  id: string;
  label: string;
  icon: string; // Emoji
  category: 'food' | 'cleaning' | 'sleep' | 'work_study' | 'social_life' | 'wellness';
}

export interface UniversityDistance {
  name: string;
  distance: string; // e.g. "1.2 km"
  time: string; // e.g. "15 min walk"
  transport: 'walk' | 'bus' | 'metro' | 'drive';
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface ExpenseBreakdown {
  electricity: number; // Estimated
  water: number;
  maid: number;
  cook: number;
  wifi: number;
  gas: number;
}

export type GuestPolicy = 'Allowed' | 'Not Allowed' | 'Daytime Only' | 'With Permission' | 'Weekend Only' | 'Female Guests Only';

export interface PropertyDetails {
  title: string; // e.g. "Luxury 3BHK in Koramangala"
  bhk: '1BHK' | '2BHK' | '3BHK' | '4BHK+';
  roomType: 'Private Room' | 'Shared Room' | 'Studio' | 'Entire Flat';
  bathType: 'Ensuite' | 'Shared';
  furnishedStatus: 'Fully Furnished' | 'Semi-Furnished' | 'Unfurnished';
  sqft?: number;
  deposit: number;
  billsIncluded: boolean;
  maintenance?: number;
  expenseBreakdown: ExpenseBreakdown;
  guestPolicy: GuestPolicy;
  nearbyUniversities: UniversityDistance[];
  amenities: string[]; // List of amenity IDs or labels
  moveInDate: string;
  description: string;
  images: string[]; // Property specific images
  flatmates?: User[]; // List of current flatmates
}

export interface UserDocuments {
  aadharCard?: string; // URL or Base64
  collegeId?: string; // URL or Base64
  isVerified: boolean;
}

export interface User {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  lookingForGender: Gender[]; // List of genders user is open to living with
  type: UserType;
  bio: string;
  images: string[];
  location: string;
  coordinates: Coordinates; // For distance calculation
  religion?: string;
  budgetOrRent: number; // Budget for Seeker, Rent share for Provider
  verified: boolean;
  isPremium?: boolean; // Subscription status
  referralCode?: string; // Unique code for referrals
  occupation: string;
  habits: string[]; // List of Habit IDs
  documents: UserDocuments;
  profileCompletion: number; // 0 to 100
  propertyDetails?: PropertyDetails; // Only for PROVIDER
}

export interface Match {
  id: string;
  userId: string;
  timestamp: number;
  lastMessage?: string;
}

export type SwipeDirection = 'left' | 'right';
