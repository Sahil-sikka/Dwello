import React, { useState } from 'react';
import { User } from '../types';
import { ArrowLeft, Send, MoreVertical, Phone, Sparkles, Loader2, BadgeCheck } from 'lucide-react';
import { generateIcebreaker } from '../services/geminiService';
import { CURRENT_USER } from '../constants';

interface ChatInterfaceProps {
  user: User;
  onBack: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user, onBack }) => {
  const [msg, setMsg] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<{text: string, isMe: boolean}[]>([
    { text: "Hey! I saw your flat listing, it looks amazing!", isMe: true },
  ]);

  const handleSend = () => {
    if (!msg.trim()) return;
    setMessages([...messages, { text: msg, isMe: true }]);
    setMsg('');
    // Mock response
    setTimeout(() => {
      setMessages(prev => [...prev, { text: "Thanks! When are you looking to move in?", isMe: false }]);
    }, 1500);
  };

  const handleAiIcebreaker = async () => {
    setIsGenerating(true);
    const icebreaker = await generateIcebreaker(CURRENT_USER, user);
    setMsg(icebreaker);
    setIsGenerating(false);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-4 py-3 bg-white shadow-sm flex items-center justify-between border-b border-gray-100 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex items-center gap-3">
            <div className="relative">
              <img src={user.images[0]} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
              {user.verified && (
                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
                   <BadgeCheck className="w-4 h-4 text-white fill-blue-500" />
                </div>
              )}
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1">
                {user.name}
              </h3>
              <p className="text-xs text-green-600 font-medium">Online now</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
            <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full"><Phone className="w-5 h-5"/></button>
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"><MoreVertical className="w-5 h-5"/></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.isMe ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${m.isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white text-gray-700 border border-gray-100 rounded-bl-none shadow-sm'}`}>
              {m.text}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-white border-t border-gray-100">
        <div className="flex items-center gap-2">
          <button 
            onClick={handleAiIcebreaker}
            disabled={isGenerating}
            className="p-3 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors disabled:opacity-50"
            title="Generate AI Icebreaker"
          >
            {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          </button>
          <input 
            type="text" 
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            className="flex-1 bg-gray-100 border-none rounded-full px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <button 
            onClick={handleSend}
            disabled={!msg.trim()}
            className="p-3 bg-indigo-600 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;