import React from 'react';
import { User, Match } from '../types';
import { MessageSquare, Calendar, BadgeCheck } from 'lucide-react';

interface MatchesListProps {
  matches: User[];
  onSelectMatch: (user: User) => void;
}

const MatchesList: React.FC<MatchesListProps> = ({ matches, onSelectMatch }) => {
  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800">Messages</h2>
        <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar pb-2">
          {/* New Matches Row */}
          {matches.map(match => (
             <div key={match.id} className="flex-shrink-0 flex flex-col items-center gap-1 w-20 cursor-pointer" onClick={() => onSelectMatch(match)}>
                <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-indigo-500 to-purple-500 relative">
                   <img src={match.images[0]} alt={match.name} className="w-full h-full rounded-full object-cover border-2 border-white" />
                   {match.verified && (
                     <div className="absolute bottom-0 right-0 bg-white rounded-full p-0.5">
                       <BadgeCheck className="w-4 h-4 text-white fill-blue-500" />
                     </div>
                   )}
                </div>
                <span className="text-xs font-semibold text-gray-700 truncate w-full text-center">{match.name.split(' ')[0]}</span>
             </div>
          ))}
          {matches.length === 0 && (
            <p className="text-sm text-gray-400">No matches yet. Get swiping!</p>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">Conversations</h3>
        <div className="space-y-4">
           {matches.map(match => (
             <div key={match.id} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors" onClick={() => onSelectMatch(match)}>
               <div className="relative">
                 <img src={match.images[0]} alt={match.name} className="w-14 h-14 rounded-full object-cover" />
                 <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
               </div>
               <div className="flex-1 min-w-0">
                 <div className="flex justify-between items-baseline">
                   <h4 className="font-bold text-gray-800 truncate flex items-center gap-1">
                      {match.name}
                      {match.verified && <BadgeCheck className="w-4 h-4 text-white fill-blue-500" />}
                   </h4>
                   <span className="text-xs text-gray-400">2m ago</span>
                 </div>
                 <p className="text-sm text-gray-500 truncate">You matched with {match.name}! Say hi 👋</p>
               </div>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};

export default MatchesList;