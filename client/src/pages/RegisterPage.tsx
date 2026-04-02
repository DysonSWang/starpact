/**
 * 注册页面 - 现代移动端设计
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/useStore';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuthStore();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nickname: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 验证密码
    if (formData.password !== formData.confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    if (formData.password.length < 8) {
      setError('密码至少需要 8 位');
      return;
    }

    setLoading(true);

    try {
      await register(formData.email, formData.password, formData.nickname);
      navigate('/chat');
    } catch (err: any) {
      setError(err.message || '注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="app-background" />
      
      {/* 头部 */}
      <div className="register-header animate-fade-in">
        <h1 className="page-title">加入星契</h1>
        <p className="page-subtitle">开启你们的专属空间</p>
      </div>

      {/* 注册表单 */}
      <form onSubmit={handleSubmit} className="register-form animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="form-group">
          <label className="form-label">昵称</label>
          <input
            type="text"
            name="nickname"
            className="input-modern"
            placeholder="你想怎么被称呼？"
            value={formData.nickname}
            onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">邮箱</label>
          <input
            type="email"
            name="email"
            className="input-modern"
            placeholder="your@email.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">密码</label>
          <input
            type="password"
            className="input-modern"
            placeholder="至少 8 位"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">确认密码</label>
          <input
            type="password"
            className="input-modern"
            placeholder="再次输入密码"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            required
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
              <span className="btn-icon">✨</span>
              创建专属空间
            </>
          )}
        </button>
      </form>

      {/* 底部链接 */}
      <div className="register-footer animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <p>
          已有账号？{' '}
          <Link to="/login" className="link-primary">
            立即登录 🚀
          </Link>
        </p>
      </div>

      {/* 协议提示 */}
      <div className="terms-notice animate-fade-in" style={{ animationDelay: '0.6s' }}>
        <p>
          注册即表示同意我们的{' '}
          <a href="#" className="link-muted">服务条款</a>
          {' '}和{' '}
          <a href="#" className="link-muted">隐私政策</a>
        </p>
      </div>
    </div>
  );
}
