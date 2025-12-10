
import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_USERS, CURRENT_USER as DEFAULT_USER } from './constants';
import { User, SwipeDirection } from './types';
import SwipeCard from './components/SwipeCard';
import MatchesList from './components/MatchesList';
import ChatInterface from './components/ChatInterface';
import MatchModal from './components/MatchModal';
import VerificationModal from './components/VerificationModal';
import LoginPage from './components/LoginPage';
import FilterModal from './components/FilterModal';
import ProfileEditModal from './components/ProfileEditModal';
import SubscriptionModal from './components/SubscriptionModal';
import ReferralModal from './components/ReferralModal';
import Logo from './components/Logo';
import { storageService } from './services/storageService';
import { Home, MessageCircle, User as UserIcon, Settings, Heart, X, RotateCcw, BadgeCheck, Shield, LogOut, SlidersHorizontal, MapPin, Edit3, Crown, Search, Gift } from 'lucide-react';

// Helper for distance calc
const calculateDist = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Main App Container
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<'discover' | 'matches' | 'profile'>('discover');
  
  // All available users in the "database"
  const [allUsers, setAllUsers] = useState<User[]>(MOCK_USERS);
  
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_USER);
  const [currentIndex, setCurrentIndex] = useState(0); // This will be reset in useEffect or filtering
  const [matches, setMatches] = useState<User[]>([]);
  const [newMatch, setNewMatch] = useState<User | null>(null);
  const [selectedChatUser, setSelectedChatUser] = useState<User | null>(null);
  const [lastDirection, setLastDirection] = useState<SwipeDirection | null>(null);
  const [showVerification, setShowVerification] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Computed list of users based on current filters AND user profile preferences
  const [activeFilters, setActiveFilters] = useState<any>(null);

  // Initialize from Storage
  useEffect(() => {
    const storedUser = storageService.getUser();
    if (storedUser) {
        setCurrentUser(storedUser);
    }
    const loggedIn = storageService.isLoggedIn();
    setIsLoggedIn(loggedIn);
  }, []);

  // Save current user whenever it changes
  useEffect(() => {
      if (currentUser.id !== 'temp') { // Avoid saving temporary init state if any
        storageService.saveUser(currentUser);
      }
  }, [currentUser]);


  const filteredUsers = useMemo(() => {
    let results = allUsers;

    // 1. Profile Preference Filter (Strict)
    // If I only want Females, I only see Females.
    if (currentUser.lookingForGender && currentUser.lookingForGender.length > 0 && !currentUser.lookingForGender.includes('Any')) {
        results = results.filter(u => currentUser.lookingForGender.includes(u.gender));
    }

    // 2. Search Query Filter (Location / POI)
    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        results = results.filter(user => {
            const matchLocation = user.location.toLowerCase().includes(query);
            const matchTitle = user.propertyDetails?.title.toLowerCase().includes(query);
            const matchUni = user.propertyDetails?.nearbyUniversities.some(uni => uni.name.toLowerCase().includes(query));
            
            return matchLocation || matchTitle || matchUni;
        });
    }

    // 3. Manual Filters
    if (activeFilters) {
        results = results.filter(user => {
             // Price
            if (user.budgetOrRent > activeFilters.priceRange[1]) return false;
            
            // Age
            if (user.age < activeFilters.ageRange[0] || user.age > activeFilters.ageRange[1]) return false;

            // Religion
            if (activeFilters.religion !== 'Any' && user.religion !== activeFilters.religion) return false;

            // Habits
            if (activeFilters.habits && activeFilters.habits.length > 0) {
                if (activeFilters.habits.includes('non_smoking') && user.habits.includes('smoking')) return false;
                if (activeFilters.habits.includes('non_drinking') && user.habits.includes('drinking')) return false;
                if (activeFilters.habits.includes('vegan') && user.habits.includes('non_veg')) return false;
            }

            // Room Type
            if (activeFilters.roomTypes.length > 0 && user.propertyDetails) {
                if (!activeFilters.roomTypes.includes(user.propertyDetails.roomType)) return false;
            }

            // Amenities & Cooling
            if (user.propertyDetails) {
                if (activeFilters.amenities.length > 0) {
                    const hasAmenity = activeFilters.amenities.every((am: string) => 
                        user.propertyDetails!.amenities.some(uAm => uAm.toLowerCase().includes(am.toLowerCase()))
                    );
                    if (!hasAmenity) return false;
                }
                if (activeFilters.cooling === 'AC' && !user.propertyDetails.amenities.includes('AC')) return false;
                if (activeFilters.cooling === 'Non-AC' && !user.propertyDetails.amenities.includes('Non-AC')) return false;
                if (activeFilters.bhkTypes && activeFilters.bhkTypes.length > 0) {
                    if (!activeFilters.bhkTypes.includes(user.propertyDetails.bhk)) return false;
                }
            }

            // Distance
            if (currentUser.coordinates.lat !== 0) {
                const dist = calculateDist(
                    currentUser.coordinates.lat, 
                    currentUser.coordinates.lng, 
                    user.coordinates.lat, 
                    user.coordinates.lng
                );
                if (dist > activeFilters.maxDistance) return false;
            }

            return true;
        });
    }

    return results;
  }, [allUsers, activeFilters, currentUser.lookingForGender, currentUser.coordinates, searchQuery]);

  // Reset index when filtered list changes significantly (length check is a basic heuristic)
  useEffect(() => {
    setCurrentIndex(filteredUsers.length - 1);
  }, [filteredUsers.length]);

  const handleFilterApply = (filters: any) => {
    setActiveFilters(filters);
    setShowFilters(false);
  };

  const handleSwipe = (direction: SwipeDirection) => {
    setLastDirection(direction);
    
    // Simulate logic for match
    if (direction === 'right') {
      const matchedUser = filteredUsers[currentIndex];
      // 50% chance of immediate match for demo
      if (Math.random() > 0.5) {
        setMatches(prev => [...prev, matchedUser]);
        setNewMatch(matchedUser);
      }
    }

    setTimeout(() => {
        setCurrentIndex(prev => prev - 1);
    }, 200); // Wait for animation
  };

  const handleUndo = () => {
      // 1. Check Subscription
      if (!currentUser.isPremium) {
          setShowPremiumModal(true);
          return;
      }

      // 2. Perform Undo if possible
      if (currentIndex < filteredUsers.length - 1) {
          setCurrentIndex(prev => prev + 1);
          setLastDirection(null);
      }
  };

  const handleSubscribe = () => {
      // Mock payment success
      setCurrentUser(prev => ({ ...prev, isPremium: true }));
      setShowPremiumModal(false);
  };

  const handleReferralReward = () => {
    // Grant premium access
    setCurrentUser(prev => ({ ...prev, isPremium: true }));
    // In a real app, you'd show a toast here
    alert("Congrats! You and your friend have received 7 days of Premium!");
  };

  const resetCards = () => {
    setCurrentIndex(filteredUsers.length - 1);
    setLastDirection(null);
  };

  const handleManualSwipe = (dir: SwipeDirection) => {
    handleSwipe(dir);
  };

  const handleVerificationSuccess = () => {
    setCurrentUser(prev => ({ ...prev, verified: true }));
    setShowVerification(false);
  };

  const handleProfileUpdate = (updatedUser: User) => {
    setCurrentUser(updatedUser);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    storageService.saveUser(user);
    storageService.setLoggedIn(true);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    storageService.setLoggedIn(false);
    setActiveTab('discover');
    setSelectedChatUser(null);
  };

  const renderContent = () => {
    if (selectedChatUser) {
      return (
        <ChatInterface 
          user={selectedChatUser} 
          onBack={() => setSelectedChatUser(null)} 
        />
      );
    }

    switch (activeTab) {
      case 'discover':
        return (
          <div className="flex flex-col h-full bg-slate-50 relative overflow-hidden">
            {/* Top Bar */}
            <div className="px-6 pt-6 pb-2 flex justify-between items-center z-10">
               <div className="flex items-center gap-3">
                 <Logo className="w-8 h-8" />
                 <div>
                    <h1 className="text-xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        Dwello
                    </h1>
                    <p className="text-xs text-gray-500 font-medium flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {currentUser.location || "Bangalore, India"}
                    </p>
                 </div>
               </div>
               <button 
                onClick={() => setShowFilters(true)}
                className="w-10 h-10 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-600 hover:text-indigo-600 transition-colors"
               >
                  <SlidersHorizontal className="w-5 h-5" />
               </button>
            </div>

            {/* Search Bar */}
            <div className="px-6 pb-2 z-20">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search location, college, or area..." 
                  className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm transition-all"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 bg-gray-100 rounded-full hover:bg-gray-200"
                  >
                    <X className="w-3 h-3 text-gray-500" />
                  </button>
                )}
              </div>
            </div>

            {/* Card Stack Container */}
            <div className="flex-1 flex items-center justify-center relative w-full h-full max-h-[700px]">
              {currentIndex >= 0 && currentIndex < filteredUsers.length ? (
                <div className="relative w-full max-w-sm h-[650px] flex items-center justify-center px-4">
                  {filteredUsers.slice(0, currentIndex + 1).map((user, index) => {
                    const isFront = index === currentIndex;
                    // Only render the top 2 cards for performance
                    if (index < currentIndex - 1) return null;
                    return (
                      <SwipeCard 
                        key={user.id} 
                        user={user} 
                        onSwipe={handleSwipe}
                        isFront={isFront}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="text-center p-8">
                  <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <UserIcon className="w-10 h-10 text-indigo-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">No profiles found</h3>
                  <p className="text-gray-500 mt-2 mb-6">
                    {searchQuery ? `No results for "${searchQuery}"` : "Try adjusting your filters."}
                  </p>
                  <div className="flex flex-col gap-3 justify-center items-center">
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="px-6 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-full shadow-sm hover:bg-gray-50 transition-colors flex items-center gap-2"
                      >
                         Clear Search
                      </button>
                    )}
                    <button 
                        onClick={resetCards}
                        className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-full shadow-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                    >
                        <RotateCcw className="w-4 h-4" /> Start Over
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {currentIndex >= 0 && currentIndex < filteredUsers.length && (
              <div className="h-24 px-8 pb-4 flex items-center justify-center gap-6 z-10">
                
                {/* UNDO BUTTON */}
                <button 
                  onClick={handleUndo}
                  className="w-12 h-12 rounded-full bg-white shadow-lg text-yellow-500 flex items-center justify-center hover:bg-yellow-50 transition-colors border border-gray-100"
                >
                  <RotateCcw className="w-6 h-6" />
                </button>

                <button 
                  onClick={() => handleManualSwipe('left')}
                  className="w-14 h-14 rounded-full bg-white shadow-xl shadow-red-100 text-red-500 flex items-center justify-center hover:scale-110 transition-transform border border-red-50"
                >
                  <X className="w-7 h-7" />
                </button>
                <button 
                  onClick={() => handleManualSwipe('right')}
                  className="w-16 h-16 rounded-full bg-gradient-to-tr from-green-400 to-green-600 shadow-xl shadow-green-200 text-white flex items-center justify-center hover:scale-110 transition-transform"
                >
                  <Heart className="w-8 h-8 fill-current" />
                </button>
              </div>
            )}
          </div>
        );
      
      case 'matches':
        return (
          <MatchesList 
            matches={matches} 
            onSelectMatch={setSelectedChatUser} 
          />
        );

      case 'profile':
        return (
          <div className="h-full bg-white overflow-y-auto p-6">
            <div className="flex flex-col items-center mb-8">
              <div className="w-32 h-32 rounded-full p-1 bg-indigo-100 mb-4 relative">
                <img 
                  src={currentUser.images[0]} 
                  alt="Me" 
                  className="w-full h-full rounded-full object-cover"
                />
                {currentUser.verified && (
                  <div className="absolute bottom-1 right-1 bg-white p-1 rounded-full shadow-md" title="Verified User">
                    <BadgeCheck className="w-6 h-6 text-white fill-blue-500" />
                  </div>
                )}
                {!currentUser.verified && (
                  <button 
                    onClick={() => setShowVerification(true)}
                    className="absolute bottom-0 right-0 bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded-full border-2 border-white flex items-center gap-1 shadow-md hover:scale-105 transition-transform"
                  >
                    <Shield className="w-3 h-3" /> VERIFY
                  </button>
                )}
                
                {/* Premium Badge */}
                {currentUser.isPremium && (
                    <div className="absolute top-0 right-0 bg-gradient-to-tr from-yellow-400 to-orange-500 p-1.5 rounded-full border-2 border-white shadow-md animate-bounce-slow">
                        <Crown className="w-5 h-5 text-white fill-current" />
                    </div>
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                {currentUser.name}, {currentUser.age}
                {currentUser.verified && <BadgeCheck className="w-6 h-6 text-white fill-blue-500" />}
              </h2>
              <div className="text-center">
                  <p className="text-gray-500 font-medium">{currentUser.occupation}</p>
                  <p className="text-xs text-indigo-500 font-bold mt-1">
                      {currentUser.gender} • Seeking: {currentUser.lookingForGender.join(', ')}
                  </p>
                  <p className="text-xs text-gray-400 mt-1 flex items-center justify-center gap-1">
                      <MapPin className="w-3 h-3"/> {currentUser.location}
                  </p>
              </div>
            </div>

            {/* Profile Completion Bar */}
            <div className="mb-6">
                <div className="flex justify-between text-xs font-bold text-gray-500 mb-1">
                    <span>Profile Completion</span>
                    <span className="text-indigo-600">{currentUser.profileCompletion}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-1000"
                      style={{ width: `${currentUser.profileCompletion}%` }}
                    />
                </div>
                {currentUser.profileCompletion < 100 && (
                    <button 
                        onClick={() => setShowProfileEdit(true)}
                        className="text-xs text-indigo-600 font-bold mt-2 hover:underline"
                    >
                        Complete Profile to get 3x more matches
                    </button>
                )}
            </div>

             {/* Referral Banner */}
             <div 
                onClick={() => setShowReferralModal(true)}
                className="mb-4 p-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl text-white shadow-lg cursor-pointer transform hover:scale-[1.02] transition-transform relative overflow-hidden"
             >
                 <div className="absolute right-0 top-0 w-24 h-24 bg-white/10 rounded-full blur-2xl transform translate-x-8 -translate-y-8"></div>
                 <div className="flex items-center gap-3 relative z-10">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <Gift className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">Refer & Earn</h3>
                        <p className="text-indigo-100 text-xs">Get Free Premium for you and friends</p>
                    </div>
                 </div>
             </div>

             {/* Premium Banner (If not premium) */}
             {!currentUser.isPremium && (
                 <div 
                    onClick={() => setShowPremiumModal(true)}
                    className="mb-6 p-4 bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl text-white shadow-lg cursor-pointer relative overflow-hidden group"
                 >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full blur-xl transform translate-x-1/2 -translate-y-1/2"></div>
                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                                <Crown className="w-6 h-6 text-white fill-white/20" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-yellow-400">Go Premium</h3>
                                <p className="text-gray-300 text-xs">Undo swipes, see who likes you</p>
                            </div>
                        </div>
                        <div className="text-right">
                             <span className="block text-xl font-bold">₹99</span>
                             <span className="text-[10px] text-gray-400">/mo</span>
                        </div>
                    </div>
                 </div>
             )}

            {!currentUser.verified && (
              <div 
                onClick={() => setShowVerification(true)}
                className="mb-6 p-4 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl text-white shadow-lg cursor-pointer transform hover:scale-[1.02] transition-transform"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Get Verified</h3>
                    <p className="text-indigo-100 text-xs">Unlock trust badges & more matches</p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-6">
              <div className="bg-indigo-50 p-4 rounded-2xl">
                <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                   <Heart className="w-4 h-4 fill-indigo-900" /> Matches
                </h3>
                <p className="text-3xl font-extrabold text-indigo-600">{matches.length}</p>
              </div>

              <div>
                <h3 className="font-bold text-gray-800 mb-3">About Me</h3>
                <p className="text-gray-600 text-sm leading-relaxed border border-gray-100 p-4 rounded-xl">
                  {currentUser.bio}
                </p>
              </div>

              <button 
                onClick={() => setShowProfileEdit(true)}
                className="w-full py-4 rounded-xl border-2 border-gray-100 text-gray-600 font-bold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                <Edit3 className="w-4 h-4" /> Edit Profile
              </button>
              
              <button 
                onClick={handleLogout}
                className="w-full py-4 rounded-xl bg-red-50 text-red-600 font-bold hover:bg-red-100 transition-colors mt-2 flex items-center justify-center gap-2"
              >
                <LogOut className="w-5 h-5" /> Log Out
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex justify-center min-h-screen bg-gray-100">
      {/* Mobile-style Container but centered for Desktop View */}
      <div className="w-full max-w-md bg-white shadow-xl min-h-screen flex flex-col relative">
        
        {!isLoggedIn ? (
          <LoginPage onLogin={handleLogin} />
        ) : (
          <>
            {/* Main Content Area */}
            <div className="flex-1 overflow-hidden relative bg-white">
               {renderContent()}
            </div>

            {/* Bottom Navigation */}
            {!selectedChatUser && (
              <div className="h-20 bg-white border-t border-gray-100 flex items-center justify-around px-2 z-20">
                <button 
                  onClick={() => setActiveTab('discover')}
                  className={`p-3 rounded-full transition-colors flex flex-col items-center gap-1 ${activeTab === 'discover' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <Home className={`w-6 h-6 ${activeTab === 'discover' ? 'fill-current' : ''}`} />
                  <span className="text-[10px] font-medium">Discover</span>
                </button>
                
                <button 
                  onClick={() => setActiveTab('matches')}
                  className={`p-3 rounded-full transition-colors flex flex-col items-center gap-1 ${activeTab === 'matches' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <MessageCircle className={`w-6 h-6 ${activeTab === 'matches' ? 'fill-current' : ''}`} />
                  <span className="text-[10px] font-medium">Matches</span>
                </button>
                
                <button 
                  onClick={() => setActiveTab('profile')}
                  className={`p-3 rounded-full transition-colors flex flex-col items-center gap-1 ${activeTab === 'profile' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <UserIcon className={`w-6 h-6 ${activeTab === 'profile' ? 'fill-current' : ''}`} />
                  <span className="text-[10px] font-medium">Profile</span>
                </button>
              </div>
            )}

            {/* Match Modal */}
            <MatchModal 
              match={newMatch} 
              onClose={() => setNewMatch(null)}
              onChat={() => {
                if (newMatch) {
                  setSelectedChatUser(newMatch);
                  setNewMatch(null);
                }
              }}
            />

            {/* Verification Modal */}
            <VerificationModal 
              user={currentUser}
              isOpen={showVerification}
              onClose={() => setShowVerification(false)}
              onVerified={handleVerificationSuccess}
            />

            {/* Filter Modal */}
            <FilterModal 
              isOpen={showFilters} 
              onClose={() => setShowFilters(false)} 
              onApply={handleFilterApply}
            />

            {/* Profile Edit Modal */}
            <ProfileEditModal 
              user={currentUser}
              isOpen={showProfileEdit}
              onClose={() => setShowProfileEdit(false)}
              onSave={handleProfileUpdate}
            />

             {/* Subscription Modal */}
             <SubscriptionModal
                isOpen={showPremiumModal}
                onClose={() => setShowPremiumModal(false)}
                onSubscribe={handleSubscribe}
             />

             {/* Referral Modal */}
             <ReferralModal
                user={currentUser}
                isOpen={showReferralModal}
                onClose={() => setShowReferralModal(false)}
                onSuccess={handleReferralReward}
             />
          </>
        )}
        
      </div>
    </div>
  );
}