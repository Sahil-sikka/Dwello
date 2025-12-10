import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, SlidersHorizontal, Check, MapPin, Users, Heart, Home, Wind, Moon, Coffee, Briefcase, Smile, Utensils } from 'lucide-react';
import { HABITS } from '../constants';
import { Habit } from '../types';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
}

const FilterModal: React.FC<FilterModalProps> = ({ isOpen, onClose, onApply }) => {
  const [priceRange, setPriceRange] = useState([5000, 30000]);
  const [ageRange, setAgeRange] = useState([18, 35]);
  const [maxDistance, setMaxDistance] = useState(15);
  const [roomTypes, setRoomTypes] = useState<string[]>([]);
  const [bhkTypes, setBhkTypes] = useState<string[]>([]);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [habits, setHabits] = useState<string[]>([]);
  const [religion, setReligion] = useState<string>('Any');
  const [cooling, setCooling] = useState<string>('Any'); // AC, Non-AC, Any

  const handleApply = () => {
    onApply({ priceRange, ageRange, maxDistance, roomTypes, bhkTypes, amenities, habits, religion, cooling });
    onClose();
  };

  const toggleRoomType = (type: string) => {
    setRoomTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const toggleBhkType = (type: string) => {
    setBhkTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const toggleAmenity = (am: string) => {
    setAmenities(prev => prev.includes(am) ? prev.filter(a => a !== am) : [...prev, am]);
  };

  const toggleHabit = (hId: string) => {
    setHabits(prev => prev.includes(hId) ? prev.filter(h => h !== hId) : [...prev, hId]);
  };

  const amenityOptions = ['WiFi', 'Gym', 'Pet Friendly', 'Cook', 'Power Backup', 'Attached Balcony'];
  const religionOptions = ['Any', 'Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Other'];

  // Group habits by category
  const groupedHabits = Object.values(HABITS).reduce((acc, habit) => {
    if (!acc[habit.category]) {
      acc[habit.category] = [];
    }
    acc[habit.category].push(habit);
    return acc;
  }, {} as Record<string, Habit[]>);

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'sleep': return <Moon className="w-3 h-3" />;
      case 'food': return <Utensils className="w-3 h-3" />;
      case 'work_study': return <Briefcase className="w-3 h-3" />;
      case 'social_life': return <Users className="w-3 h-3" />;
      case 'wellness': return <Heart className="w-3 h-3" />;
      case 'cleaning': return <Smile className="w-3 h-3" />;
      default: return <Heart className="w-3 h-3" />;
    }
  };

  const formatCategoryName = (cat: string) => {
    return cat.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"
      >
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-full max-w-sm bg-white h-full shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5" /> Filters
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            
            {/* Price Range */}
            <div>
              <h3 className="font-bold text-gray-800 mb-4">Price Range (₹)</h3>
              <div className="flex items-center justify-between mb-4 text-sm font-semibold text-indigo-600">
                 <span>₹{priceRange[0].toLocaleString()}</span>
                 <span>₹{priceRange[1].toLocaleString()}+</span>
              </div>
              <input 
                type="range" 
                min="5000" 
                max="50000" 
                step="1000"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Flat Type (BHK) */}
            <div>
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><Home className="w-4 h-4"/> Flat Size</h3>
              <div className="flex flex-wrap gap-2">
                 {['1BHK', '2BHK', '3BHK', '4BHK+'].map(type => (
                   <button
                     key={type}
                     onClick={() => toggleBhkType(type)}
                     className={`px-4 py-2 rounded-lg text-sm font-bold border transition-colors ${bhkTypes.includes(type) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200'}`}
                   >
                     {type}
                   </button>
                 ))}
              </div>
            </div>

             {/* Cooling Preference */}
             <div>
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><Wind className="w-4 h-4"/> Cooling</h3>
              <div className="flex p-1 bg-gray-100 rounded-xl">
                 {['Any', 'AC', 'Non-AC'].map(type => (
                   <button
                     key={type}
                     onClick={() => setCooling(type)}
                     className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${cooling === type ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                     {type}
                   </button>
                 ))}
              </div>
            </div>

            {/* Room Type */}
            <div>
              <h3 className="font-bold text-gray-800 mb-3">Room Type</h3>
              <div className="space-y-2">
                {['Private Room', 'Shared Room', 'Entire Flat'].map(type => (
                  <label key={type} className="flex items-center gap-3 p-3 border rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${roomTypes.includes(type) ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'}`}>
                       {roomTypes.includes(type) && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" onChange={() => toggleRoomType(type)} checked={roomTypes.includes(type)} />
                    <span className="text-gray-700 font-medium">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Amenities */}
            <div>
              <h3 className="font-bold text-gray-800 mb-3">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {amenityOptions.map(am => (
                  <button
                    key={am}
                    onClick={() => toggleAmenity(am)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${amenities.includes(am) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
                  >
                    {am}
                  </button>
                ))}
              </div>
            </div>

            {/* Religion */}
             <div>
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><Users className="w-4 h-4"/> Religion Preference</h3>
              <select 
                value={religion}
                onChange={(e) => setReligion(e.target.value)}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {religionOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

             {/* Habits */}
             <div>
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Heart className="w-4 h-4"/> Lifestyle & Habits</h3>
              <div className="space-y-4">
                {Object.keys(groupedHabits).map((category) => (
                  <div key={category}>
                     <h4 className="text-xs font-bold text-gray-400 uppercase mb-2 flex items-center gap-1.5">
                       {getCategoryIcon(category)} {formatCategoryName(category)}
                     </h4>
                     <div className="flex flex-wrap gap-2">
                        {groupedHabits[category].map(habit => (
                            <button
                                key={habit.id}
                                onClick={() => toggleHabit(habit.id)}
                                className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors flex items-center gap-1 ${habits.includes(habit.id) ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
                            >
                                <span>{habit.icon}</span> {habit.label}
                            </button>
                        ))}
                     </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Age Range */}
            <div>
              <h3 className="font-bold text-gray-800 mb-4">Age Preference</h3>
              <div className="flex items-center justify-between mb-4 text-sm font-semibold text-indigo-600">
                 <span>{ageRange[0]} y/o</span>
                 <span>{ageRange[1]} y/o</span>
              </div>
              <input 
                type="range" 
                min="18" 
                max="50" 
                step="1"
                value={ageRange[1]}
                onChange={(e) => setAgeRange([ageRange[0], parseInt(e.target.value)])}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
            
             {/* Distance */}
            <div>
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><MapPin className="w-4 h-4"/> Distance</h3>
              <div className="flex items-center justify-between mb-4 text-sm font-semibold text-indigo-600">
                 <span>0 km</span>
                 <span>{maxDistance} km</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="50" 
                step="1"
                value={maxDistance}
                onChange={(e) => setMaxDistance(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-100 bg-white sticky bottom-0 z-10">
            <button 
              onClick={handleApply}
              className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors"
            >
              Show Matches
            </button>
          </div>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default FilterModal;