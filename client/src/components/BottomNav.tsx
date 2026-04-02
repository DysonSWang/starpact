/**
 * 底部导航组件 - 移动端风格
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';

interface BottomNavProps {
  activeTab: 'chat' | 'tasks' | 'cottage' | 'rewards' | 'profile';
}

export default function BottomNav({ activeTab }: BottomNavProps) {
  const navigate = useNavigate();

  const navItems = [
    { id: 'chat', icon: '💬', label: '聊天', path: '/chat' },
    { id: 'tasks', icon: '🎯', label: '任务', path: '/tasks' },
    { id: 'rewards', icon: '💎', label: '奖励', path: '/rewards' },
    { id: 'cottage', icon: '🏠', label: '小屋', path: '/cottage' },
    { id: 'profile', icon: '👤', label: '我的', path: '/profile' },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <div
          key={item.id}
          className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
        >
          <span className="nav-item-icon">{item.icon}</span>
          <span className="nav-item-label">{item.label}</span>
        </div>
      ))}
    </nav>
  );
}
