/**
 * 注册页面 - 现代移动端设计
 * 使用 SVG 图标
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/useStore';
import { WarningIcon, SparkleIcon, RocketIcon } from '../components/Icons';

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
          <label className="form-label" htmlFor="nickname">昵称</label>
          <input
            type="text"
            id="nickname"
            name="nickname"
            className="input-modern"
            placeholder="你想怎么被称呼？"
            value={formData.nickname}
            onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
            required
            inputMode="text"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">邮箱</label>
          <input
            type="email"
            id="email"
            name="email"
            className="input-modern"
            placeholder="your@email.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            autoComplete="email"
            inputMode="email"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">密码</label>
          <input
            type="password"
            id="password"
            className="input-modern"
            placeholder="至少 8 位"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            autoComplete="new-password"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="confirmPassword">确认密码</label>
          <input
            type="password"
            id="confirmPassword"
            className="input-modern"
            placeholder="再次输入密码"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            required
            autoComplete="new-password"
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
              <span className="btn-icon"><SparkleIcon size={18} /></span>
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
            立即登录 <RocketIcon size={14} />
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
