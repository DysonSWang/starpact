/**
 * 奖励页面 - 积分兑换
 */

import { useState, useEffect } from 'react';
import BottomNav from '../components/BottomNav';
import { useRewardStore, useAuthStore } from '../stores/useStore';

export default function RewardsPage() {
  const { user } = useAuthStore();
  const { balance, items, redemptions, loading, error, loadBalance, loadItems, loadRedemptions, redeemItem } = useRewardStore();
  const [activeTab, setActiveTab] = useState<'shop' | 'history'>('shop');
  const [redeemingId, setRedeemingId] = useState<string | null>(null);

  // 加载数据
  useEffect(() => {
    loadBalance();
    loadItems();
  }, []);

  useEffect(() => {
    if (activeTab === 'history') {
      loadRedemptions();
    }
  }, [activeTab]);

  const handleRedeem = async (itemId: string, price: number) => {
    if (!user) {
      alert('请先登录');
      return;
    }

    if (balance && balance.balance < price) {
      alert('积分不足，完成任务可以获得更多积分哦~');
      return;
    }

    setRedeemingId(itemId);
    try {
      await redeemItem(itemId, 1);
      alert('兑换成功！');
    } catch (error: any) {
      alert('兑换失败：' + (error.message || '请稍后重试'));
    } finally {
      setRedeemingId(null);
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING': return '处理中';
      case 'COMPLETED': return '已完成';
      case 'CANCELLED': return '已取消';
      default: return status;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'PENDING': return 'redemption-status-pending';
      case 'COMPLETED': return 'redemption-status-completed';
      case 'CANCELLED': return 'redemption-status-cancelled';
      default: return '';
    }
  };

  return (
    <div className="page-container">
      <div className="app-background" />

      {/* 头部 */}
      <div className="page-header">
        <h1 className="page-title">💎 积分奖励</h1>
      </div>

      {/* 积分余额卡片 */}
      <div className="balance-card glass-card">
        <div className="balance-header">
          <span className="balance-icon">💎</span>
          <span className="balance-label">我的积分</span>
        </div>
        <div className="balance-value">
          {loading ? (
            <span className="loading-text">加载中...</span>
          ) : error ? (
            <span className="error-text">{error}</span>
          ) : (
            <span className="balance-number">{balance?.balance || 0}</span>
          )}
        </div>
        <div className="balance-stats">
          <div className="stat-item">
            <span className="stat-label">累计获得</span>
            <span className="stat-value">{balance?.totalEarned || 0}</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-label">累计消耗</span>
            <span className="stat-value">{balance?.totalSpent || 0}</span>
          </div>
        </div>
        <div className="balance-tips">
          💡 完成任务可获得积分，积分可兑换精美奖励
        </div>
      </div>

      {/* 选项卡 */}
      <div className="tab-bar">
        <button
          className={`tab-btn ${activeTab === 'shop' ? 'active' : ''}`}
          onClick={() => setActiveTab('shop')}
        >
          兑换商城
        </button>
        <button
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          兑换记录
        </button>
      </div>

      {/* 兑换商城 */}
      {activeTab === 'shop' && (
        <div className="rewards-shop">
          {loading && items.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">⏳</div>
              <p className="empty-text">加载中...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏪</div>
              <p className="empty-text">暂无可兑换奖励</p>
              <p className="empty-hint">敬请期待更多精彩奖励~</p>
            </div>
          ) : (
            <div className="rewards-grid">
              {items.map((item) => (
                <div key={item.id} className="reward-card glass-card">
                  <div className="reward-icon">
                    {item.icon || '🎁'}
                  </div>
                  <h3 className="reward-name">{item.name}</h3>
                  <p className="reward-description">{item.description}</p>
                  <div className="reward-footer">
                    <span className="reward-price">
                      💎 {item.price}
                    </span>
                    <button
                      className={`btn-small btn-primary ${redeemingId === item.id ? 'loading' : ''}`}
                      onClick={() => handleRedeem(item.id, item.price)}
                      disabled={redeemingId === item.id || (balance && balance.balance < item.price)}
                    >
                      {redeemingId === item.id ? '兑换中...' : '兑换'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 兑换历史 */}
      {activeTab === 'history' && (
        <div className="redemptions-list">
          {loading && redemptions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">⏳</div>
              <p className="empty-text">加载中...</p>
            </div>
          ) : redemptions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <p className="empty-text">暂无兑换记录</p>
              <p className="empty-hint">去兑换商城挑选心仪的奖励吧~</p>
            </div>
          ) : (
            redemptions.map((redemption) => (
              <div key={redemption.id} className="redemption-card glass-card">
                <div className="redemption-header">
                  <span className="redemption-icon">{redemption.item?.name?.charAt(0) || '🎁'}</span>
                  <div className="redemption-info">
                    <h4 className="redemption-name">{redemption.item?.name || '未知商品'}</h4>
                    <span className={`redemption-status ${getStatusClass(redemption.status)}`}>
                      {getStatusText(redemption.status)}
                    </span>
                  </div>
                  <span className="redemption-price">-💎 {redemption.totalPrice}</span>
                </div>
                <div className="redemption-footer">
                  <span className="redemption-date">
                    {new Date(redemption.createdAt).toLocaleDateString('zh-CN')}
                  </span>
                  <span className="redemption-quantity">x{redemption.quantity}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 底部导航 */}
      <BottomNav activeTab="rewards" />
    </div>
  );
}
