/**
 * 个人中心页面
 */


import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { useAuthStore } from '../stores/useStore';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="page-container">
      <div className="app-background" />
      
      {/* 顶部导航栏 */}
      <header className="chat-header glass">
        <div className="header-left">
          <h2 className="header-title">个人中心</h2>
        </div>
      </header>

      {/* 用户信息卡片 */}
      <div className="profile-section animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="profile-avatar">
          {user?.avatar || '👤'}
        </div>
        <h3 className="profile-nickname">{user?.nickname || '用户'}</h3>
        <p className="profile-email">{user?.email || ''}</p>
      </div>

      {/* 设置选项 */}
      <div className="profile-section animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="profile-menu">
          <div className="profile-menu-item">
            <span className="menu-icon">⚙️</span>
            <span className="menu-label">账号设置</span>
            <span className="menu-arrow">›</span>
          </div>
          <div className="profile-menu-item">
            <span className="menu-icon">🔔</span>
            <span className="menu-label">通知设置</span>
            <span className="menu-arrow">›</span>
          </div>
          <div className="profile-menu-item">
            <span className="menu-icon">🎨</span>
            <span className="menu-label">主题外观</span>
            <span className="menu-arrow">›</span>
          </div>
          <div className="profile-menu-item">
            <span className="menu-icon">❓</span>
            <span className="menu-label">帮助与反馈</span>
            <span className="menu-arrow">›</span>
          </div>
        </div>
      </div>

      {/* 退出登录 */}
      <div className="profile-section animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <button className="btn-logout btn-full" onClick={handleLogout}>
          <span className="btn-icon">🚪</span>
          退出登录
        </button>
      </div>

      {/* 底部导航 */}
      <BottomNav activeTab="profile" />
    </div>
  );
}
