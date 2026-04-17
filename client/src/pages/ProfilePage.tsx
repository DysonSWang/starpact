/**
 * 个人中心页面 - 支持头像和昵称编辑
 */

import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { useAuthStore } from '../stores/useStore';
import { CameraIcon } from '../components/Icons';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// 预设头像选项
const AVATAR_OPTIONS = ['👤', '👨', '👩', '👦', '👧', '🧑', '👱', '👴', '👵', '🤴', '👸', '🦸', '🦹', '🧙', '🧚', '🧛', '🧜', '🧝', '🐱', '🐶', '🦊', '🐼', '🐨', '🐯'];

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout, setUser } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [nickname, setNickname] = useState(user?.nickname || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || '👤');
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 判断是否是URL（上传的头像）
  const isAvatarUrl = (avatar: string) => avatar?.startsWith('http') || avatar?.startsWith('/uploads');

  // 获取头像显示内容
  const getAvatarDisplay = (avatar: string) => {
    if (isAvatarUrl(avatar)) {
      return (
        <img
          src={avatar.startsWith('http') ? avatar : `${API_BASE_URL.replace('/api', '')}${avatar}`}
          alt="头像"
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
        />
      );
    }
    return avatar;
  };

  const handleUploadAvatar = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('请选择图片文件');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('图片大小不能超过5MB');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_BASE_URL}/upload/image`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        throw new Error('上传失败');
      }

      const data = await res.json();
      setSelectedAvatar(data.url);
      setShowAvatarPicker(false);
    } catch (err: any) {
      setError(err.message || '上传失败');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleUploadAvatar(file);
    }
  };

  const handleSave = async () => {
    if (!nickname.trim()) {
      setError('昵称不能为空');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nickname: nickname.trim(),
          avatar: selectedAvatar,
        }),
      });

      if (!res.ok) {
        throw new Error('更新失败');
      }

      const updatedUser = await res.json();
      setUser(updatedUser);
      setEditing(false);
    } catch (err: any) {
      setError(err.message || '更新失败');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCancel = () => {
    setNickname(user?.nickname || '');
    setSelectedAvatar(user?.avatar || '👤');
    setEditing(false);
    setError('');
  };

  return (
    <div className="page-container profile-page">
      <div className="app-background" />

      {/* 顶部导航栏 */}
      <header className="chat-header" style={{ background: '#FFFFFF !important' }}>
        <div className="header-left">
          <h2 style={{ color: '#1a1a1a', fontSize: '18px', fontWeight: 600, margin: 0 }}>
            {editing ? '编辑资料' : '个人中心'}
          </h2>
        </div>
        {editing && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleCancel}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '14px',
                color: '#666',
                cursor: 'pointer',
                padding: '4px 8px',
              }}
            >
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                background: '#07C160',
                border: 'none',
                fontSize: '14px',
                color: '#fff',
                cursor: saving ? 'not-allowed' : 'pointer',
                padding: '4px 12px',
                borderRadius: '4px',
                opacity: saving ? 0.6 : 1,
              }}
            >
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        )}
      </header>

      {error && (
        <div style={{
          background: '#fee',
          color: '#c00',
          padding: '10px 16px',
          fontSize: '14px',
          textAlign: 'center',
        }}>
          {error}
        </div>
      )}

      {/* 用户信息卡片 */}
      <div className="profile-section" style={{ padding: '24px 16px', textAlign: 'center' }}>
        <div
          style={{
            position: 'relative',
            display: 'inline-block',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: '#f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '40px',
              cursor: editing ? 'pointer' : 'default',
              overflow: 'hidden',
            }}
            onClick={() => editing && setShowAvatarPicker(!showAvatarPicker)}
          >
            {isAvatarUrl(selectedAvatar) ? (
              getAvatarDisplay(selectedAvatar)
            ) : (
              selectedAvatar
            )}
          </div>
          {editing && (
            <div
              style={{
                position: 'absolute',
                bottom: '0',
                right: '0',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: '#07C160',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: '14px',
              }}
            >
              <CameraIcon size={14} />
            </div>
          )}
        </div>

        {/* 头像选择器 */}
        {showAvatarPicker && (
          <div
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '12px',
              marginBottom: '16px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
            }}
          >
            {/* 上传自定义图片 */}
            <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #eee' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: uploading ? '#f5f5f5' : '#f8f8f8',
                  border: '1px dashed #ccc',
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: '#666',
                  cursor: uploading ? 'not-allowed' : 'pointer',
                }}
              >
                {uploading ? '上传中...' : '📷 上传自定义头像'}
              </button>
            </div>

            {/* 预设头像网格 */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(8, 1fr)',
                gap: '8px',
              }}
            >
              {AVATAR_OPTIONS.map((avatar) => (
                <div
                  key={avatar}
                  onClick={() => {
                    setSelectedAvatar(avatar);
                    setShowAvatarPicker(false);
                  }}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: selectedAvatar === avatar ? '#e8f8f0' : '#f5f5f5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    cursor: 'pointer',
                    border: selectedAvatar === avatar ? '2px solid #07C160' : '2px solid transparent',
                  }}
                >
                  {avatar}
                </div>
              ))}
            </div>
          </div>
        )}

        {editing ? (
          <div style={{ marginBottom: '8px' }}>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="输入昵称"
              maxLength={20}
              style={{
                width: '200px',
                padding: '10px 16px',
                fontSize: '16px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                textAlign: 'center',
                outline: 'none',
              }}
            />
          </div>
        ) : (
          <h3 style={{ fontSize: '20px', fontWeight: 600, color: '#1a1a1a', margin: '0 0 4px 0' }}>
            {user?.nickname || '用户'}
          </h3>
        )}

        {!editing && (
          <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>{user?.email || ''}</p>
        )}
      </div>

      {/* 编辑按钮 */}
      {!editing && (
        <div style={{ padding: '0 16px 24px' }}>
          <button
            onClick={() => setEditing(true)}
            style={{
              width: '100%',
              padding: '12px',
              background: '#fff',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '15px',
              color: '#1a1a1a',
              cursor: 'pointer',
            }}
          >
            编辑资料
          </button>
        </div>
      )}

      {/* 退出登录 */}
      <div style={{ padding: '16px' }}>
        <button
          className="btn-logout btn-full"
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '14px',
            background: '#fff',
            border: '1px solid #ff4d4f',
            borderRadius: '8px',
            fontSize: '15px',
            color: '#ff4d4f',
            cursor: 'pointer',
          }}
        >
          退出登录
        </button>
      </div>

      {/* 底部导航 */}
      <BottomNav activeTab="profile" />
    </div>
  );
}
