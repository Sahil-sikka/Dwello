
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Check, ChevronRight, ChevronLeft, Building2, UserCircle, FileText, CheckCircle2, Lightbulb, Plus, Trash2, Wand2, ShieldCheck, Users, DollarSign, MapPin, Loader2, Navigation } from 'lucide-react';
import { User, UserType, Gender } from '../types';
import { generateSmartBio } from '../services/geminiService';
import { getCurrentLocation, searchAddress } from '../services/locationService';

interface ProfileEditModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedUser: User) => void;
}

const STEPS = [
  { id: 'basics', label: 'Basics', icon: <UserCircle className="w-5 h-5"/> },
  { id: 'docs', label: 'ID Proofs', icon: <FileText className="w-5 h-5"/> },
  { id: 'property', label: 'Flat Details', icon: <Building2 className="w-5 h-5"/> }, // Only if Provider
];

const ProfileEditModal: React.FC<ProfileEditModalProps> = ({ user, isOpen, onClose, onSave }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<User>(user);
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  
  // Property Form State
  const [propertyData, setPropertyData] = useState(user.propertyDetails || {
    title: '',
    bhk: '2BHK',
    roomType: 'Private Room',
    bathType: 'Shared',
    furnishedStatus: 'Semi-Furnished',
    deposit: 0,
    maintenance: 0,
    billsIncluded: false,
    nearbyUniversities: [],
    amenities: [],
    moveInDate: '',
    description: '',
    images: [],
    guestPolicy: 'Allowed',
    expenseBreakdown: {
      electricity: 0,
      water: 0,
      maid: 0,
      cook: 0,
      wifi: 0,
      gas: 0
    }
  });

  const [docs, setDocs] = useState({
    aadhar: null as File | null,
    collegeId: null as File | null
  });

  const availableSteps = formData.type === UserType.SEEKER 
    ? STEPS.filter(s => s.id !== 'property') 
    : STEPS;

  useEffect(() => {
    setFormData(user);
    if (user.propertyDetails) {
        setPropertyData(user.propertyDetails);
    }
  }, [user]);

  useEffect(() => {
    if (currentStep >= availableSteps.length) {
      setCurrentStep(availableSteps.length - 1);
    }
  }, [formData.type, availableSteps.length, currentStep]);

  const handleInputChange = (field: keyof User, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleUseCurrentLocation = async () => {
    setIsLocating(true);
    try {
        const coords = await getCurrentLocation();
        // Update coordinates
        setFormData(prev => ({
            ...prev,
            coordinates: coords
        }));
        
        // Reverse geocode specifically for display (using a simple workaround or calling API again if needed)
        // For now, we'll try to find the address name via the search API using lat/lng (reverse geocoding simulation)
        // Or just leave the text field for user to confirm area name. 
        // Let's autofill a generic text or let user type.
        // Actually, let's fetch the address name for better UX.
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}`);
            const data = await res.json();
            if (data && data.display_name) {
                // Shorten address for UI
                const shortAddr = data.display_name.split(',').slice(0, 3).join(',');
                handleInputChange('location', shortAddr);
            }
        } catch (e) {
            handleInputChange('location', `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`);
        }

    } catch (error) {
        alert("Could not detect location. Please enable GPS permissions.");
    } finally {
        setIsLocating(false);
    }
  };

  const handleLocationBlur = async () => {
      // If user typed a location but coordinates haven't matched yet
      if (formData.location && formData.location.length > 3) {
          const result = await searchAddress(formData.location);
          if (result) {
              setFormData(prev => ({
                  ...prev,
                  coordinates: { lat: result.lat, lng: result.lng }
              }));
          }
      }
  };

  const toggleLookingForGender = (gender: Gender) => {
    setFormData(prev => {
        const current = prev.lookingForGender || [];
        if (gender === 'Any') {
            return { ...prev, lookingForGender: ['Any'] };
        }
        
        let updated = [];
        if (current.includes('Any')) {
            updated = [gender]; // Overwrite Any if specific selected
        } else if (current.includes(gender)) {
            updated = current.filter(g => g !== gender);
        } else {
            updated = [...current, gender];
        }
        
        // If empty, default to Any
        if (updated.length === 0) updated = ['Any'];

        return { ...prev, lookingForGender: updated };
    });
  };

  const handlePropertyChange = (field: string, value: any) => {
    setPropertyData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleExpenseChange = (key: string, value: number) => {
    setPropertyData(prev => ({
       ...prev,
       expenseBreakdown: {
         ...prev.expenseBreakdown,
         [key]: value
       }
    }));
  };

  const handleNext = () => {
    if (currentStep < availableSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleSave();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  const handleAiBio = async () => {
    if (formData.bio.length < 5 && formData.name.length < 2) return;
    setIsGeneratingBio(true);
    const newBio = await generateSmartBio(formData, formData.bio);
    setFormData(prev => ({ ...prev, bio: newBio }));
    setIsGeneratingBio(false);
  };

  // Dynamic Score Calculation
  const getProfileStrength = () => {
      let score = 0;
      const tips: string[] = [];

      // 1. Basic Info (Max 30)
      if (formData.name) score += 5;
      if (formData.age) score += 5;
      if (formData.occupation) score += 5;
      if (formData.gender) score += 5;
      if (formData.images.length >= 1) score += 5;
      if (formData.images.length >= 3) {
          score += 5;
      } else {
          tips.push(`Add ${3 - formData.images.length} more photo(s) to boost visibility.`);
      }

      // 2. Preferences (Max 10)
      if (formData.lookingForGender && formData.lookingForGender.length > 0) {
          score += 10;
      } else {
          tips.push("Set your roommate gender preference.");
      }

      // 3. Bio Quality (Max 20)
      if (formData.bio.length > 10) {
          score += 10;
      } else {
          tips.push("Write a bio to tell people who you are.");
      }
      if (formData.bio.length > 50) {
          score += 10;
      } else if (formData.bio.length > 10) {
          tips.push("Make your bio longer (50+ chars) for better matches.");
      }

      // 4. Verification (Max 30)
      if (docs.aadhar || formData.documents.isVerified) {
          score += 20;
      } else {
          tips.push("Upload Government ID to get the Verified Badge (+20%).");
      }
      if (docs.collegeId) {
          score += 10;
      } else if (!docs.aadhar && !formData.documents.isVerified) {
           tips.push("Upload College/Work ID for extra trust (+10%).");
      }

      // 5. Provider/Seeker Specifics (Max 10)
      if (formData.type === UserType.PROVIDER) {
          if (propertyData.title && propertyData.description) {
              score += 5;
          } else {
              tips.push("Add a catchy title and description for your flat.");
          }
          if (propertyData.amenities.length >= 3) {
              score += 5;
          } else {
              tips.push("Select at least 3 amenities to attract tenants.");
          }
      } else {
          score += 10; 
      }

      return { score: Math.min(100, score), tips };
  };

  const { score, tips } = getProfileStrength();

  const handleSave = async () => {
    // Ensure we have coordinates for the location before saving
    let finalCoords = formData.coordinates;
    if (formData.location && (!finalCoords || (finalCoords.lat === 0 && finalCoords.lng === 0))) {
        const result = await searchAddress(formData.location);
        if (result) {
            finalCoords = { lat: result.lat, lng: result.lng };
        }
    }

    const finalUser = {
      ...formData,
      coordinates: finalCoords,
      profileCompletion: score,
      propertyDetails: formData.type === UserType.PROVIDER ? propertyData as any : undefined,
      documents: {
        ...formData.documents,
        isVerified: (docs.aadhar || formData.documents.isVerified) ? true : false
      }
    };
    
    onSave(finalUser);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Edit Profile</h2>
              <p className="text-gray-500 text-sm">Step {currentStep + 1} of {availableSteps.length}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full text-gray-500 transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-gray-200">
            <motion.div 
              className="h-full bg-indigo-600"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / availableSteps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {/* Dynamic Tips Widget */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 mx-6 mt-6 rounded-xl flex items-start gap-3 border border-indigo-100">
             <div className="p-2 bg-white rounded-full shadow-sm shrink-0">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
             </div>
             <div className="flex-1 w-full">
                <div className="flex justify-between items-center mb-1">
                   <h4 className="font-bold text-indigo-900 text-sm">Profile Strength: <span className="text-indigo-600">{score}%</span></h4>
                </div>
                <div className="w-full h-2 bg-white rounded-full mb-2 overflow-hidden border border-indigo-100">
                   <div 
                     className={`h-full rounded-full transition-all duration-500 ${score < 50 ? 'bg-orange-500' : score < 80 ? 'bg-yellow-500' : 'bg-green-500'}`} 
                     style={{ width: `${score}%` }}
                   ></div>
                </div>
                {tips.length > 0 ? (
                   <p className="text-xs text-indigo-800 font-medium flex items-center gap-1 animate-pulse">
                      💡 Tip: {tips[0]}
                   </p>
                ) : (
                    <p className="text-xs text-green-700 font-bold flex items-center gap-1">
                       🎉 Perfect! Your profile is looking great.
                    </p>
                )}
             </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-8 pt-4">
            
            {/* Step 1: Basics */}
            {availableSteps[currentStep].id === 'basics' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Age</label>
                    <input 
                      type="number" 
                      value={formData.age}
                      onChange={(e) => handleInputChange('age', parseInt(e.target.value))}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Occupation</label>
                    <input 
                      type="text" 
                      value={formData.occupation}
                      onChange={(e) => handleInputChange('occupation', e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                   <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Location</label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input 
                            type="text" 
                            value={formData.location}
                            onChange={(e) => handleInputChange('location', e.target.value)}
                            onBlur={handleLocationBlur}
                            placeholder="e.g. Indiranagar, Bangalore"
                            className="w-full pl-9 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                        <button 
                            onClick={handleUseCurrentLocation}
                            disabled={isLocating}
                            className="p-3 bg-gray-100 hover:bg-gray-200 text-indigo-600 rounded-xl transition-colors"
                            title="Use Current Location"
                        >
                            {isLocating ? <Loader2 className="w-5 h-5 animate-spin"/> : <Navigation className="w-5 h-5" />}
                        </button>
                    </div>
                    {formData.coordinates.lat !== 0 && (
                        <p className="text-[10px] text-green-600 mt-1 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3"/> GPS Coordinates Set
                        </p>
                    )}
                  </div>
                </div>
                
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Religion</label>
                        <select 
                        value={formData.religion || 'Any'}
                        onChange={(e) => handleInputChange('religion', e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                        >
                        {['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Other', 'Prefer not to say'].map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">{formData.type === UserType.SEEKER ? 'Budget (Max)' : 'Rent (Monthly)'}</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">₹</span>
                            <input 
                            type="number" 
                            value={formData.budgetOrRent}
                            onChange={(e) => handleInputChange('budgetOrRent', parseInt(e.target.value))}
                            className="w-full pl-8 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                    </div>
                 </div>

                {/* Gender Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">My Gender</label>
                        <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
                             {(['Male', 'Female', 'Non-Binary'] as Gender[]).map(g => (
                                 <button
                                     key={g}
                                     onClick={() => handleInputChange('gender', g)}
                                     className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${formData.gender === g ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                                 >
                                     {g}
                                 </button>
                             ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                             <Users className="w-4 h-4" /> Looking For
                        </label>
                        <div className="flex flex-wrap gap-2">
                             {(['Male', 'Female', 'Any'] as Gender[]).map(g => (
                                 <button
                                     key={g}
                                     onClick={() => toggleLookingForGender(g)}
                                     className={`px-4 py-2 rounded-lg text-sm font-bold border transition-all ${
                                         (formData.lookingForGender?.includes(g) || (g === 'Any' && (!formData.lookingForGender || formData.lookingForGender.length === 0))) 
                                         ? 'bg-purple-600 text-white border-purple-600' 
                                         : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                                     }`}
                                 >
                                     {g}
                                 </button>
                             ))}
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">Select multiple if flexible.</p>
                    </div>
                </div>
                
                {/* Profile Photos Section */}
                <div>
                   <label className="block text-sm font-bold text-gray-700 mb-2">Profile Photos</label>
                   <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                     {formData.images.map((img, idx) => (
                        <div key={idx} className="relative group shrink-0">
                            <img src={img} className="w-24 h-32 object-cover rounded-xl border border-gray-200 shadow-sm" alt={`Profile ${idx}`} />
                            <button 
                                onClick={() => handleInputChange('images', formData.images.filter((_, i) => i !== idx))}
                                className="absolute top-1 right-1 bg-white/90 p-1 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-white"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                     ))}
                     <button 
                        onClick={() => {
                            const newImg = `https://picsum.photos/400/600?random=${Date.now()}`;
                            handleInputChange('images', [...formData.images, newImg]);
                        }}
                        className="w-24 h-32 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:bg-gray-50 hover:border-indigo-400 hover:text-indigo-500 transition-colors shrink-0 bg-gray-50"
                     >
                        <Plus className="w-8 h-8 mb-1" />
                        <span className="text-[10px] font-bold">Add Photo</span>
                     </button>
                   </div>
                   <p className="text-xs text-gray-500 mt-1">Add at least 3 photos to improve your match rate.</p>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-bold text-gray-700">Bio</label>
                        <button 
                            onClick={handleAiBio}
                            disabled={isGeneratingBio}
                            className="text-xs flex items-center gap-1 text-indigo-600 font-bold bg-indigo-50 px-2 py-1 rounded-full hover:bg-indigo-100 transition-colors"
                        >
                            {isGeneratingBio ? (
                                <span className="animate-pulse">Thinking...</span>
                            ) : (
                                <>
                                    <Wand2 className="w-3 h-3" /> AI Rewrite
                                </>
                            )}
                        </button>
                    </div>
                    <textarea 
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      rows={4}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none transition-all"
                      placeholder="Tell us about your habits, hobbies, and what you're looking for..."
                    />
                </div>
              </div>
            )}

            {/* Step 2: Docs */}
            {availableSteps[currentStep].id === 'docs' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                    <p className="text-sm text-gray-600 mb-4 bg-blue-50 p-4 rounded-xl border border-blue-100">
                        <ShieldCheck className="w-4 h-4 inline mr-2 text-blue-600" />
                        We don't share your ID details with anyone. They are only used for verification.
                    </p>

                    <div className="grid grid-cols-1 gap-4">
                         {/* Aadhar Upload */}
                         <div className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-colors ${docs.aadhar ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'}`}>
                            {docs.aadhar ? (
                                <>
                                    <CheckCircle2 className="w-10 h-10 text-green-500 mb-2" />
                                    <span className="font-bold text-green-700">{docs.aadhar.name}</span>
                                    <button onClick={() => setDocs(p => ({...p, aadhar: null}))} className="text-xs text-red-500 mt-2 hover:underline">Remove</button>
                                </>
                            ) : (
                                <>
                                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-3">
                                        <FileText className="w-6 h-6 text-indigo-600" />
                                    </div>
                                    <h4 className="font-bold text-gray-800">Upload Aadhar Card</h4>
                                    <p className="text-xs text-gray-500 mb-4">Front side only (JPG/PNG)</p>
                                    <input 
                                        type="file" 
                                        id="aadhar" 
                                        className="hidden" 
                                        onChange={(e) => e.target.files && setDocs(p => ({...p, aadhar: e.target.files![0]}))}
                                        accept="image/*"
                                    />
                                    <label htmlFor="aadhar" className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold cursor-pointer hover:bg-gray-50 shadow-sm">
                                        Choose File
                                    </label>
                                </>
                            )}
                         </div>

                         {/* College ID Upload */}
                         <div className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-colors ${docs.collegeId ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'}`}>
                            {docs.collegeId ? (
                                <>
                                    <CheckCircle2 className="w-10 h-10 text-green-500 mb-2" />
                                    <span className="font-bold text-green-700">{docs.collegeId.name}</span>
                                    <button onClick={() => setDocs(p => ({...p, collegeId: null}))} className="text-xs text-red-500 mt-2 hover:underline">Remove</button>
                                </>
                            ) : (
                                <>
                                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                                        <UserCircle className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <h4 className="font-bold text-gray-800">College / Work ID</h4>
                                    <p className="text-xs text-gray-500 mb-4">For student/employee verification</p>
                                    <input 
                                        type="file" 
                                        id="collegeId" 
                                        className="hidden" 
                                        onChange={(e) => e.target.files && setDocs(p => ({...p, collegeId: e.target.files![0]}))}
                                        accept="image/*"
                                    />
                                    <label htmlFor="collegeId" className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold cursor-pointer hover:bg-gray-50 shadow-sm">
                                        Choose File
                                    </label>
                                </>
                            )}
                         </div>
                    </div>
                </div>
            )}

            {/* Step 3: Property Details */}
            {availableSteps[currentStep].id === 'property' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Listing Title</label>
                        <input 
                            type="text" 
                            value={propertyData.title}
                            onChange={(e) => handlePropertyChange('title', e.target.value)}
                            placeholder="e.g. Sunny 2BHK in Indiranagar"
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Type</label>
                            <select 
                                value={propertyData.bhk} 
                                onChange={(e) => handlePropertyChange('bhk', e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl bg-white"
                            >
                                {['1BHK', '2BHK', '3BHK', '4BHK+'].map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Room</label>
                            <select 
                                value={propertyData.roomType} 
                                onChange={(e) => handlePropertyChange('roomType', e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl bg-white"
                            >
                                {['Private Room', 'Shared Room', 'Entire Flat'].map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Bath Type</label>
                            <select 
                                value={propertyData.bathType} 
                                onChange={(e) => handlePropertyChange('bathType', e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl bg-white"
                            >
                                {['Ensuite', 'Shared'].map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Furnishing</label>
                            <select 
                                value={propertyData.furnishedStatus} 
                                onChange={(e) => handlePropertyChange('furnishedStatus', e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl bg-white"
                            >
                                {['Fully Furnished', 'Semi-Furnished', 'Unfurnished'].map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Deposit (₹)</label>
                            <input 
                                type="number" 
                                value={propertyData.deposit}
                                onChange={(e) => handlePropertyChange('deposit', parseInt(e.target.value))}
                                className="w-full p-3 border border-gray-300 rounded-xl outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Maintenance (₹)</label>
                            <input 
                                type="number" 
                                value={propertyData.maintenance || ''}
                                onChange={(e) => handlePropertyChange('maintenance', parseInt(e.target.value))}
                                placeholder="0"
                                className="w-full p-3 border border-gray-300 rounded-xl outline-none"
                            />
                        </div>
                    </div>

                    {/* Recurring Expenses Breakdown */}
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                             <DollarSign className="w-4 h-4"/> Recurring Expenses (Approx Monthly)
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                             <div>
                                <label className="text-xs font-semibold text-gray-500 mb-1 block">Electricity</label>
                                <input type="number" placeholder="0" value={propertyData.expenseBreakdown?.electricity || ''} onChange={(e) => handleExpenseChange('electricity', parseInt(e.target.value))} className="w-full p-2 border border-gray-200 rounded-lg text-sm outline-none" />
                             </div>
                             <div>
                                <label className="text-xs font-semibold text-gray-500 mb-1 block">Water</label>
                                <input type="number" placeholder="0" value={propertyData.expenseBreakdown?.water || ''} onChange={(e) => handleExpenseChange('water', parseInt(e.target.value))} className="w-full p-2 border border-gray-200 rounded-lg text-sm outline-none" />
                             </div>
                             <div>
                                <label className="text-xs font-semibold text-gray-500 mb-1 block">Maid</label>
                                <input type="number" placeholder="0" value={propertyData.expenseBreakdown?.maid || ''} onChange={(e) => handleExpenseChange('maid', parseInt(e.target.value))} className="w-full p-2 border border-gray-200 rounded-lg text-sm outline-none" />
                             </div>
                             <div>
                                <label className="text-xs font-semibold text-gray-500 mb-1 block">Cook</label>
                                <input type="number" placeholder="0" value={propertyData.expenseBreakdown?.cook || ''} onChange={(e) => handleExpenseChange('cook', parseInt(e.target.value))} className="w-full p-2 border border-gray-200 rounded-lg text-sm outline-none" />
                             </div>
                             <div>
                                <label className="text-xs font-semibold text-gray-500 mb-1 block">WiFi</label>
                                <input type="number" placeholder="0" value={propertyData.expenseBreakdown?.wifi || ''} onChange={(e) => handleExpenseChange('wifi', parseInt(e.target.value))} className="w-full p-2 border border-gray-200 rounded-lg text-sm outline-none" />
                             </div>
                             <div>
                                <label className="text-xs font-semibold text-gray-500 mb-1 block">Gas</label>
                                <input type="number" placeholder="0" value={propertyData.expenseBreakdown?.gas || ''} onChange={(e) => handleExpenseChange('gas', parseInt(e.target.value))} className="w-full p-2 border border-gray-200 rounded-lg text-sm outline-none" />
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div 
                            onClick={() => handlePropertyChange('billsIncluded', !propertyData.billsIncluded)}
                            className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                        >
                            <span className="font-bold text-gray-700 text-sm">Utility Bills Included in Rent</span>
                            <div className={`w-12 h-7 rounded-full p-1 transition-colors ${propertyData.billsIncluded ? 'bg-green-500' : 'bg-gray-300'}`}>
                                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform ${propertyData.billsIncluded ? 'translate-x-5' : 'translate-x-0'}`} />
                            </div>
                        </div>

                        <div>
                             <label className="block text-sm font-bold text-gray-700 mb-2">Guest Policy</label>
                             <select 
                                value={propertyData.guestPolicy || 'Allowed'} 
                                onChange={(e) => handlePropertyChange('guestPolicy', e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-xl bg-white"
                             >
                                {['Allowed', 'Not Allowed', 'Daytime Only', 'With Permission', 'Weekend Only', 'Female Guests Only'].map(o => <option key={o} value={o}>{o}</option>)}
                             </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                        <textarea 
                            value={propertyData.description}
                            onChange={(e) => handlePropertyChange('description', e.target.value)}
                            rows={3}
                            className="w-full p-3 border border-gray-300 rounded-xl outline-none resize-none"
                            placeholder="Details about the flat, society, and rules..."
                        />
                    </div>
                    
                    {/* Simple Amenities Multi-select */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Amenities</label>
                        <div className="flex flex-wrap gap-2">
                            {['WiFi', 'AC', 'TV', 'Fridge', 'Cook', 'Maid', 'Gym', 'Power Backup', 'Geyser', 'Washing Machine', 'Parking', 'Lift', 'Security', 'Balcony'].map(am => (
                                <button
                                    key={am}
                                    onClick={() => {
                                        const newAm = propertyData.amenities.includes(am) 
                                            ? propertyData.amenities.filter((a: string) => a !== am)
                                            : [...propertyData.amenities, am];
                                        handlePropertyChange('amenities', newAm);
                                    }}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${propertyData.amenities.includes(am) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-500 border-gray-200'}`}
                                >
                                    {am}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

          </div>

          {/* Footer Navigation */}
          <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
             <button 
                onClick={handlePrev}
                disabled={currentStep === 0}
                className={`flex items-center gap-1 font-bold text-gray-600 hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors ${currentStep === 0 ? 'opacity-0 pointer-events-none' : ''}`}
             >
                <ChevronLeft className="w-5 h-5" /> Back
             </button>

             <button 
                onClick={handleNext}
                className="bg-indigo-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 flex items-center gap-2 transition-transform active:scale-95"
             >
                {currentStep === availableSteps.length - 1 ? (
                    <>Save Profile <Check className="w-5 h-5" /></>
                ) : (
                    <>Next Step <ChevronRight className="w-5 h-5" /></>
                )}
             </button>
          </div>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ProfileEditModal;
