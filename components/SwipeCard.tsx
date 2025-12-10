
import React, { useState, useEffect } from 'react';
import { User, UserType } from '../types';
import { HABITS, CURRENT_USER } from '../constants';
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import { MapPin, BedDouble, Bath, Home, Square, Wifi, Car, Shield, Utensils, Zap, Wind, Sparkles, ExternalLink, GraduationCap, Banknote, RefreshCw, Users, BadgeCheck, DollarSign, Info, UserCheck, UserX } from 'lucide-react';
import { getCompatibilityInsight, analyzeRentPrice } from '../services/geminiService';

interface SwipeCardProps {
  user: User;
  onSwipe: (direction: 'left' | 'right') => void;
  isFront: boolean;
}

const SwipeCard: React.FC<SwipeCardProps> = ({ user, onSwipe, isFront }) => {
  const [vibeCheck, setVibeCheck] = useState<{score: number, text: string} | null>(null);
  const [isLoadingVibe, setIsLoadingVibe] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [rentAnalysis, setRentAnalysis] = useState<{verdict: string, explanation: string} | null>(null);
  const [analyzingRent, setAnalyzingRent] = useState(false);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-10, 10]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.5, 1, 1, 1, 0.5]);
  
  const likeOpacity = useTransform(x, [50, 150], [0, 1]);
  const nopeOpacity = useTransform(x, [-50, -150], [0, 1]);

  useEffect(() => {
    if (isFront && !vibeCheck && !isLoadingVibe) {
      setIsLoadingVibe(true);
      getCompatibilityInsight(CURRENT_USER, user).then(insight => {
        setVibeCheck(insight);
        setIsLoadingVibe(false);
      });
    }
  }, [isFront, user, vibeCheck, isLoadingVibe]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 100) {
      onSwipe('right');
    } else if (info.offset.x < -100) {
      onSwipe('left');
    }
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (imageIndex < user.images.length - 1) setImageIndex(prev => prev + 1);
    else setImageIndex(0);
  };

  const checkRent = async () => {
     if (!user.propertyDetails || analyzingRent) return;
     setAnalyzingRent(true);
     const result = await analyzeRentPrice(
         user.location, 
         user.budgetOrRent, 
         user.propertyDetails.bhk, 
         user.propertyDetails.amenities
     );
     setRentAnalysis(result);
     setAnalyzingRent(false);
  };

  const habitTags = user.habits.map(hId => HABITS[hId]).filter(Boolean);

  // Amenity Icon Mapper
  const getAmenityIcon = (amenity: string) => {
    const lower = amenity.toLowerCase();
    if (lower.includes('wifi') || lower.includes('internet')) return <Wifi className="w-3 h-3" />;
    if (lower.includes('park') || lower.includes('garage')) return <Car className="w-3 h-3" />;
    if (lower.includes('security') || lower.includes('cctv')) return <Shield className="w-3 h-3" />;
    if (lower.includes('cook') || lower.includes('food')) return <Utensils className="w-3 h-3" />;
    if (lower.includes('power') || lower.includes('backup')) return <Zap className="w-3 h-3" />;
    if (lower.includes('ac') || lower.includes('air')) return <Wind className="w-3 h-3" />;
    return <Sparkles className="w-3 h-3" />;
  };

  // Haversine formula to calculate distance in km
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    const d = R * c; // Distance in km
    return d.toFixed(1);
  };

  const deg2rad = (deg: number) => {
    return deg * (Math.PI/180);
  };

  const distance = calculateDistance(
    CURRENT_USER.coordinates.lat, 
    CURRENT_USER.coordinates.lng, 
    user.coordinates.lat, 
    user.coordinates.lng
  );

  const openMaps = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `https://www.google.com/maps/search/?api=1&query=${user.coordinates.lat},${user.coordinates.lng}`;
    window.open(url, '_blank');
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-300';
    if (score >= 60) return 'text-yellow-300';
    return 'text-red-300';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-500/20';
    if (score >= 60) return 'bg-yellow-500/20';
    return 'bg-red-500/20';
  };

  const calculateTotalMonthly = () => {
    if (!user.propertyDetails || !user.propertyDetails.expenseBreakdown) return user.budgetOrRent;
    const { electricity, water, maid, cook, wifi, gas } = user.propertyDetails.expenseBreakdown;
    const maintenance = user.propertyDetails.maintenance || 0;
    return user.budgetOrRent + maintenance + electricity + water + maid + cook + wifi + gas;
  };

  return (
    <motion.div
      style={{ x, rotate, opacity, position: 'absolute', top: 0 }}
      drag={isFront ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      className={`w-full max-w-sm h-[650px] bg-white rounded-3xl shadow-2xl overflow-hidden cursor-grab active:cursor-grabbing border border-gray-100 flex flex-col ${!isFront ? 'pointer-events-none' : ''}`}
      initial={{ scale: 0.95, y: 10 }}
      animate={isFront ? { scale: 1, y: 0 } : { scale: 0.95, y: 10 }}
      transition={{ duration: 0.3 }}
    >
      {/* Swipe Indicators */}
      {isFront && (
        <>
          <motion.div style={{ opacity: likeOpacity }} className="absolute top-8 left-8 z-30 transform -rotate-12 border-4 border-green-500 rounded-lg px-4 py-1 bg-white/20 backdrop-blur-sm">
            <span className="text-green-500 font-bold text-3xl tracking-widest">INTERESTED</span>
          </motion.div>
          <motion.div style={{ opacity: nopeOpacity }} className="absolute top-8 right-8 z-30 transform rotate-12 border-4 border-red-500 rounded-lg px-4 py-1 bg-white/20 backdrop-blur-sm">
            <span className="text-red-500 font-bold text-3xl tracking-widest">PASS</span>
          </motion.div>
        </>
      )}

      {/* Image Gallery */}
      <div className="relative h-[40%] w-full bg-gray-200 shrink-0" onClick={nextImage}>
        <img 
          src={user.images[imageIndex]} 
          alt={user.name} 
          className="w-full h-full object-cover select-none pointer-events-none"
        />
        
        {/* Pagination Dots */}
        {user.images.length > 1 && (
          <div className="absolute top-3 left-0 right-0 flex justify-center gap-1.5 z-20">
            {user.images.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1.5 rounded-full transition-all shadow-sm ${idx === imageIndex ? 'w-6 bg-white' : 'w-2 bg-white/60'}`} 
              />
            ))}
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 text-white z-10 pt-12">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                 <h2 className="text-2xl font-bold leading-tight">{user.name}, {user.age}</h2>
                 {user.verified && <BadgeCheck className="w-6 h-6 text-white fill-blue-500" />}
              </div>
              <div 
                className="flex items-center gap-1 mt-1 cursor-pointer hover:text-indigo-200 transition-colors group"
                onClick={openMaps}
              >
                 <MapPin className="w-3.5 h-3.5" /> 
                 <span className="text-sm text-gray-200 group-hover:underline">{user.location}</span>
                 <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="text-xs text-indigo-300 font-bold mt-1">
                📍 {distance} km away from you
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-300 uppercase font-semibold">
                {user.type === UserType.SEEKER ? 'Budget' : 'Rent'}
              </p>
              <p className="text-xl font-bold text-green-400">₹{user.budgetOrRent.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>
        
        {/* Type Badge */}
        <div className="absolute top-4 left-4 flex gap-2">
            <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white border border-white/20 uppercase tracking-wide">
            {user.type === UserType.PROVIDER ? 'Has Room' : 'Needs Room'}
            </div>
            {user.propertyDetails?.billsIncluded && (
                <div className="bg-green-600/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white border border-white/20 uppercase tracking-wide">
                Bills Included
                </div>
            )}
        </div>
      </div>

      {/* Details Scroll Area */}
      <div className="flex-1 overflow-y-auto bg-gray-50 no-scrollbar">
        
        {/* Vibe Check AI Section */}
        {vibeCheck && (
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 flex items-center gap-4 shadow-inner">
            <div className={`relative w-12 h-12 shrink-0 rounded-full flex items-center justify-center border-2 border-white/30 ${getScoreBg(vibeCheck.score)}`}>
               <span className={`text-sm font-bold ${getScoreColor(vibeCheck.score)}`}>{vibeCheck.score}%</span>
               <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 32 32">
                 <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2" className="text-black/10" />
                 <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2" className={getScoreColor(vibeCheck.score)} strokeDasharray="88" strokeDashoffset={88 - (88 * vibeCheck.score) / 100} strokeLinecap="round" />
               </svg>
            </div>
            <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                    <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider">AI Vibe Check</span>
                </div>
                <p className="text-white text-xs leading-snug font-medium">"{vibeCheck.text}"</p>
            </div>
          </div>
        )}

        <div className="p-5 space-y-6">
            
            {/* Property Title & Specs (If Provider) */}
            {user.type === UserType.PROVIDER && user.propertyDetails && (
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-800 text-lg leading-tight mb-3">{user.propertyDetails.title}</h3>
                    
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                            <BedDouble className="w-4 h-4 text-indigo-500" />
                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-400 font-bold uppercase">Type</span>
                                <span className="text-xs font-semibold text-gray-700">{user.propertyDetails.roomType}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                            <Bath className="w-4 h-4 text-indigo-500" />
                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-400 font-bold uppercase">Bath</span>
                                <span className="text-xs font-semibold text-gray-700">{user.propertyDetails.bathType}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                            <Home className="w-4 h-4 text-indigo-500" />
                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-400 font-bold uppercase">Furnishing</span>
                                <span className="text-xs font-semibold text-gray-700">{user.propertyDetails.furnishedStatus}</span>
                            </div>
                        </div>
                        {user.propertyDetails.sqft && (
                            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                <Square className="w-4 h-4 text-indigo-500" />
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-gray-400 font-bold uppercase">Area</span>
                                    <span className="text-xs font-semibold text-gray-700">{user.propertyDetails.sqft} sqft</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Guest Policy Indicator */}
                     <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100 flex items-center gap-3">
                        {user.propertyDetails.guestPolicy === 'Not Allowed' ? (
                            <div className="p-2 bg-red-100 rounded-full text-red-600"><UserX className="w-4 h-4"/></div>
                        ) : (
                            <div className="p-2 bg-green-100 rounded-full text-green-600"><UserCheck className="w-4 h-4"/></div>
                        )}
                        <div>
                            <span className="text-[10px] font-bold text-gray-500 uppercase">Guest Policy</span>
                            <p className="text-sm font-bold text-gray-800">{user.propertyDetails.guestPolicy || 'Not Specified'}</p>
                        </div>
                    </div>
                    
                    {/* Amenities Grid */}
                    <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Amenities</h4>
                        <div className="flex flex-wrap gap-2">
                            {user.propertyDetails.amenities.map(am => (
                                <span key={am} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 text-gray-600 text-xs font-medium border border-gray-100">
                                    {getAmenityIcon(am)} {am}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            
            {/* Current Flatmates Section */}
            {user.type === UserType.PROVIDER && user.propertyDetails && user.propertyDetails.flatmates && user.propertyDetails.flatmates.length > 0 && (
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> Meet the Flatmates
                    </h4>
                    <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                         {/* Include the Host in the list */}
                        <div className="flex flex-col items-center min-w-[70px] relative">
                            <div className="w-14 h-14 rounded-full p-0.5 bg-indigo-500 mb-1">
                                <img src={user.images[0]} alt={user.name} className="w-full h-full rounded-full object-cover border-2 border-white" />
                            </div>
                             <div className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold border border-white">HOST</div>
                            <span className="text-xs font-bold text-gray-700 text-center leading-tight truncate w-full">{user.name.split(' ')[0]}</span>
                            <span className="text-[10px] text-gray-500">{user.age} y/o</span>
                        </div>

                        {user.propertyDetails.flatmates.map((mate) => (
                            <div key={mate.id} className="flex flex-col items-center min-w-[70px]">
                            <div className="w-14 h-14 rounded-full p-0.5 bg-gray-200 mb-1">
                                <img src={mate.images[0]} alt={mate.name} className="w-full h-full rounded-full object-cover border-2 border-white" />
                            </div>
                            <span className="text-xs font-bold text-gray-700 text-center leading-tight truncate w-full">{mate.name.split(' ')[0]}</span>
                            <span className="text-[10px] text-gray-500">{mate.age} • {mate.occupation}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Financials Breakdown Table */}
             {user.type === UserType.PROVIDER && user.propertyDetails && (
                 <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-3">
                         <h4 className="text-xs font-bold text-gray-400 uppercase flex items-center gap-1">
                            <Banknote className="w-3.5 h-3.5" /> Monthly Breakdown
                        </h4>
                        {!rentAnalysis ? (
                            <button 
                                onClick={checkRent}
                                disabled={analyzingRent}
                                className="text-[10px] font-bold text-indigo-600 flex items-center gap-1 hover:bg-indigo-50 px-2 py-1 rounded transition-colors"
                            >
                                {analyzingRent ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                                AI Price Check
                            </button>
                        ) : (
                            <span className={`text-[10px] font-bold px-2 py-1 rounded ${
                                rentAnalysis.verdict.includes('Great') ? 'bg-green-100 text-green-700' : 
                                rentAnalysis.verdict.includes('Premium') ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                                {rentAnalysis.verdict}
                            </span>
                        )}
                    </div>

                    {rentAnalysis && (
                        <div className="mb-3 p-2 bg-indigo-50 rounded-lg border border-indigo-100">
                           <p className="text-xs text-indigo-800 font-medium">
                              "{rentAnalysis.explanation}"
                           </p>
                        </div>
                    )}
                    
                    <div className="space-y-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Base Rent</span>
                            <span className="font-bold text-gray-800">₹{user.budgetOrRent.toLocaleString()}</span>
                        </div>
                        {user.propertyDetails.maintenance ? (
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>Maintenance</span>
                                <span>+ ₹{user.propertyDetails.maintenance.toLocaleString()}</span>
                            </div>
                        ) : null}
                         {user.propertyDetails.expenseBreakdown && (
                             <>
                                {Object.entries(user.propertyDetails.expenseBreakdown).map(([key, value]) => {
                                    if (value === 0) return null;
                                    return (
                                        <div key={key} className="flex justify-between text-xs text-gray-500 capitalize">
                                            <span>{key}</span>
                                            <span>+ ₹{value.toLocaleString()}</span>
                                        </div>
                                    );
                                })}
                             </>
                         )}
                         <div className="border-t border-gray-200 my-2 pt-2 flex justify-between items-center">
                             <span className="text-xs font-bold text-gray-700 uppercase">Total Est. Monthly</span>
                             <span className="text-lg font-extrabold text-indigo-600">₹{calculateTotalMonthly().toLocaleString()}</span>
                         </div>
                    </div>
                    
                    {user.propertyDetails.deposit > 0 && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                            <Info className="w-3 h-3" />
                            <span>Security Deposit: <strong>₹{user.propertyDetails.deposit.toLocaleString()}</strong> (Refundable)</span>
                        </div>
                    )}
                </div>
            )}

            {/* University / Commute Section */}
            {user.type === UserType.PROVIDER && user.propertyDetails && user.propertyDetails.nearbyUniversities.length > 0 && (
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5" /> Nearby Colleges
                    </h4>
                    <div className="space-y-3">
                        {user.propertyDetails.nearbyUniversities.map((uni, idx) => (
                            <div key={idx} className="flex justify-between items-center pb-2 border-b border-gray-50 last:border-0 last:pb-0">
                                <span className="text-sm font-semibold text-gray-700">{uni.name}</span>
                                <div className="text-right">
                                    <span className="block text-xs font-bold text-indigo-600">{uni.time} {uni.transport}</span>
                                    <span className="block text-[10px] text-gray-400">{uni.distance} away</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

             {/* Map / Location Preview */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                 <div className="flex justify-between items-center mb-3">
                     <h4 className="text-xs font-bold text-gray-400 uppercase">Location</h4>
                     <button onClick={openMaps} className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                        View on Map <ExternalLink className="w-3 h-3" />
                     </button>
                 </div>
                 <div className="w-full h-32 bg-gray-100 rounded-lg overflow-hidden relative group cursor-pointer" onClick={openMaps}>
                     {/* Pseudo-map visual */}
                     <div className="absolute inset-0 bg-blue-50 opacity-50 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>
                     <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        <MapPin className="w-8 h-8 text-red-500 drop-shadow-lg" />
                     </div>
                     <div className="absolute bottom-2 left-2 bg-white/90 px-2 py-1 rounded text-[10px] font-medium shadow-sm">
                        {distance} km from you
                     </div>
                 </div>
            </div>

            {/* Habits & Bio */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase">About {user.name.split(' ')[0]}</h4>
                    {user.religion && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-purple-50 text-purple-700 font-semibold border border-purple-100">
                           {user.religion}
                        </span>
                    )}
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                    {habitTags.map(habit => (
                    <span key={habit.id} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100">
                        {habit.icon} {habit.label}
                    </span>
                    ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                    {user.bio}
                </p>
                {user.type === UserType.PROVIDER && user.propertyDetails && (
                     <p className="text-gray-600 text-sm leading-relaxed mt-2 pt-2 border-t border-gray-100">
                        {user.propertyDetails.description}
                     </p>
                )}
            </div>

        </div>
      </div>
    </motion.div>
  );
};

export default SwipeCard;
