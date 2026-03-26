import { ChatSession, Message } from "./types";

const STORAGE_KEY = 'islamic_chat_sessions';

export const chatStore = {
  getSessions: (): ChatSession[] => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  },

  saveSessions: (sessions: ChatSession[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  },

  createSession: (title: string = "محادثة جديدة"): ChatSession => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title,
      messages: [],
      createdAt: Date.now(),
    };
    const sessions = chatStore.getSessions();
    chatStore.saveSessions([newSession, ...sessions]);
    return newSession;
  },

  updateSession: (id: string, messages: Message[], title?: string) => {
    const sessions = chatStore.getSessions();
    const index = sessions.findIndex(s => s.id === id);
    if (index !== -1) {
      sessions[index].messages = messages;
      if (title) sessions[index].title = title;
      chatStore.saveSessions(sessions);
    }
  },

  deleteSession: (id: string) => {
    const sessions = chatStore.getSessions().filter(s => s.id !== id);
    chatStore.saveSessions(sessions);
  }
};
