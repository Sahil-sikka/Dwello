import React from 'react';
import { User } from '../types';
import { MessageCircle, X, BadgeCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MatchModalProps {
  match: User | null;
  onClose: () => void;
  onChat: () => void;
}

const MatchModal: React.FC<MatchModalProps> = ({ match, onClose, onChat }) => {
  if (!match) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      >
        <motion.div 
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-white rounded-3xl w-full max-w-sm p-8 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-500 to-indigo-600/0 opacity-20" />
          
          <div className="relative mb-6">
             <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600 italic transform -rotate-2">
              IT'S A MATCH!
            </h2>
            <p className="text-gray-500 text-sm mt-2">You and {match.name} have similar vibes.</p>
          </div>

          <div className="flex justify-center items-center gap-4 mb-8">
            <div className="relative">
               <img src="https://picsum.photos/200/200?random=100" className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover" alt="You" />
            </div>
            <div className="text-2xl text-gray-300">⚡</div>
            <div className="relative">
               <img src={match.images[0]} className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover" alt={match.name} />
               {match.verified && (
                 <div className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-sm">
                   <BadgeCheck className="w-6 h-6 text-white fill-blue-500" />
                 </div>
               )}
            </div>
          </div>

          <div className="space-y-3">
            <button 
              onClick={onChat}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-200"
            >
              <MessageCircle className="w-5 h-5" /> Send a Message
            </button>
            <button 
              onClick={onClose}
              className="w-full py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-full transition-colors"
            >
              Keep Swiping
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default MatchModal;