/**
 * 绑定关系页面 - 生成邀请码或输入邀请码绑定关系
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRelationshipStore } from '../stores/useStore';
import BottomNav from '../components/BottomNav';

export default function BindPage() {
  const navigate = useNavigate();
  const { relationship, loading, error, createInvite, acceptInvite, loadRelationship } = useRelationshipStore();

  const [mode, setMode] = useState<'generate' | 'accept' | 'success'>('generate');
  const [inviteCode, setInviteCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [processing, setProcessing] = useState(false);

  // 加载当前关系状态
  useEffect(() => {
    loadRelationship();
  }, []);

  // 如果已有关系，根据状态处理
  useEffect(() => {
    if (relationship?.status === 'ACCEPTED') {
      navigate('/chat');
    } else if (relationship?.status === 'PENDING' && relationship.user2Id) {
      // 已经被接受，但可能状态没刷新
      navigate('/chat');
    }
  }, [relationship]);

  // 如果当前是 PENDING 状态且已经生成了邀请码，显示成功界面
  useEffect(() => {
    if (relationship?.status === 'PENDING' && relationship.inviteCode) {
      setGeneratedCode(relationship.inviteCode);
      setMode('success');
    }
  }, [relationship]);

  // 生成邀请码
  const handleGenerate = async () => {
    setProcessing(true);
    try {
      const result = await createInvite();
      setGeneratedCode(result.inviteCode);
      setExpiresAt(new Date(result.expiresAt).toLocaleString('zh-CN'));
      setMode('success');
    } catch (err: any) {
      alert(err.message || '生成邀请码失败');
    } finally {
      setProcessing(false);
    }
  };

  // 接受邀请
  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    try {
      await acceptInvite(inviteCode.trim().toUpperCase());
      // 绑定成功后跳转到聊天页面
      navigate('/chat');
    } catch (err: any) {
      alert(err.message || '绑定失败，请检查邀请码是否正确');
    } finally {
      setProcessing(false);
    }
  };

  // 复制邀请码
  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCode);
    alert('邀请码已复制到剪贴板！');
  };

  return (
    <div className="page-container">
      <div className="app-background" />

      {/* 顶部导航栏 */}
      <header className="chat-header glass">
        <div className="header-left">
          <button className="back-button" onClick={() => navigate(-1)}>
            ←
          </button>
          <h2 className="partner-name">绑定关系</h2>
        </div>
      </header>

      {/* 内容区域 */}
      <div className="bind-container">
        {loading ? (
          <div className="empty-chat">
            <div className="empty-chat-icon">⏳</div>
            <p className="empty-chat-text">加载中...</p>
          </div>
        ) : mode === 'generate' ? (
          // 生成邀请码模式（主导者）
          <div className="bind-card animate-fade-in">
            <div className="bind-icon">👑</div>
            <h3 className="bind-title">生成邀请码（主导者）</h3>
            <p className="bind-desc">
              生成专属邀请码，分享给服从者
            </p>
            <ul className="bind-steps">
              <li>👑 <strong>主导者</strong> - 生成邀请码，分配任务</li>
              <li>🎯 <strong>服从者</strong> - 输入邀请码，完成任务</li>
              <li>✨ 邀请码 7 天内有效，仅限一人使用</li>
            </ul>
            <button
              className="btn-primary btn-full"
              onClick={handleGenerate}
              disabled={processing}
            >
              {processing ? (
                <span className="loading-spinner small" />
              ) : (
                <>
                  <span className="btn-icon">✨</span>
                  生成邀请码
                </>
              )}
            </button>
            <div className="bind-divider">
              <span>或</span>
            </div>
            <button
              className="btn-secondary btn-full"
              onClick={() => setMode('accept')}
            >
              <span className="btn-icon">📥</span>
              我是服从者，输入邀请码
            </button>
          </div>
        ) : mode === 'accept' ? (
          // 输入邀请码模式（服从者）
          <div className="bind-card animate-fade-in">
            <div className="bind-icon">🎯</div>
            <h3 className="bind-title">输入邀请码（服从者）</h3>
            <p className="bind-desc">
              输入主导者分享给你的邀请码
            </p>
            <div className="bind-role-info">
              <p><strong>主导者</strong> 生成邀请码并分配任务</p>
              <p><strong>服从者</strong> 完成主导者分配的任务</p>
            </div>
            <form onSubmit={handleAccept} className="bind-form">
              <input
                type="text"
                className="input-modern"
                placeholder="请输入 6 位邀请码"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                maxLength={6}
                style={{ textTransform: 'uppercase', textAlign: 'center', letterSpacing: '4px' }}
                required
              />
              <button
                type="submit"
                className="btn-primary btn-full"
                disabled={processing || inviteCode.length < 6}
              >
                {processing ? (
                  <span className="loading-spinner small" />
                ) : (
                  <>
                    <span className="btn-icon">🔗</span>
                    确认绑定
                  </>
                )}
              </button>
            </form>
            <button
              className="btn-text btn-full"
              onClick={() => setMode('generate')}
            >
              返回生成邀请码
            </button>
          </div>
        ) : (
          // 成功模式
          <div className="bind-card animate-fade-in bind-success">
            <div className="bind-icon-success">✅</div>
            <h3 className="bind-title-success">绑定成功！</h3>
            {generatedCode ? (
              <>
                <p className="bind-desc">
                  邀请码已生成，请分享给服从者
                </p>
                <div className="invite-code-display" onClick={handleCopy}>
                  <code>{generatedCode}</code>
                  <span className="copy-hint">📋 点击复制</span>
                </div>
                <p className="bind-expiry">
                  有效期至：{expiresAt}
                </p>
                <div className="bind-role-reminder">
                  <p>💡 <strong>提示：</strong>绑定后，服从者需要完成你分配的任务</p>
                </div>
              </>
            ) : (
              <p className="bind-desc">
                你们已绑定关系，现在可以开始使用聊天、任务、小屋等功能！
              </p>
            )}
            <button
              className="btn-primary btn-full"
              onClick={() => navigate('/chat')}
            >
              <span className="btn-icon">💬</span>
              开始聊天
            </button>
          </div>
        )}

        {error && (
          <div className="error-message animate-fade-in">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}
      </div>

      {/* 底部导航 */}
      <BottomNav activeTab="chat" />
    </div>
  );
}
