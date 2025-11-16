import React from 'react';
import type { ChatMessage } from '../types';
import { UserIcon, SparklesIcon } from './Icons';

interface ChatMessageProps {
  message: ChatMessage;
}

const ChatMessageComponent: React.FC<ChatMessageProps> = ({ message }) => {
  const isUserModel = message.role === 'model';

  return (
    <div className={`flex items-start gap-4 ${isUserModel ? '' : 'flex-row-reverse'}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUserModel ? 'bg-sky-500' : 'bg-slate-600'}`}>
        {isUserModel ? <SparklesIcon className="w-5 h-5 text-white" /> : <UserIcon className="w-5 h-5 text-white" />}
      </div>
      <div className={`p-4 rounded-lg max-w-md break-words ${isUserModel ? 'bg-slate-700' : 'bg-sky-800'}`}>
        <p className="text-slate-100 whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
};

export default ChatMessageComponent;
