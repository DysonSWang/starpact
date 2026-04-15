/**
 * 登录页面 - 整合 D-S 项目优秀设计
 * 移动端优先 + 现代渐变风格
 * 使用 SVG 图标
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/useStore';
import { LogoIcon, UserIcon, LockIcon, WarningIcon, RocketIcon, ChatIcon, TasksIcon, CottageIcon, GiftIcon, FlameIcon, SparkleIcon } from '../components/Icons';

interface LoginReward {
  points: number;
  consecutiveLogins: number;
  isFirst: boolean;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuthStore();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loginReward, setLoginReward] = useState<LoginReward | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await authLogin(formData.username, formData.password);
      // 如果有登录奖励，显示弹窗
      if (result && result.loginReward) {
        setLoginReward(result.loginReward);
      } else {
        navigate('/chat');
      }
    } catch (err: any) {
      setError(err.message || '登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleRewardClose = () => {
    setLoginReward(null);
    navigate('/chat');
  };

  return (
    <div className="page-container auth-page">
      <div className="app-background" />

      {/* Logo 区域 - 使用 SVG 图标 */}
      <div className="auth-header animate-fade-in">
        <div className="auth-logo-wrapper animate-float">
          <LogoIcon size={80} />
        </div>
        <h1 className="auth-title">Starpact</h1>
        <p className="auth-subtitle">星契 · 亲密关系成长平台</p>
        <p className="auth-tagline">亲密关系成长平台</p>
      </div>

      {/* 登录表单 */}
      <form onSubmit={handleSubmit} className="auth-form animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="form-group">
          <label className="form-label" htmlFor="username">
            <span className="label-icon"><UserIcon size={16} /></span>
            账号名
          </label>
          <input
            type="text"
            id="username"
            name="username"
            className="input-modern"
            placeholder="请输入账号名"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            required
            autoComplete="username"
            inputMode="text"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">
            <span className="label-icon"><LockIcon size={16} /></span>
            密码
          </label>
          <input
            type="password"
            id="password"
            name="password"
            className="input-modern"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            autoComplete="current-password"
          />
        </div>

        {error && (
          <div className="error-message animate-fade-in">
            <span className="error-icon"><WarningIcon size={16} /></span>
            {error}
          </div>
        )}

        <button
          type="submit"
          className="btn-primary btn-full"
          disabled={loading}
        >
          {loading ? (
            <span className="loading-spinner small" />
          ) : (
            <>
              <span className="btn-icon"><RocketIcon size={18} /></span>
              开启星契之旅
            </>
          )}
        </button>
      </form>

      {/* 底部链接 */}
      <div className="auth-footer animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <p>
          还没有账号？{' '}
          <Link to="/register" className="link-primary">
            立即注册 <SparkleIcon size={14} />
          </Link>
        </p>
        <p className="test-accounts-hint">
          <SparkleIcon size={14} /> 测试账号：<code>admin</code> / <code>user1</code> / <code>user2</code> - 密码：<code>123456</code>
        </p>
      </div>

      {/* 特性展示 - 使用 SVG 图标 */}
      <div className="features-showcase animate-fade-in" style={{ animationDelay: '0.6s' }}>
        <div className="feature-card glass-card">
          <div className="feature-card-icon"><ChatIcon size={28} /></div>
          <h3 className="feature-card-title">私密聊天</h3>
          <p className="feature-card-desc">专属二人的私密空间</p>
        </div>
        <div className="feature-card glass-card">
          <div className="feature-card-icon"><TasksIcon size={28} /></div>
          <h3 className="feature-card-title">关系任务</h3>
          <p className="feature-card-desc">一起完成成长挑战</p>
        </div>
        <div className="feature-card glass-card">
          <div className="feature-card-icon"><CottageIcon size={28} /></div>
          <h3 className="feature-card-title">温馨小屋</h3>
          <p className="feature-card-desc">装扮你们的家</p>
        </div>
      </div>

      {/* 登录奖励弹窗 - 使用 SVG 图标 */}
      {loginReward && (
        <div className="modal-overlay" onClick={handleRewardClose}>
          <div className="modal-content login-reward-modal" onClick={(e) => e.stopPropagation()}>
            <div className="reward-header">
              <div className="reward-icon">
                {loginReward.isFirst ? <GiftIcon size={64} /> : <FlameIcon size={64} />}
              </div>
              <h2 className="reward-title">
                {loginReward.isFirst ? '欢迎加入星契！' : `连续签到 ${loginReward.consecutiveLogins} 天`}
              </h2>
            </div>

            <div className="reward-content">
              <div className="reward-points">
                <span className="points-value">+{loginReward.points}</span>
                <span className="points-label">积分</span>
              </div>

              {!loginReward.isFirst && (
                <div className="streak-info">
                  <div className="streak-flames">
                    {Array.from({ length: Math.min(loginReward.consecutiveLogins, 7) }).map((_, i) => (
                      <span key={i} className="flame"><FlameIcon size={28} /></span>
                    ))}
                  </div>
                  <p className="streak-text">
                    {loginReward.consecutiveLogins >= 7 ? '太棒了！保持一周连签！' :
                     loginReward.consecutiveLogins >= 3 ? '继续坚持！好习惯养成中~' :
                     '明天再来继续累计吧！'}
                  </p>
                </div>
              )}

              {loginReward.isFirst && (
                <p className="welcome-text">
                  首次登录赠送积分，快去完成任务赚更多奖励吧！
                </p>
              )}

              <div className="reward-tips">
                <p><SparkleIcon size={12} /> 连续签到每天可获得更多积分</p>
                <p><SparkleIcon size={12} /> 连续7天可达每日最高50积分</p>
              </div>
            </div>

            <button className="btn-primary btn-full" onClick={handleRewardClose}>
              开启星契之旅 <SparkleIcon size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
