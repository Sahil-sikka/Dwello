
import { Habit, User, UserType } from './types';

export const HABITS: Record<string, Habit> = {
  // Social Life
  smoking: { id: 'smoking', label: 'Smoker', icon: '🚬', category: 'social_life' },
  non_smoking: { id: 'non_smoking', label: 'Non-Smoker', icon: '🚭', category: 'social_life' },
  drinking: { id: 'drinking', label: 'Social Drinker', icon: '🍷', category: 'social_life' },
  non_drinking: { id: 'non_drinking', label: 'Teetotaler', icon: '🥤', category: 'social_life' },
  party: { id: 'party', label: 'Party Animal', icon: '🎉', category: 'social_life' },
  quiet: { id: 'quiet', label: 'Quiet Life', icon: '🤫', category: 'social_life' },
  pets: { id: 'pets', label: 'Pet Friendly', icon: '🐶', category: 'social_life' },
  gamer: { id: 'gamer', label: 'Gamer', icon: '🎮', category: 'social_life' },
  cricket: { id: 'cricket', label: 'Cricket Fan', icon: '🏏', category: 'social_life' },
  music: { id: 'music', label: 'Music Lover', icon: '🎵', category: 'social_life' },
  social: { id: 'social', label: 'Social Butterfly', icon: '🦋', category: 'social_life' },
  
  // Sleep
  night_owl: { id: 'night_owl', label: 'Night Owl', icon: '🦉', category: 'sleep' },
  early_bird: { id: 'early_bird', label: 'Early Bird', icon: '🌅', category: 'sleep' },
  
  // Work & Study
  studious: { id: 'studious', label: 'Studious', icon: '📚', category: 'work_study' },
  wfh: { id: 'wfh', label: 'Work from Home', icon: '💻', category: 'work_study' },
  office: { id: 'office', label: 'Office Goer', icon: '🏢', category: 'work_study' },

  // Food
  vegan: { id: 'vegan', label: 'Veg/Vegan', icon: '🥗', category: 'food' },
  non_veg: { id: 'non_veg', label: 'Non-Veg', icon: '🍗', category: 'food' },
  foodie: { id: 'foodie', label: 'Foodie', icon: '🍛', category: 'food' },
  cooking: { id: 'cooking', label: 'Loves Cooking', icon: '👨‍🍳', category: 'food' },

  // Wellness
  fitness: { id: 'fitness', label: 'Fitness Freak', icon: '💪', category: 'wellness' },
  yoga: { id: 'yoga', label: 'Yoga/Meditation', icon: '🧘', category: 'wellness' },

  // Cleaning
  clean: { id: 'clean', label: 'Clean Freak', icon: '🧹', category: 'cleaning' },
  relaxed_clean: { id: 'relaxed_clean', label: 'Messy is OK', icon: '🤷', category: 'cleaning' },
};

export const CURRENT_USER: User = {
  id: 'temp',
  name: 'New User',
  age: 21,
  gender: 'Male',
  lookingForGender: ['Male', 'Female', 'Non-Binary'],
  type: UserType.SEEKER,
  bio: 'Hey there! I am new to Dwello.',
  images: ['https://images.unsplash.com/photo-1599566150163-29194dcaad36?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'],
  location: 'Bangalore, India',
  coordinates: { lat: 12.9716, lng: 77.5946 }, // Default Bangalore center
  religion: 'Prefer not to say',
  budgetOrRent: 15000,
  verified: false,
  isPremium: false,
  referralCode: '',
  occupation: 'Student',
  habits: [],
  documents: { isVerified: false },
  profileCompletion: 20,
};

// Helper to create simple flatmate objects
const createFlatmate = (id: string, name: string, age: number, image: string, occupation: string): User => ({
  id,
  name,
  age,
  gender: 'Female', // Default for these mocks
  lookingForGender: [],
  type: UserType.SEEKER, // Doesn't matter for flatmate display
  bio: '',
  images: [image],
  location: '',
  coordinates: { lat: 0, lng: 0 },
  budgetOrRent: 0,
  verified: true,
  occupation,
  habits: [],
  documents: { isVerified: true },
  profileCompletion: 0
});

