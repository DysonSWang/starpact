/**
 * 消息列表组件 - 微信风格左右布局
 */

import React, { useEffect, useRef, useState } from 'react';

interface Message {
  id: string;
  content: string;
  type?: 'text' | 'image' | 'video' | 'voice' | string;
  mediaUrl?: string;
  senderId?: string;
  sender?: { nickname: string; avatar?: string; id?: string };
  createdAt: string;
  isRead: boolean;
  isRecalled?: boolean;
  duration?: string;
}

interface MessageListProps {
  messages: Message[];
  currentUserId?: string;
  partnerName?: string;
  partnerAvatar?: string;
}

export default function MessageList({ messages, currentUserId, partnerName = '对方', partnerAvatar }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return date.toLocaleDateString('zh-CN', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
  };

  const handleLongPress = (e: React.MouseEvent, message: Message) => {
    e.preventDefault();
    setSelectedMessage(message);
    setShowMenu(true);
  };

  const renderMessageContent = (message: Message) => {
    // 撤回的消息
    if (message.isRecalled) {
      return (
        <div className="recalled-message">
          <span className="recalled-icon">↩️</span>
          <span className="recalled-text">
            {message.senderId === currentUserId ? '你撤回了一条消息' : '对方撤回了一条消息'}
          </span>
        </div>
      );
    }

    // 图片消息
    if (message.type === 'image') {
      return (
        <div 
          className="media-message image-message"
          onClick={() => message.mediaUrl && setPreviewImage(message.mediaUrl)}
        >
          <img src={message.mediaUrl} alt="图片消息" loading="lazy" />
        </div>
      );
    }

    // 视频消息
    if (message.type === 'video') {
      return (
        <div className="media-message video-message">
          <video src={message.mediaUrl} controls />
        </div>
      );
    }

    // 语音消息
    if (message.type === 'voice') {
      return (
        <div className="voice-message">
          <span className="voice-icon">🔊</span>
          <span className="voice-duration">{message.content || `${message.duration || 0}"`}</span>
        </div>
      );
    }

    // 文本消息
    return (
      <div className="text-message">{message.content}</div>
    );
  };

  return (
    <div className="message-list">
      {messages.map((message, index) => {
        const isMe = message.senderId === currentUserId;
        const showAvatar = index === 0 || messages[index - 1]?.senderId !== message.senderId;
        const partnerDisplayName = message.sender?.nickname || partnerName;
        const partnerDisplayAvatar = message.sender?.avatar || partnerAvatar;

        return (
          <div
            key={message.id}
            className={`message-item ${isMe ? 'message-me' : 'message-other'}`}
            onContextMenu={(e) => handleLongPress(e, message)}
          >
            {/* 对方头像（左侧） */}
            {!isMe && (
              <div className="message-avatar-wrapper">
                {showAvatar ? (
                  <div className="message-avatar">
                    {partnerDisplayAvatar ? (
                      <img src={partnerDisplayAvatar} alt={partnerDisplayName} />
                    ) : (
                      <span className="avatar-placeholder">👤</span>
                    )}
                  </div>
                ) : (
                  <div className="message-avatar-placeholder" />
                )}
              </div>
            )}

            {/* 消息内容 */}
            <div className="message-content-wrapper">
              {/* 发送者名称（仅群聊或第一条显示） */}
              {!isMe && showAvatar && (
                <div className="message-sender-name">{partnerDisplayName}</div>
              )}

              {/* 消息气泡 */}
              <div className={`message-bubble ${isMe ? 'message-bubble-me' : 'message-bubble-other'}`}>
                {renderMessageContent(message)}
              </div>

              {/* 消息元数据 */}
              <div className={`message-meta ${isMe ? 'message-meta-me' : 'message-meta-other'}`}>
                <span className="message-time">{formatTime(message.createdAt)}</span>
                {isMe && (
                  <span className={`message-status ${message.isRead ? 'message-read' : ''}`}>
                    {message.isRead ? '✓✓' : '✓'}
                  </span>
                )}
              </div>
            </div>

            {/* 我的头像（右侧，仅显示一次） */}
            {isMe && showAvatar && (
              <div className="message-avatar-wrapper">
                <div className="message-avatar">
                  <span className="avatar-placeholder">👤</span>
                </div>
              </div>
            )}
            {isMe && !showAvatar && <div className="message-avatar-placeholder" />}
          </div>
        );
      })}

      {/* 图片预览 */}
      {previewImage && (
        <div className="image-preview-overlay" onClick={() => setPreviewImage(null)}>
          <div className="image-preview-content">
            <img src={previewImage} alt="预览" />
          </div>
        </div>
      )}

      {/* 长按菜单 */}
      {showMenu && selectedMessage && (
        <div className="message-menu-overlay" onClick={() => setShowMenu(false)}>
          <div className="message-menu" onClick={(e) => e.stopPropagation()}>
            <div className="menu-item">复制</div>
            <div className="menu-item">转发</div>
            {selectedMessage.senderId === currentUserId && (
              <>
                <div className="menu-item">撤回</div>
                <div className="menu-item">删除</div>
              </>
            )}
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
