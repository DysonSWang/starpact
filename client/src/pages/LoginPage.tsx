/**
 * 登录页面 - 整合 D-S 项目优秀设计
 * 移动端优先 + 现代渐变风格
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/useStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(formData.username, formData.password);
      navigate('/chat');
    } catch (err: any) {
      setError(err.message || '登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container auth-page">
      <div className="app-background" />
      
      {/* Logo 区域 - 整合 D-S 设计 */}
      <div className="auth-header animate-fade-in">
        <div className="auth-logo-wrapper animate-float">
          <div className="auth-logo-icon">⭐</div>
        </div>
        <h1 className="auth-title">Starpact</h1>
        <p className="auth-subtitle">星契 · 亲密关系成长平台</p>
        <p className="auth-tagline">亲密关系成长平台</p>
      </div>

      {/* 登录表单 */}
      <form onSubmit={handleSubmit} className="auth-form animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="form-group">
          <label className="form-label">
            <span className="label-icon">👤</span>
            账号名
          </label>
          <input
            type="text" name="username"
            className="input-modern"
            placeholder="请输入账号名"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            required
            autoComplete="username"
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            <span className="label-icon">🔒</span>
            密码
          </label>
          <input
            type="password" name="password"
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
            <span className="error-icon">⚠️</span>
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
              <span className="btn-icon">🚀</span>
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
            立即注册 ✨
          </Link>
        </p>
        <p className="test-accounts-hint">
          💡 测试账号：<code>admin</code> / <code>user1</code> / <code>user2</code> - 密码：<code>123456</code>
        </p>
      </div>

      {/* 特性展示 - 整合 D-S 设计 */}
      <div className="features-showcase animate-fade-in" style={{ animationDelay: '0.6s' }}>
        <div className="feature-card glass-card">
          <div className="feature-card-icon">💬</div>
          <h3 className="feature-card-title">私密聊天</h3>
          <p className="feature-card-desc">专属二人的私密空间</p>
        </div>
        <div className="feature-card glass-card">
          <div className="feature-card-icon">🎯</div>
          <h3 className="feature-card-title">关系任务</h3>
          <p className="feature-card-desc">一起完成成长挑战</p>
        </div>
        <div className="feature-card glass-card">
          <div className="feature-card-icon">🏠</div>
          <h3 className="feature-card-title">温馨小屋</h3>
          <p className="feature-card-desc">装扮你们的家</p>
        </div>
      </div>
    </div>
  );
}