export const MOCK_USERS: User[] = [
  {
    id: '1',
    name: 'Priya Patel',
    age: 23,
    gender: 'Female',
    lookingForGender: ['Female'],
    type: UserType.PROVIDER,
    bio: 'Looking for a chill female flatmate to share my master bedroom. We are easy going and respect privacy.',
    images: [
      'https://images.unsplash.com/photo-1554151228-14d9def656ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', // Bedroom
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' // Living room
    ],
    location: 'Indiranagar, Bangalore',
    coordinates: { lat: 12.9716, lng: 77.6412 },
    religion: 'Hindu',
    budgetOrRent: 22000,
    verified: true,
    occupation: 'Fashion Student',
    habits: ['non_smoking', 'studious', 'early_bird', 'vegan', 'yoga', 'clean', 'music'],
    documents: { isVerified: true },
    profileCompletion: 100,
    propertyDetails: {
      title: 'Sunny Master Bedroom in Indiranagar',
      bhk: '3BHK',
      roomType: 'Private Room',
      bathType: 'Ensuite',
      furnishedStatus: 'Fully Furnished',
      sqft: 1500,
      deposit: 50000,
      billsIncluded: true,
      moveInDate: '2023-11-01',
      description: 'Beautiful 3BHK right behind 12th Main. The room has a balcony attached. Society has a gym and pool.',
      images: [],
      nearbyUniversities: [
        { name: 'NIFT Bangalore', distance: '1.2 km', time: '10 min', transport: 'walk' },
        { name: 'Christ University', distance: '5.5 km', time: '25 min', transport: 'drive' }
      ],
      amenities: ['WiFi', 'AC', 'Gym', 'Swimming Pool', 'Security', 'Balcony', 'Laundry'],
      flatmates: [
          createFlatmate('f1', 'Kavya Rao', 24, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'Architect'),
          createFlatmate('f2', 'Sneha', 22, 'https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'Designer')
      ],
      guestPolicy: 'Allowed',
      expenseBreakdown: {
        electricity: 0, // Included
        water: 0, // Included
        maid: 1500,
        cook: 2500,
        wifi: 0, // Included
        gas: 300
      }
    }
  },
  {
    id: '2',
    name: 'Rohan Verma',
    age: 27,
    gender: 'Male',
    lookingForGender: ['Male', 'Female', 'Non-Binary'],
    type: UserType.PROVIDER,
    bio: 'Product Manager at a startup. I travel a lot, so you will have the house to yourself mostly.',
    images: [
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', // Living
      'https://images.unsplash.com/photo-1584622050111-993a426fbf0a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' // Kitchen
    ],
    location: 'Whitefield, Bangalore',
    coordinates: { lat: 12.9698, lng: 77.7499 },
    religion: 'Hindu',
    budgetOrRent: 15000,
    verified: true,
    occupation: 'Product Manager',
    habits: ['pets', 'smoking', 'night_owl', 'party', 'cricket', 'non_veg', 'drinking', 'relaxed_clean', 'social'],
    documents: { isVerified: true },
    profileCompletion: 90,
    propertyDetails: {
      title: 'Chill Pad in Gated Society',
      bhk: '2BHK',
      roomType: 'Shared Room',
      bathType: 'Shared',
      furnishedStatus: 'Semi-Furnished',
      deposit: 30000,
      billsIncluded: false,
      maintenance: 1500,
      moveInDate: 'Immediate',
      description: 'Spacious 2BHK in Prestige Shantiniketan. I have a golden retriever named Bruno. Maid comes daily for cooking and cleaning.',
      images: [],
      nearbyUniversities: [
        { name: 'Vydehi Institute', distance: '0.8 km', time: '10 min', transport: 'walk' }
      ],
      amenities: ['Pet Friendly', 'Power Backup', 'Cook', 'Maid Service', 'Parking', 'Club House', 'Non-AC'],
      flatmates: [], // Just Rohan lives there
      guestPolicy: 'With Permission',
      expenseBreakdown: {
        electricity: 1200, 
        water: 500,
        maid: 1200,
        cook: 2000,
        wifi: 400,
        gas: 350
      }
    }
  },
  {
    id: '3',
    name: 'Ananya Gupta',
    age: 22,
    gender: 'Female',
    lookingForGender: ['Female'],
    type: UserType.PROVIDER,
    bio: 'Student at Jyoti Nivas. Looking for a flatmate for my 2BHK. It is a girls-only flat.',
    images: [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522771753035-485053bed83d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484154218962-a1c002085d2f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
    ],
    location: 'Koramangala, Bangalore',
    coordinates: { lat: 12.9352, lng: 77.6245 },
    religion: 'Jain',
    budgetOrRent: 19000,
    verified: true,
    occupation: 'Student',
    habits: ['non_smoking', 'quiet', 'foodie', 'clean', 'vegan', 'non_drinking', 'early_bird', 'music'],
    documents: { isVerified: true },
    profileCompletion: 95,
    propertyDetails: {
      title: 'Cute Aesthetic Apt in 5th Block',
      bhk: '2BHK',
      roomType: 'Private Room',
      bathType: 'Shared',
      furnishedStatus: 'Fully Furnished',
      deposit: 40000,
      billsIncluded: true,
      moveInDate: '2023-10-15',
      description: 'Walking distance to all the best cafes in Koramangala. The room has a huge window and lots of plants.',
      images: [],
      nearbyUniversities: [
        { name: 'Jyoti Nivas College', distance: '0.5 km', time: '5 min', transport: 'walk' },
        { name: 'Christ University', distance: '2.0 km', time: '10 min', transport: 'drive' }
      ],
      amenities: ['WiFi', 'Refrigerator', 'Washing Machine', 'Security', 'Terrace Access', 'Non-AC'],
      flatmates: [
        createFlatmate('f3', 'Riya', 21, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'Student')
      ],
      guestPolicy: 'Female Guests Only',
      expenseBreakdown: {
        electricity: 0, 
        water: 0,
        maid: 1000,
        cook: 0, // No cook
        wifi: 0,
        gas: 200
      }
    }
  },
  {
    id: '4',
    name: 'Arjun Singh',
    age: 25,
    gender: 'Male',
    lookingForGender: ['Male', 'Female', 'Non-Binary'],
    type: UserType.SEEKER,
    bio: 'MBA student looking for a shared room or flat near JP Nagar. I play guitar and keep things clean.',
    images: ['https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'https://picsum.photos/400/600?random=44'],
    location: 'JP Nagar, Bangalore',
    coordinates: { lat: 12.9063, lng: 77.5857 },
    religion: 'Sikh',
    budgetOrRent: 12000,
    verified: false,
    occupation: 'MBA Student',
    habits: ['studious', 'quiet', 'fitness', 'non_smoking', 'drinking', 'non_veg', 'wfh', 'music'],
    documents: { isVerified: false },
    profileCompletion: 40,
  }
];