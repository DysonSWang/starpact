/**
 * 聊天页面 - 微信风格
 * 使用 SVG 图标
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import MessageList from '../components/MessageList';
import MessageInput from '../components/MessageInput';
import { useChatStore, useAuthStore, useRelationshipStore } from '../stores/useStore';
import { connectSocket, disconnectSocket, onNewMessage } from '../utils/socket';
import { BackIcon, TasksIcon, CottageIcon, ClockIcon, WarningIcon, LinkIcon, ChatIcon, PlusIcon } from '../components/Icons';
import '../styles/chat.css';

export default function ChatPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { relationship, loadRelationship } = useRelationshipStore();
  const {
    messages,
    relationshipId,
    setRelationshipId,
    loading,
    error,
    loadMessages,
    sendMessage
  } = useChatStore();

  // 加载关系信息
  useEffect(() => {
    loadRelationship();
  }, []);

  // 同步关系 ID - 只有 ACCEPTED 状态才设置
  useEffect(() => {
    if (relationship?.id && relationship?.status === 'ACCEPTED') {
      setRelationshipId(relationship.id);
    } else {
      setRelationshipId(null);
    }
  }, [relationship]);

  // 加载消息
  useEffect(() => {
    if (relationshipId) {
      loadMessages();
    }
  }, [relationshipId]);

  // Socket.io 连接管理
  useEffect(() => {
    if (!relationshipId || !user?.id) {
      return;
    }

    // 连接 Socket
    connectSocket(user.id, relationshipId)
      .then(() => {
        console.log('✅ Socket 连接成功，开始监听新消息');

        // 监听新消息
        onNewMessage((newMessage) => {
          console.log('📬 收到新消息:', newMessage.id, newMessage.content);
          // 如果是发送给自己的消息（通过 Socket.io 收到），跳过添加
          // 因为 sendMessage 的 API 响应会添加本地消息
          if (newMessage.senderId === user?.id || newMessage.sender?.id === user?.id) {
            console.log('⏭️ 跳过自己发送的消息（将由 API 响应添加）');
            return;
          }
          // 将新消息添加到聊天列表
          const chatStore = useChatStore.getState();
          // 避免重复添加（检查是否已存在）
          const exists = chatStore.messages.some(m => m.id === newMessage.id);
          console.log('🔍 消息是否存在:', exists, '检查ID:', newMessage.id);
          if (!exists) {
            console.log('➕ 添加消息');
            chatStore.addMessage({
              ...newMessage,
              senderId: newMessage.sender?.id || newMessage.senderId,
            });
          }
        });
      })
      .catch((error) => {
        console.error('❌ Socket 连接失败:', error);
      });

    // 清理函数
    return () => {
      console.log('🔌 断开 Socket 连接');
      disconnectSocket();
    };
  }, [relationshipId, user?.id]);

  // 获取对方信息
  const partnerInfo = relationship?.user1?.id === user?.id
    ? relationship?.user2
    : relationship?.user1;

  return (
    <div className="chat-page">
      <div className="app-background" />

      {/* 顶部导航栏 */}
      <header className="chat-header">
        <div className="header-left">
          <button className="back-button" onClick={() => navigate(-1)} aria-label="返回">
            <BackIcon size={24} />
          </button>
          <div className="partner-info">
            <h2 className="partner-name">
              {partnerInfo?.nickname || 'Ta'}
            </h2>
            <span className="relationship-status">
              <LinkIcon size={14} /> {relationship?.status === 'ACCEPTED' ? '已绑定' : '绑定中'}
            </span>
          </div>
        </div>
        <div className="header-actions">
          <button className="header-action" onClick={() => navigate('/tasks')} title="任务" aria-label="任务">
            <TasksIcon size={22} />
          </button>
          <button className="header-action" onClick={() => navigate('/cottage')} title="小屋" aria-label="小屋">
            <CottageIcon size={22} />
          </button>
        </div>
      </header>

      {/* 消息列表 */}
      <div className="message-container">
        {loading ? (
          <div className="empty-chat">
            <div className="empty-chat-icon"><ClockIcon size={48} /></div>
            <p className="empty-chat-text">加载消息中...</p>
          </div>
        ) : error ? (
          <div className="empty-chat">
            <div className="empty-chat-icon"><WarningIcon size={48} /></div>
            <p className="empty-chat-text">{error}</p>
          </div>
        ) : !relationshipId ? (
          <div className="empty-chat">
            <div className="empty-chat-icon"><LinkIcon size={48} /></div>
            <p className="empty-chat-text">暂无关系</p>
            <p className="empty-chat-subtext">请先绑定关系</p>
            <button
              className="bind-button"
              onClick={() => navigate('/bind')}
            >
              去绑定
            </button>
          </div>
        ) : messages.length === 0 ? (
          <div className="empty-chat">
            <div className="empty-chat-icon"><ChatIcon size={48} /></div>
            <p className="empty-chat-text">暂无聊天记录</p>
            <p className="empty-chat-subtext">开始和 {partnerInfo?.nickname || 'Ta'} 聊天吧</p>
          </div>
        ) : (
          <MessageList
            messages={messages}
            currentUserId={user?.id}
            partnerName={partnerInfo?.nickname || '对方'}
            partnerAvatar={partnerInfo?.avatar}
          />
        )}
      </div>

      {/* 输入区域 */}
      <MessageInput />

      {/* 底部导航 */}
      <BottomNav activeTab="chat" />
    </div>
  );
}
