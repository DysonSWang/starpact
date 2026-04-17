/**
 * Zustand 状态管理 - 完整 Store
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ========== 用户认证 Store ==========
interface User {
  id: string;
  email: string;
  nickname: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<{ user: User; token: string; loginReward?: { points: number; consecutiveLogins: number; isFirst: boolean } }>;
  register: (email: string, password: string, nickname: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:31742/api';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      
      login: async (username, password) => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || '登录失败');
        }

        const data = await response.json();
        set({ user: data.user, token: data.token });
        localStorage.setItem('token', data.token);
        // 返回登录奖励信息
        return data;
      },
      
      register: async (email, password, nickname) => {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, nickname }),
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || '注册失败');
        }
        
        const data = await response.json();
        set({ user: data.user, token: data.token });
        localStorage.setItem('token', data.token);
      },
      
      logout: () => {
        set({ user: null, token: null });
        localStorage.removeItem('token');
      },
      
      updateUser: (userData) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        })),
    }),
    {
      name: 'auth-storage',
    }
  )
);

// ========== 聊天 Store ==========
interface Message {
  id: string;
  content: string;
  type?: 'text' | 'image' | 'video' | 'voice' | string;
  senderId: string;
  sender?: {
    id: string;
    nickname: string;
    avatar?: string;
  };
  createdAt: string;
  isRead: boolean;
  duration?: string;
  mediaUrl?: string;
}

interface ChatState {
  relationshipId: string | null;
  messages: Message[];
  loading: boolean;
  error: string | null;
  setRelationshipId: (id: string | null) => void;
  loadMessages: () => Promise<void>;
  sendMessage: (content: string, type?: string, mediaUrl?: string, duration?: string) => Promise<void>;
  addMessage: (message: Message) => void;
  markAsRead: (messageId: string) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      relationshipId: null,
      messages: [],
      loading: false,
      error: null,
      
      setRelationshipId: (id) => set({ relationshipId: id }),
      
      loadMessages: async () => {
        const { relationshipId } = get();
        if (!relationshipId) {
          set({ error: '没有关系 ID' });
          return;
        }

        const token = localStorage.getItem('token');
        // 检查是否登录
        if (!token) {
          set({ error: '请先登录' });
          return;
        }

        set({ loading: true, error: null });
        try {
          const response = await fetch(`${API_BASE_URL}/chat/messages?relationshipId=${relationshipId}&limit=50`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            const error = await response.json();
            // 如果是 401 未认证，提示用户登录
            if (response.status === 401) {
              throw new Error('请先登录');
            }
            throw new Error(error.error || '加载消息失败');
          }

          const data = await response.json();
          // 转换消息格式：API 返回 sender.id，需要映射到 senderId
          const transformedMessages = (data.messages || []).reverse().map((msg: any) => ({
            ...msg,
            senderId: msg.sender?.id || msg.senderId,
          }));
          set({
            messages: transformedMessages,
            loading: false
          });
        } catch (error: any) {
          // 网络错误（Failed to fetch）
          if (error.message === 'Failed to fetch') {
            set({
              error: '网络连接失败，请检查后端服务是否运行',
              loading: false
            });
          } else {
            set({
              error: error.message || '加载消息失败',
              loading: false
            });
          }
        }
      },
      
      sendMessage: async (content, type = 'TEXT', mediaUrl?: string, duration?: string) => {
        const { relationshipId } = get();
        if (!relationshipId) {
          set({ error: '没有关系 ID' });
          return;
        }

        const token = localStorage.getItem('token');
        try {
          const response = await fetch(`${API_BASE_URL}/chat/messages`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
              relationshipId,
              content,
              type,
              mediaUrl,
              duration,
            }),
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '发送消息失败');
          }

          const data = await response.json();
          console.log('📤 API返回消息 ID:', data.message.id, data.message.content);
          // 确保 senderId 被正确设置（API 响应的 sender 对象包含 id）
          const messageWithSenderId = {
            ...data.message,
            senderId: data.message.sender?.id,
          };
          // 乐观更新：立即添加消息，addMessage 会去重
          set((state) => ({
            messages: [...state.messages, messageWithSenderId],
          }));
        } catch (error: any) {
          set({ error: error.message || '发送消息失败' });
          throw error;
        }
      },
      
      addMessage: (message) =>
        set((state) => {
          // 去重：如果消息ID已存在，跳过添加
          if (state.messages.some(m => m.id === message.id)) {
            return state;
          }
          return { messages: [...state.messages, message] };
        }),
      
      markAsRead: (messageId) =>
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.id === messageId ? { ...msg, isRead: true } : msg
          ),
        })),
      
      clearMessages: () => set({ messages: [] }),
    }),
    {
      name: 'chat-storage',
      partialize: (state) => ({ 
        messages: state.messages,
        relationshipId: state.relationshipId,
      }),
    }
  )
);

// ========== 任务 Store ==========
interface Task {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  rewardPoints: number;
  dueDate?: string;
  completedAt?: string;
  createdAt?: string;
  userId?: string;  // 任务创建者 ID
  isShared?: boolean;
  relationshipId?: string;
  useOwnPoints?: boolean;
  rewardPayerId?: string;
  assigneeType?: string;
  reviewComment?: string;
}

interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  loadTasks: () => Promise<void>;
  createTask: (title: string, description: string, type: string, rewardPoints: number, isShared?: boolean, relationshipId?: string | null, useOwnPoints?: boolean, assigneeType?: string) => Promise<Task>;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => Promise<void>;
  reviewTask: (id: string, approved: boolean, comment?: string) => Promise<{ actualRewardPoints: number; originalRewardPoints: number }>;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: [],
      loading: false,
      error: null,
      
      loadTasks: async () => {
        set({ loading: true, error: null });
        const token = localStorage.getItem('token');

        // 检查是否登录
        if (!token) {
          set({
            error: '请先登录',
            loading: false
          });
          return;
        }

        try {
          const response = await fetch(`${API_BASE_URL}/tasks`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            const error = await response.json();
            // 如果是 401 未认证，提示用户登录
            if (response.status === 401) {
              throw new Error('请先登录');
            }
            throw new Error(error.error || '加载任务失败');
          }

          const data = await response.json();
          set({
            tasks: data.tasks,
            loading: false
          });
        } catch (error: any) {
          // 网络错误（Failed to fetch）
          if (error.message === 'Failed to fetch') {
            set({
              error: '网络连接失败，请检查后端服务是否运行',
              loading: false
            });
          } else {
            set({
              error: error.message || '加载任务失败',
              loading: false
            });
          }
        }
      },

      createTask: async (title, description, type, rewardPoints, isShared = false, relationshipId = null, useOwnPoints = false, assigneeType = 'SELF') => {
        const token = localStorage.getItem('token');
        try {
          const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
              title,
              description,
              type,
              rewardPoints,
              isShared,
              relationshipId,
              useOwnPoints,
              assigneeType,
            }),
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '创建任务失败');
          }

          const data = await response.json();
          return data.task;
        } catch (error: any) {
          throw error;
        }
      },

      addTask: (task) =>
        set((state) => ({
          tasks: [...state.tasks, task],
        })),
      
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          ),
        })),
      
      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),
      
      completeTask: async (id) => {
        const token = localStorage.getItem('token');
        try {
          const response = await fetch(`${API_BASE_URL}/tasks/${id}/complete`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '完成任务失败');
          }

          const data = await response.json();
          // 更新本地状态
          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === id
                ? { ...task, status: 'COMPLETED', completedAt: data.task.completedAt }
                : task
            ),
          }));
        } catch (error: any) {
          set({ error: error.message || '完成任务失败' });
          throw error;
        }
      },

      reviewTask: async (id: string, approved: boolean, comment?: string) => {
        const token = localStorage.getItem('token');
        try {
          const response = await fetch(`${API_BASE_URL}/tasks/${id}/review`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ approved, comment }),
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '审核任务失败');
          }

          const data = await response.json();
          // 更新本地状态
          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === id
                ? {
                    ...task,
                    status: data.task.status,
                    reviewStatus: data.task.reviewStatus,
                    reviewComment: data.task.reviewComment,
                  }
                : task
            ),
          }));
          // 返回奖励信息
          return {
            actualRewardPoints: data.actualRewardPoints,
            originalRewardPoints: data.originalRewardPoints,
          };
        } catch (error: any) {
          set({ error: error.message || '审核任务失败' });
          throw error;
        }
      },
    }),
    {
      name: 'task-storage',
      partialize: (state) => ({ tasks: state.tasks }),
    }
  )
);

// ========== 小屋 Store ==========
interface Decoration {
  id: string;
  name: string;
  emoji: string;
  warmth: number;
  price: number;
  owned: boolean;
  placed: boolean;
  x?: number;
  y?: number;
}

interface CottageState {
  decorations: Decoration[];
  warmthScore: number;
  level: number;
  exp: number;
  buyDecoration: (decoration: Decoration) => void;
  placeDecoration: (id: string, x: number, y: number) => void;
  increaseWarmth: (amount: number) => void;
}

export const useCottageStore = create<CottageState>()(
  persist(
    (set) => ({
      decorations: [],
      warmthScore: 0,
      level: 1,
      exp: 0,
      
      buyDecoration: (decoration) =>
        set((state) => ({
          decorations: [...state.decorations, { ...decoration, owned: true }],
        })),
      
      placeDecoration: (id, x, y) =>
        set((state) => ({
          decorations: state.decorations.map((dec) =>
            dec.id === id ? { ...dec, placed: true, x, y } : dec
          ),
        })),
      
      increaseWarmth: (amount) =>
        set((state) => ({
          warmthScore: state.warmthScore + amount,
          exp: state.exp + amount,
        })),
    }),
    {
      name: 'cottage-storage',
    }
  )
);

// ========== 关系 Store ==========
interface Relationship {
  id: string;
  user1: User;
  user2: User;
  user2Id?: string;
  status: string;
  mode: string;
  inviteCode?: string;
  createdAt: string;
}

interface RelationshipState {
  relationship: Relationship | null;
  loading: boolean;
  error: string | null;
  loadRelationship: () => Promise<void>;
  createInvite: () => Promise<{ inviteCode: string; expiresAt: string }>;
  acceptInvite: (inviteCode: string) => Promise<void>;
}

export const useRelationshipStore = create<RelationshipState>()(
  persist(
    (set, get) => ({
      relationship: null,
      loading: false,
      error: null,

      loadRelationship: async () => {
        const token = localStorage.getItem('token');
        if (!token) {
          // 未登录，静默返回
          return;
        }

        set({ loading: true });
        try {
          const response = await fetch(`${API_BASE_URL}/relationships/status`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const data = await response.json();
            set({ relationship: data.relationship, loading: false });
          } else if (response.status === 401) {
            // 未认证，清除加载状态
            set({ loading: false });
          } else {
            set({ loading: false });
          }
        } catch (error: any) {
          // 网络错误，静默处理
          set({ loading: false });
        }
      },

      createInvite: async () => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/relationships/invite`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || '生成邀请码失败');
        }

        const data = await response.json();
        // 重新加载关系
        await get().loadRelationship();
        return data;
      },

      acceptInvite: async (inviteCode) => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/relationships/accept`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ inviteCode }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || '接受邀请失败');
        }

        // 重新加载关系
        await get().loadRelationship();
      },
    }),
    {
      name: 'relationship-storage',
      partialize: (state) => ({ relationship: state.relationship }),
    }
  )
);

// ========== 奖励 Store ==========
interface RewardItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  icon?: string;
  stock: number;
}

interface Redemption {
  id: string;
  itemId: string;
  quantity: number;
  totalPrice: number;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  item?: {
    name: string;
    price: number;
    image?: string;
  };
}

interface RewardBalance {
  balance: number;
  totalEarned: number;
  totalSpent: number;
}

interface RewardState {
  balance: RewardBalance | null;
  items: RewardItem[];
  redemptions: Redemption[];
  loading: boolean;
  error: string | null;
  loadBalance: () => Promise<void>;
  loadItems: () => Promise<void>;
  loadRedemptions: () => Promise<void>;
  redeemItem: (itemId: string, quantity: number) => Promise<void>;
}

export const useRewardStore = create<RewardState>()(
  persist(
    (set, get) => ({
      balance: null,
      items: [],
      redemptions: [],
      loading: false,
      error: null,

      loadBalance: async () => {
        set({ loading: true, error: null });
        const token = localStorage.getItem('token');

        if (!token) {
          set({ error: '请先登录', loading: false });
          return;
        }

        try {
          const response = await fetch(`${API_BASE_URL}/rewards/balance`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '查询积分失败');
          }

          const data = await response.json();
          set({
            balance: data,
            loading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || '查询积分失败',
            loading: false,
          });
        }
      },

      loadItems: async () => {
        set({ loading: true, error: null });
        const token = localStorage.getItem('token');

        if (!token) {
          set({ error: '请先登录', loading: false });
          return;
        }

        try {
          const response = await fetch(`${API_BASE_URL}/rewards/items`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '加载奖励失败');
          }

          const data = await response.json();
          set({
            items: data.items,
            loading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || '加载奖励失败',
            loading: false,
          });
        }
      },

      loadRedemptions: async () => {
        set({ loading: true, error: null });
        const token = localStorage.getItem('token');

        if (!token) {
          set({ error: '请先登录', loading: false });
          return;
        }

        try {
          const response = await fetch(`${API_BASE_URL}/rewards/redemptions`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '加载兑换历史失败');
          }

          const data = await response.json();
          set({
            redemptions: data.redemptions,
            loading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || '加载兑换历史失败',
            loading: false,
          });
        }
      },

      redeemItem: async (itemId, quantity) => {
        const token = localStorage.getItem('token');

        if (!token) {
          throw new Error('请先登录');
        }

        try {
          const response = await fetch(`${API_BASE_URL}/rewards/redeem`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ itemId, quantity }),
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '兑换失败');
          }

          // 刷新余额和兑换历史
          await get().loadBalance();
          await get().loadRedemptions();
        } catch (error: any) {
          throw error;
        }
      },
    }),
    {
      name: 'reward-storage',
      partialize: (state) => ({ items: state.items, redemptions: state.redemptions }),
    }
  )
);
