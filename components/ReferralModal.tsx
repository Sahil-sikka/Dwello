
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gift, Share2, Copy, Check, Users } from 'lucide-react';
import { User } from '../types';

interface ReferralModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ReferralModal: React.FC<ReferralModalProps> = ({ user, isOpen, onClose, onSuccess }) => {
  const [copied, setCopied] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const referralCode = user.referralCode || `DWE-${user.name.split(' ')[0].toUpperCase()}`;
  const shareUrl = `https://dwello.app/join?ref=${referralCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join me on Dwello!',
          text: `Find your perfect flatmate on Dwello. Use my code ${referralCode} for 7 days free Premium!`,
          url: shareUrl,
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      handleCopy();
    }
  };

  const handleSimulateReferral = () => {
      setSimulating(true);
      setTimeout(() => {
          setSimulating(false);
          onSuccess();
          onClose();
      }, 1500);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-3xl w-full max-w-sm overflow-hidden relative shadow-2xl"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.2)_0%,transparent_70%)] animate-pulse"></div>
             <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border-2 border-white/50 shadow-xl mx-auto mb-4">
                <Gift className="w-8 h-8 text-white" />
             </div>
             <h2 className="text-2xl font-extrabold text-white mb-2">Invite Friends</h2>
             <p className="text-indigo-100 text-sm">Give 7 days Premium, Get 7 days Premium.</p>
             
             <button 
                onClick={onClose}
                className="absolute top-4 right-4 bg-black/20 text-white p-1 rounded-full hover:bg-black/40 transition-colors"
             >
                <X className="w-5 h-5" />
             </button>
          </div>

          <div className="p-6">
            
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-6 text-center">
                <p className="text-xs text-gray-500 font-bold uppercase mb-2">Your Unique Code</p>
                <div className="flex items-center justify-center gap-3 bg-white border border-gray-200 rounded-lg p-3 shadow-sm">
                    <span className="text-xl font-mono font-bold text-gray-800 tracking-wider">{referralCode}</span>
                    <button onClick={handleCopy} className="text-indigo-600 hover:text-indigo-800 transition-colors">
                        {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            <div className="space-y-3">
                <button 
                    onClick={handleShare}
                    className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                >
                    <Share2 className="w-5 h-5" /> Share Link
                </button>
                
                {/* Simulation Button for Demo */}
                <button 
                    onClick={handleSimulateReferral}
                    disabled={simulating}
                    className="w-full py-3.5 bg-white border border-indigo-100 text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
                >
                    {simulating ? (
                        <span>Processing...</span>
                    ) : (
                        <>
                            <Users className="w-5 h-5" /> Simulate Friend Signup (Test)
                        </>
                    )}
                </button>
                <p className="text-[10px] text-center text-gray-400 mt-2">
                    (Use the simulation button to verify the premium reward instantly)
                </p>
            </div>

          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ReferralModal;