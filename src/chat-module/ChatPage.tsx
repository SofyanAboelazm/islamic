import React, { useState, useEffect, useRef } from 'react';
import { Plus, MessageSquare, Trash2, Send, Loader2, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { chatStore } from './chatStore';
import { getChatResponse, generateChatTitle } from './chatService';
import { ChatSession, Message } from './types';
import { cn } from '../lib/utils';

export default function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadedSessions = chatStore.getSessions();
    setSessions(loadedSessions);
    if (loadedSessions.length > 0 && !currentSessionId) {
      setCurrentSessionId(loadedSessions[0].id);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, currentSessionId]);

  const currentSession = sessions.find(s => s.id === currentSessionId);

  const handleNewChat = () => {
    const newSession = chatStore.createSession();
    setSessions(chatStore.getSessions());
    setCurrentSessionId(newSession.id);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !currentSessionId) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    const updatedMessages = [...(currentSession?.messages || []), userMessage];
    
    // Update local state immediately
    const updatedSessions = sessions.map(s => 
      s.id === currentSessionId ? { ...s, messages: updatedMessages } : s
    );
    setSessions(updatedSessions);
    setInput('');
    setIsLoading(true);

    try {
      const aiResponseContent = await getChatResponse(currentSession?.messages || [], input);
      const aiMessage: Message = {
        role: 'model',
        content: aiResponseContent,
        timestamp: Date.now()
      };

      const finalMessages = [...updatedMessages, aiMessage];
      
      // Generate title if it's the first message
      let newTitle = currentSession?.title;
      if (updatedMessages.length === 1) {
        newTitle = await generateChatTitle(input);
      }

      chatStore.updateSession(currentSessionId, finalMessages, newTitle);
      setSessions(chatStore.getSessions());
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteChat = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    chatStore.deleteSession(id);
    const remaining = chatStore.getSessions();
    setSessions(remaining);
    if (currentSessionId === id) {
      setCurrentSessionId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] bg-white overflow-hidden relative">
      {/* Sidebar Toggle (Mobile) */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="md:hidden absolute top-4 right-4 z-50 p-2 bg-islamic-green text-white rounded-lg shadow-lg"
      >
        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside className={cn(
        "bg-gray-50 border-l border-gray-200 w-72 flex-shrink-0 flex flex-col transition-all duration-300 absolute md:relative h-full z-40",
        isSidebarOpen ? "translate-x-0" : "translate-x-full md:translate-x-0 md:w-0 md:opacity-0"
      )}>
        <div className="p-4 border-b border-gray-200">
          <button
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 bg-islamic-green text-white py-3 rounded-xl hover:bg-islamic-green/90 transition-all font-bold shadow-sm"
          >
            <Plus size={20} />
            <span>محادثة جديدة</span>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-2 space-y-1">
          {sessions.map(session => (
            <div
              key={session.id}
              onClick={() => {
                setCurrentSessionId(session.id);
                if (window.innerWidth < 768) setIsSidebarOpen(false);
              }}
              className={cn(
                "group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all",
                currentSessionId === session.id 
                  ? "bg-islamic-light text-islamic-green font-bold" 
                  : "hover:bg-gray-100 text-gray-600"
              )}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <MessageSquare size={18} className="flex-shrink-0" />
                <span className="truncate text-sm">{session.title}</span>
              </div>
              <button
                onClick={(e) => handleDeleteChat(e, session.id)}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-grow flex flex-col bg-white relative">
        {!currentSessionId ? (
          <div className="flex-grow flex flex-col items-center justify-center p-8 text-center">
            <div className="w-20 h-20 bg-islamic-light rounded-full flex items-center justify-center mb-6">
              <MessageSquare size={40} className="text-islamic-green" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">ابدأ محادثة جديدة</h2>
            <p className="text-gray-500 max-w-md">
              تحدث مع المساعد الذكي حول أي موضوع ديني أو استفسار عام في العلوم الإسلامية.
            </p>
            <button
              onClick={handleNewChat}
              className="mt-6 bg-islamic-green text-white px-8 py-3 rounded-full font-bold hover:bg-islamic-green/90 transition-all"
            >
              ابدأ الآن
            </button>
          </div>
        ) : (
          <>
            {/* Messages List */}
            <div className="flex-grow overflow-y-auto p-4 md:p-8 space-y-6">
              {currentSession?.messages.length === 0 && (
                <div className="text-center py-12">
                  <div className="inline-block p-4 bg-islamic-light rounded-2xl text-islamic-green font-medium mb-2">
                    كيف يمكنني مساعدتك اليوم؟
                  </div>
                  <p className="text-gray-400 text-sm">اكتب رسالتك الأولى لبدء المحادثة</p>
                </div>
              )}
              
              {currentSession?.messages.map((msg, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i}
                  className={cn(
                    "flex w-full",
                    msg.role === 'user' ? "justify-start" : "justify-end"
                  )}
                >
                  <div className={cn(
                    "max-w-[85%] md:max-w-[70%] p-4 rounded-2xl shadow-sm",
                    msg.role === 'user' 
                      ? "bg-islamic-green text-white rounded-tr-none" 
                      : "bg-gray-100 text-gray-800 rounded-tl-none"
                  )}>
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    <span className={cn(
                      "text-[10px] mt-2 block",
                      msg.role === 'user' ? "text-white/70" : "text-gray-400"
                    )}>
                      {new Date(msg.timestamp).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-end">
                  <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <Loader2 size={18} className="animate-spin text-islamic-green" />
                    <span className="text-sm text-gray-500">جاري التفكير...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 md:p-6 border-t border-gray-100">
              <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                  placeholder="اكتب رسالتك هنا..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-6 py-4 pr-14 focus:outline-none focus:border-islamic-green focus:ring-1 focus:ring-islamic-green transition-all resize-none min-h-[60px] max-h-[200px]"
                  rows={1}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className={cn(
                    "absolute left-3 bottom-3 p-3 rounded-xl transition-all",
                    !input.trim() || isLoading 
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed" 
                      : "bg-islamic-green text-white hover:bg-islamic-green/90 shadow-md"
                  )}
                >
                  <Send size={20} />
                </button>
              </form>
              <p className="text-center text-[10px] text-gray-400 mt-3">
                قد يخطئ الذكاء الاصطناعي، يرجى التأكد من المعلومات الحساسة من العلماء.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
