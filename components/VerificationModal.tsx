import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CheckCircle2, XCircle, X, Loader2, ShieldCheck } from 'lucide-react';
import { verifyUserIdentity } from '../services/geminiService';
import { User } from '../types';

interface VerificationModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onVerified: () => void;
}

type VerificationState = 'intro' | 'camera' | 'analyzing' | 'success' | 'failure';

const VerificationModal: React.FC<VerificationModalProps> = ({ user, isOpen, onClose, onVerified }) => {
  const [state, setState] = useState<VerificationState>('intro');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Reset state when opened
  useEffect(() => {
    if (isOpen) setState('intro');
    else stopCamera();
  }, [isOpen]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } } 
      });
      setStream(mediaStream);
      setState('camera');
      // Small delay to ensure video element is mounted before assigning stream
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err) {
      console.error("Camera error:", err);
      setErrorMsg("Could not access camera. Please check permissions.");
      setState('failure');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const captureAndVerify = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (context) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const selfieBase64 = canvas.toDataURL('image/jpeg', 0.8);
      
      setState('analyzing');
      stopCamera(); // Stop camera while analyzing

      // Use the first profile image for comparison
      const profileImage = user.images[0];
      
      const result = await verifyUserIdentity(profileImage, selfieBase64);

      if (result.verified) {
        setState('success');
        setTimeout(() => {
            onVerified();
        }, 2000);
      } else {
        setErrorMsg(result.reason || "Verification failed. Please try again.");
        setState('failure');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-3xl w-full max-w-md overflow-hidden relative shadow-2xl"
        >
          {/* Header */}
          <div className="p-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-bold text-lg flex items-center gap-2 text-gray-800">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                ID Verification
            </h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 text-center min-h-[400px] flex flex-col justify-center items-center">
            
            {state === 'intro' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto">
                   <Camera className="w-10 h-10 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Get Verified</h2>
                  <p className="text-gray-500 text-sm max-w-xs mx-auto">
                    We'll match a quick selfie with your profile picture to confirm it's really you. This helps keep our community safe.
                  </p>
                </div>
                <button 
                  onClick={startCamera}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200"
                >
                  Start Verification
                </button>
              </div>
            )}

            {state === 'camera' && (
              <div className="w-full h-full flex flex-col items-center">
                <div className="relative w-full aspect-square bg-black rounded-2xl overflow-hidden mb-6 shadow-inner">
                   <video 
                     ref={videoRef} 
                     autoPlay 
                     playsInline 
                     className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
                   />
                   <div className="absolute inset-0 border-4 border-indigo-500/30 rounded-2xl pointer-events-none"></div>
                   <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
                      <div className="w-48 h-64 border-2 border-white/50 border-dashed rounded-[50%]"></div>
                   </div>
                </div>
                <canvas ref={canvasRef} className="hidden" />
                <button 
                  onClick={captureAndVerify}
                  className="w-16 h-16 bg-white border-4 border-indigo-600 rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-lg"
                >
                    <div className="w-12 h-12 bg-indigo-600 rounded-full"></div>
                </button>
                <p className="mt-4 text-sm text-gray-500 font-medium">Position your face in the oval</p>
              </div>
            )}

            {state === 'analyzing' && (
              <div className="flex flex-col items-center gap-6">
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ShieldCheck className="w-8 h-8 text-indigo-600 animate-pulse" />
                  </div>
                </div>
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Verifying...</h3>
                    <p className="text-gray-500 mt-2">Checking your biometrics</p>
                </div>
              </div>
            )}

            {state === 'success' && (
              <div className="flex flex-col items-center gap-6 animate-in zoom-in duration-300">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <div>
                    <h3 className="text-2xl font-bold text-gray-800">You're Verified!</h3>
                    <p className="text-gray-500 mt-2">Your profile now has the blue badge.</p>
                </div>
                <button 
                  onClick={onClose}
                  className="w-full py-3 bg-gray-900 text-white font-bold rounded-xl mt-4"
                >
                  Awesome
                </button>
              </div>
            )}

            {state === 'failure' && (
              <div className="flex flex-col items-center gap-6 animate-in shake duration-300">
                <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center text-red-500">
                  <XCircle className="w-12 h-12" />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Verification Failed</h3>
                    <p className="text-red-500 mt-2 text-sm px-4 bg-red-50 py-2 rounded-lg border border-red-100">
                        {errorMsg}
                    </p>
                </div>
                <div className="flex flex-col w-full gap-3 mt-4">
                    <button 
                      onClick={startCamera}
                      className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl"
                    >
                      Try Again
                    </button>
                    <button 
                      onClick={onClose}
                      className="w-full py-3 text-gray-500 font-bold"
                    >
                      Cancel
                    </button>
                </div>
              </div>
            )}

          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default VerificationModal;
