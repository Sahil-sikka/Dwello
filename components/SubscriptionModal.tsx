
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Crown, RotateCcw, Zap, Heart } from 'lucide-react';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubscribe: () => void;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose, onSubscribe }) => {
  if (!isOpen) return null;

  const features = [
    { icon: <RotateCcw className="w-5 h-5 text-yellow-500" />, text: "Unlimited Rewinds", sub: "Undo your last swipe instantly." },
    { icon: <Zap className="w-5 h-5 text-blue-500" />, text: "Boost Profile", sub: "Get 3x more visibility for 30 mins." },
    { icon: <Heart className="w-5 h-5 text-red-500" />, text: "Unlimited Likes", sub: "Swipe as much as you want." },
    { icon: <Crown className="w-5 h-5 text-purple-500" />, text: "Stand Out", sub: "Premium badge on your profile." },
  ];

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-3xl w-full max-w-sm overflow-hidden relative shadow-2xl"
        >
          {/* Header Image/Gradient */}
          <div className="h-32 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center relative overflow-hidden">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
             <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border-2 border-white/50 shadow-xl">
                <Crown className="w-8 h-8 text-white fill-current" />
             </div>
             <button 
                onClick={onClose}
                className="absolute top-4 right-4 bg-black/20 text-white p-1 rounded-full hover:bg-black/40 transition-colors"
             >
                <X className="w-5 h-5" />
             </button>
          </div>

          <div className="p-6">
            <h2 className="text-2xl font-extrabold text-center text-gray-900 mb-2">Dwello Premium</h2>
            <p className="text-center text-gray-500 text-sm mb-6">Upgrade to unlock powerful features and find your flatmate faster.</p>

            <div className="space-y-4 mb-8">
              {features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 border border-gray-100">
                   <div className="p-2 bg-white rounded-full shadow-sm">{feat.icon}</div>
                   <div>
                      <h4 className="font-bold text-gray-800 text-sm">{feat.text}</h4>
                      <p className="text-xs text-gray-500">{feat.sub}</p>
                   </div>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl border border-indigo-100 mb-6 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-bl-lg">
                    BEST VALUE
                </div>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-wider mb-1">Student Special Offer</p>
                <div className="flex items-baseline justify-center gap-1">
                    <span className="text-3xl font-extrabold text-gray-900">₹99</span>
                    <span className="text-sm text-gray-500">/ month</span>
                </div>
                <p className="text-[10px] text-gray-400 mt-1">Less than the price of a coffee!</p>
            </div>

            <button 
                onClick={onSubscribe}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
            >
                Get Premium Now <Crown className="w-5 h-5 fill-white/20" />
            </button>

            <button 
                onClick={onClose}
                className="w-full py-3 mt-2 text-gray-400 font-bold text-sm hover:text-gray-600 transition-colors"
            >
                No thanks, maybe later
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SubscriptionModal;