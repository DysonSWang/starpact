/**
 * 小屋页面 - 整合 D-S 项目 CottageView 优秀设计
 * 移动端优先 + 现代风格
 */

import { useState } from 'react';
import BottomNav from '../components/BottomNav';
import { useCottageStore } from '../stores/useStore';

export default function CottagePage() {
  const { decorations, warmthScore, level, exp } = useCottageStore();
  const [activeTab, setActiveTab] = useState<'view' | 'decorate' | 'shop'>('view');

  const expNeeded = level * 100;
  const expPercent = Math.min(100, (warmthScore / expNeeded) * 100);

  return (
    <div className="page-container cottage-page">
      <div className="app-background" />
      
      {/* 头部 - 温暖度展示 */}
      <div className="cottage-header glass-card">
        <div className="warmth-display">
          <div className="warmth-icon-large">🔥</div>
          <div className="warmth-info">
            <div className="warmth-score-large">{warmthScore}</div>
            <div className="warmth-level-badge">Lv.{level}</div>
          </div>
        </div>
        
        {/* 经验条 */}
        <div className="exp-bar-container">
          <div className="exp-bar">
            <div 
              className="exp-bar-fill" 
              style={{ width: `${expPercent}%` }}
            />
          </div>
          <div className="exp-text">
            {exp} / {expNeeded} 经验
          </div>
        </div>
      </div>

      {/* 标签切换 */}
      <div className="tab-bar-modern">
        <button 
          className={`tab-btn-modern ${activeTab === 'view' ? 'active' : ''}`}
          onClick={() => setActiveTab('view')}
        >
          <span className="tab-icon">👀</span>
          <span>查看</span>
        </button>
        <button 
          className={`tab-btn-modern ${activeTab === 'decorate' ? 'active' : ''}`}
          onClick={() => setActiveTab('decorate')}
        >
          <span className="tab-icon">🎨</span>
          <span>装扮</span>
        </button>
        <button 
          className={`tab-btn-modern ${activeTab === 'shop' ? 'active' : ''}`}
          onClick={() => setActiveTab('shop')}
        >
          <span className="tab-icon">🛍️</span>
          <span>商店</span>
        </button>
      </div>

      {/* 小屋展示区 */}
      {activeTab === 'view' && (
        <div className="cottage-view-modern glass-card">
          <div className="cottage-scene-modern">
            {/* 背景 */}
            <div className="cottage-background-modern">
              <div className="cottage-house">🏠</div>
              <div className="cottage-floor" />
            </div>
            
            {/* 装饰物 */}
            {decorations.filter(d => d.placed).map(dec => (
              <div 
                key={dec.id} 
                className="cottage-decoration-modern"
                style={{
                  left: dec.x || `${Math.random() * 60 + 20}%`,
                  top: dec.y || `${Math.random() * 40 + 40}%`,
                }}
              >
                <span className="decoration-emoji">{dec.emoji}</span>
              </div>
            ))}
          </div>
          
          {/* 小屋信息 */}
          <div className="cottage-info-cards">
            <div className="info-card glass-card">
              <div className="info-card-icon">📦</div>
              <div className="info-card-content">
                <div className="info-card-value">{decorations.length}</div>
                <div className="info-card-label">装饰总数</div>
              </div>
            </div>
            <div className="info-card glass-card">
              <div className="info-card-icon">✨</div>
              <div className="info-card-content">
                <div className="info-card-value">{decorations.filter(d => d.placed).length}</div>
                <div className="info-card-label">已摆放</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 装扮面板 */}
      {activeTab === 'decorate' && (
        <div className="decorate-panel-modern">
          <h3 className="panel-title-modern">我的装饰</h3>
          
          {decorations.length === 0 ? (
            <div className="empty-state-modern glass-card">
              <div className="empty-icon-large">📦</div>
              <p className="empty-text-modern">还没有装饰</p>
              <button 
                className="btn-primary"
                onClick={() => setActiveTab('shop')}
              >
                去商店逛逛
              </button>
            </div>
          ) : (
            <div className="decorations-grid-modern">
              {decorations.map(dec => (
                <div key={dec.id} className="decoration-card-modern glass-card">
                  <div className="decoration-card-icon">{dec.emoji}</div>
                  <div className="decoration-card-info">
                    <div className="decoration-card-name">{dec.name}</div>
                    <div className="decoration-card-warmth">
                      🔥 +{dec.warmth}
                    </div>
                  </div>
                  <div className="decoration-card-status">
                    {dec.placed ? (
                      <span className="status-badge placed">已摆放</span>
                    ) : (
                      <span className="status-badge">未摆放</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 商店面板 */}
      {activeTab === 'shop' && (
        <div className="shop-panel-modern">
          <h3 className="panel-title-modern">装饰商店</h3>
          <div className="shop-grid-modern">
            {/* 示例商品 */}
            {[
              { name: '温馨台灯', price: 50, warmth: 10, icon: '💡' },
              { name: '绿植盆栽', price: 80, warmth: 15, icon: '🌿' },
              { name: '舒适沙发', price: 150, warmth: 25, icon: '🛋️' },
              { name: '装饰画', price: 60, warmth: 12, icon: '🖼️' },
              { name: '小猫咪', price: 200, warmth: 30, icon: '🐱' },
              { name: '星星灯', price: 100, warmth: 20, icon: '✨' },
            ].map((item, index) => (
              <div key={index} className="shop-item-card glass-card">
                <div className="shop-item-icon">{item.icon}</div>
                <div className="shop-item-info">
                  <div className="shop-item-name">{item.name}</div>
                  <div className="shop-item-warmth">🔥 +{item.warmth}</div>
                </div>
                <div className="shop-item-price">
                  💎 {item.price}
                </div>
                <button className="btn-buy">购买</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 底部导航 */}
      <BottomNav activeTab="cottage" />
    </div>
  );
}
