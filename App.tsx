import React, { useState, useEffect, useRef, useCallback } from 'react';
import { pipeline, env } from '@xenova/transformers';
// FIX: The pipeline for 'text-generation' returns a TextGenerationPipeline, which is not assignable to the generic Pipeline type. Using the specific type resolves the error.
import type { TextGenerationPipeline } from '@xenova/transformers';
import type { ChatMessage, ProgressUpdate } from './types';
import { ModelStatus } from './types';
import StatusCard from './components/StatusCard';
import ChatMessageComponent from './components/ChatMessage';
import InstallButton from './components/InstallButton';

// Configuration to use WebGPU and disable local models to force download for caching
env.allowLocalModels = false;
env.backends.onnx.logLevel = 'info';


const App: React.FC = () => {
  const [status, setStatus] = useState<ModelStatus>(ModelStatus.IDLE);
  const [progress, setProgress] = useState<ProgressUpdate | null>(null);
  const [input, setInput] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [backend, setBackend] = useState<string | null>(null);

  const worker = useRef<TextGenerationPipeline | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const loadModel = useCallback(async () => {
    setStatus(ModelStatus.LOADING);
    try {
      worker.current = await pipeline('text-generation', 'google/gemma-2-9b-it', {
        progress_callback: (p: ProgressUpdate) => {
          setProgress(p);
        }
      });
      // A little hack to see which backend was chosen by transformers.js
      // @ts-ignore
      const currentBackend = env.backends.onnx.backend;
      // FIX: Cast the backend value to a string to match the state's type.
      setBackend(currentBackend as string);
      setStatus(ModelStatus.READY);
    } catch (error) {
      console.error("Failed to load model:", error);
      setStatus(ModelStatus.ERROR);
    }
  }, []);

  useEffect(() => {
    loadModel();
  }, [loadModel]);
  
  useEffect(() => {
    // Scroll to bottom of chat history when new messages are added
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSendMessage = async () => {
    if (status !== ModelStatus.READY || !worker.current || !input.trim()) return;

    const userMessage: ChatMessage = { role: 'user', content: input.trim() };
    setChatHistory(prev => [...prev, userMessage]);
    setInput('');
    setStatus(ModelStatus.GENERATING);

    try {
      const result = await worker.current(userMessage.content, {
          max_new_tokens: 256,
          do_sample: true,
          temperature: 0.7,
          top_k: 50,
      });
      
      // The result is an array with one object: [{ generated_text: '...' }]
      // The generated text includes the original prompt, so we remove it.
      if (Array.isArray(result) && result.length > 0 && result[0].generated_text) {
        const fullResponse = result[0].generated_text;
        const modelResponseContent = fullResponse.substring(userMessage.content.length).trim();
        const modelMessage: ChatMessage = { role: 'model', content: modelResponseContent };
        setChatHistory(prev => [...prev, modelMessage]);
      }
    } catch (error) {
        console.error("Chat generation failed:", error);
        // Optionally add an error message to chat
    } finally {
        setStatus(ModelStatus.READY);
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 text-slate-100 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center h-[90vh] ">
        <header className="text-center mb-4">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-sky-400 to-cyan-300 text-transparent bg-clip-text">
            Gemma Chat
          </h1>
          <p className="text-slate-400 mt-2">
            A private, offline-first chat running locally in your browser.
          </p>
        </header>

        <div className="w-full max-w-md mb-4">
            <StatusCard status={status} progress={progress} backend={backend} />
        </div>

        <div ref={chatContainerRef} className="flex-1 w-full max-w-md overflow-y-auto p-4 bg-slate-800/50 rounded-lg border border-slate-700 space-y-6">
            {chatHistory.length === 0 && (
                <div className="text-center text-slate-400">Ask me anything!</div>
            )}
            {chatHistory.map((msg, index) => (
                <ChatMessageComponent key={index} message={msg} />
            ))}
        </div>

        <form className="w-full max-w-md space-y-4 mt-4" onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}>
          <textarea
            className="w-full h-24 p-4 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none transition-shadow resize-none placeholder-slate-500"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                }
            }}
            disabled={status !== ModelStatus.READY}
          />
          <button
            type="submit"
            disabled={status !== ModelStatus.READY || !input.trim()}
            className="w-full bg-sky-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg hover:bg-sky-700 disabled:bg-slate-700 disabled:cursor-not-allowed disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-opacity-50 transition-all transform hover:scale-105 disabled:hover:scale-100"
          >
            Send Message
          </button>
        </form>
      </div>
      <InstallButton />
    </div>
  );
};

export default App;