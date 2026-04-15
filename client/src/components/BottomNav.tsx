/**
 * 底部导航组件 - 移动端风格
 * 使用 SVG 图标替换 emoji
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChatIcon, TasksIcon, RewardsIcon, CottageIcon, ProfileIcon } from './Icons';

interface BottomNavProps {
  activeTab: 'chat' | 'tasks' | 'cottage' | 'rewards' | 'profile';
}

export default function BottomNav({ activeTab }: BottomNavProps) {
  const navigate = useNavigate();

  const navItems = [
    { id: 'chat', Icon: ChatIcon, label: '聊天', path: '/chat' },
    { id: 'tasks', Icon: TasksIcon, label: '任务', path: '/tasks' },
    { id: 'rewards', Icon: RewardsIcon, label: '奖励', path: '/rewards' },
    { id: 'cottage', Icon: CottageIcon, label: '小屋', path: '/cottage' },
    { id: 'profile', Icon: ProfileIcon, label: '我的', path: '/profile' },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <div
          key={item.id}
          className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && navigate(item.path)}
        >
          <span className="nav-item-icon">
            <item.Icon size={24} />
          </span>
          <span className="nav-item-label">{item.label}</span>
        </div>
      ))}
    </nav>
  );
}
