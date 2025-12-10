
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Tag, User as UserIcon } from 'lucide-react';
import Logo from './Logo';
import { User, UserType } from '../types';
import { storageService } from '../services/storageService';
import { CURRENT_USER as DEFAULT_USER } from '../constants';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      
      let userToLogin: User;

      if (isSignUp) {
          // Create new user object
          userToLogin = {
              ...DEFAULT_USER,
              id: `user_${Date.now()}`,
              name: name || 'New User',
              isPremium: !!(referralCode && referralCode.length > 3), // Bonus for referral
              profileCompletion: 20, // Low completion initially
              referralCode: `DWE${Math.floor(Math.random() * 1000)}`,
          };
      } else {
          // Retrieve existing or use default for demo
          const stored = storageService.getUser();
          userToLogin = stored || DEFAULT_USER;
      }
      
      onLogin(userToLogin);
    }, 1500);
  };

  return (
    <div className="h-full bg-white relative overflow-y-auto no-scrollbar">
      <div className="min-h-full flex flex-col items-center justify-center px-6 py-10">
        
        {/* Background decorations */}
        <div className="absolute top-[-10%] right-[-20%] w-64 h-64 bg-indigo-100 rounded-full blur-3xl opacity-60 pointer-events-none"></div>
        <div className="absolute bottom-[-10%] left-[-20%] w-64 h-64 bg-purple-100 rounded-full blur-3xl opacity-60 pointer-events-none"></div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-sm z-10"
        >
          <div className="flex justify-center mb-6">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="drop-shadow-2xl"
            >
               <Logo className="w-28 h-28" />
            </motion.div>
          </div>

          <div className="text-center mb-10">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">Dwello</h1>
            <p className="text-gray-500">Find your vibe, your tribe, and your new home.</p>
          </div>

          <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
             <button 
               onClick={() => setIsSignUp(false)}
               className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${!isSignUp ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500'}`}
             >
                Sign In
             </button>
             <button 
               onClick={() => setIsSignUp(true)}
               className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${isSignUp ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500'}`}
             >
                Create Account
             </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              {isSignUp && (
                  <div className="relative animate-in fade-in slide-in-from-top-2">
                    <UserIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition-all font-medium text-gray-700 placeholder-gray-400"
                    required={isSignUp}
                    />
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition-all font-medium text-gray-700 placeholder-gray-400"
                  required
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition-all font-medium text-gray-700 placeholder-gray-400"
                  required
                />
              </div>
              
              {/* Referral Code Input */}
              {isSignUp && (
                <div className="relative animate-in fade-in slide-in-from-top-2">
                    <Tag className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                    type="text"
                    placeholder="Referral Code (Optional)"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-xl outline-none transition-all font-medium text-gray-700 placeholder-gray-400"
                    />
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button type="button" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-gray-800 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                 <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isSignUp ? 'Create Account' : 'Sign In'} <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <button className="flex items-center justify-center px-4 py-3 border border-gray-200 rounded-xl shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.47 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Google
              </button>
              <button className="flex items-center justify-center px-4 py-3 border border-gray-200 rounded-xl shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                 <span className="text-xl mr-2"></span> Apple
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;