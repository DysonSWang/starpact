/**
 * 小屋页面 - 装饰购买与展示
 * 移动端优先 + 现代风格
 * 使用 SVG 图标
 */

import { useState, useEffect } from 'react';
import BottomNav from '../components/BottomNav';
import { useAuthStore } from '../stores/useStore';
import {
  FlameIcon, DiamondIcon, EyeIcon, PaletteIcon, ShopIcon,
  BoxIcon, SparkleIcon, HomeIcon, ClockIcon, WarningIcon,
  CheckIcon, CloseIcon,
  LampIcon, PlantIcon, SofaIcon, PictureIcon, CatIcon,
  StarLightsIcon, BlanketIcon, TableIcon, GiftIcon,
  BedIcon, WarmLampIcon, StarStringIcon, CandleIcon,
  PhotoWallIcon, RugIcon, CoupleMugIcon, PottedPlantIcon, CozySofaIcon
} from '../components/Icons';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

interface Decoration {
  id: string;
  name: string;
  description: string;
  price: number;
  warmthBonus: number;
  image: string;
  type: string;
  owned: boolean;
  placed: boolean;
  position: { x: number; y: number } | null;
  rotation: number;
  scale: number;
}

interface Cottage {
  id: string;
  warmthScore: number;
  level: number;
  decorations: Decoration[];
}

interface ShopItem {
  id?: string;
  name: string;
  price: number;
  warmth: number;
  icon: React.FC<{ size?: number; className?: string }>;
}

// 装饰图标映射 - 温馨浪漫风格
const DecorationIconMap: Record<string, React.FC<{ size?: number; className?: string }>> = {
  '温馨台灯': WarmLampIcon,
  '温馨双人床': BedIcon,
  '星星灯串': StarStringIcon,
  '浪漫蜡烛': CandleIcon,
  '浪漫照片墙': PhotoWallIcon,
  '毛绒地毯': RugIcon,
  '情侣杯': CoupleMugIcon,
  '绿植盆栽': PottedPlantIcon,
  '舒适沙发': CozySofaIcon,
  '台灯': LampIcon,
  '植物': PlantIcon,
  '沙发': SofaIcon,
  '画': PictureIcon,
  '猫': CatIcon,
  '星星灯': StarLightsIcon,
  '毛毯': BlanketIcon,
  '茶几': TableIcon,
  '床': BedIcon,
};

const SHOP_ITEMS: ShopItem[] = [
  { name: '温馨双人床', price: 300, warmth: 50, icon: BedIcon },
  { name: '温馨台灯', price: 80, warmth: 15, icon: WarmLampIcon },
  { name: '星星灯串', price: 120, warmth: 25, icon: StarStringIcon },
  { name: '浪漫蜡烛', price: 60, warmth: 12, icon: CandleIcon },
  { name: '浪漫照片墙', price: 100, warmth: 20, icon: PhotoWallIcon },
  { name: '毛绒地毯', price: 90, warmth: 18, icon: RugIcon },
  { name: '情侣杯', price: 50, warmth: 10, icon: CoupleMugIcon },
  { name: '舒适沙发', price: 200, warmth: 35, icon: CozySofaIcon },
  { name: '绿植盆栽', price: 80, warmth: 15, icon: PottedPlantIcon },
];

export default function CottagePage() {
  const { user } = useAuthStore();
  const [cottage, setCottage] = useState<Cottage | null>(null);
  const [ownedDecorations, setOwnedDecorations] = useState<Decoration[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'view' | 'decorate' | 'shop'>('view');
  const [loading, setLoading] = useState(false);
  const [buyingItem, setBuyingItem] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadCottage = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [cottageRes, decorationsRes, balanceRes] = await Promise.all([
        fetch(`${API_BASE_URL}/cottages/my`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE_URL}/cottages/decorations`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE_URL}/rewards/balance`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const cottageData = await cottageRes.json();
      const decorationsData = await decorationsRes.json();
      const balanceData = await balanceRes.json();

      setCottage({
        ...cottageData.cottage,
        decorations: cottageData.cottage.decorations || [],
      });
      setOwnedDecorations(decorationsData.decorations || []);
      setBalance(balanceData.balance || 0);
    } catch (err) {
      setError('加载小屋失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCottage();
  }, [user]);

  const handleBuy = async (item: ShopItem) => {
    if (!user) {
      alert('请先登录');
      return;
    }

    if (balance < item.price) {
      alert('积分不足，完成任务可以获得更多积分哦~');
      return;
    }

    setBuyingItem(item.name);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/cottages/decorations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: item.name,
          description: `温暖度 +${item.warmth}`,
          price: item.price,
          warmthBonus: item.warmth,
          image: item.name, // 使用名称作为标识
          type: 'FURNITURE',
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || '购买失败');
      }

      // 找到对应图标
      const iconKey = Object.keys(DecorationIconMap).find(k => item.name.includes(k.substring(0, 2))) || '';
      const IconComp = DecorationIconMap[iconKey] || BoxIcon;
      alert(`购买成功！`);
      loadCottage(); // 刷新数据
    } catch (err: any) {
      setError(err.message || '购买失败');
      alert(err.message || '购买失败');
    } finally {
      setBuyingItem(null);
    }
  };

  const handlePlace = async (decorationId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/cottages/decorations/${decorationId}/place`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          position: {
            x: Math.random() * 60 + 20,
            y: Math.random() * 40 + 40,
          },
        }),
      });

      if (!res.ok) {
        throw new Error('摆放失败');
      }

      loadCottage(); // 刷新数据
    } catch (err: any) {
      alert(err.message || '摆放失败');
    }
  };

  const handleRemove = async (decorationId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/cottages/decorations/${decorationId}/remove`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error('移除失败');
      }

      loadCottage(); // 刷新数据
    } catch (err: any) {
      alert(err.message || '移除失败');
    }
  };

  const warmthScore = cottage?.warmthScore || 0;
  const level = cottage?.level || 1;
  const exp = warmthScore;
  const expNeeded = level * 100;
  const expPercent = Math.min(100, (warmthScore / expNeeded) * 100);

  const placedDecorations = ownedDecorations.filter((d) => d.placed);
  const unplacedDecorations = ownedDecorations.filter((d) => !d.placed);

  return (
    <div className="page-container cottage-page">
      <div className="app-background" />

      {/* 头部 - 温暖度展示 */}
      <div className="cottage-header glass-card">
        <div className="warmth-display">
          <div className="warmth-icon-large"><FlameIcon size={32} /></div>
          <div className="warmth-info">
            <div className="warmth-score-large">{warmthScore}</div>
            <div className="warmth-level-badge">Lv.{level}</div>
          </div>
          <div className="balance-mini">
            <DiamondIcon size={14} /> {balance}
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
          <span className="tab-icon"><EyeIcon size={18} /></span>
          <span>查看</span>
        </button>
        <button
          className={`tab-btn-modern ${activeTab === 'decorate' ? 'active' : ''}`}
          onClick={() => setActiveTab('decorate')}
        >
          <span className="tab-icon"><PaletteIcon size={18} /></span>
          <span>装扮</span>
        </button>
        <button
          className={`tab-btn-modern ${activeTab === 'shop' ? 'active' : ''}`}
          onClick={() => setActiveTab('shop')}
        >
          <span className="tab-icon"><ShopIcon size={18} /></span>
          <span>商店</span>
        </button>
      </div>

      {/* 小屋展示区 */}
      {activeTab === 'view' && (
        <div className="cottage-view-modern glass-card">
          <div className="cottage-scene-modern">
            {/* 窗户月光效果 */}
            <div className="cottage-windows">
              <div className="window" />
              <div className="window" />
            </div>

            {/* 墙壁装饰 */}
            <div className="cottage-wall-pattern" />

            {/* 漂浮光粒子 */}
            <div className="cottage-particles">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="particle" />
              ))}
            </div>

            {/* 温馨氛围光 */}
            <div className="cottage-ambient-glow" />

            {/* 背景 */}
            <div className="cottage-background-modern">
              <div className="cottage-house"><HomeIcon size={80} /></div>
              <div className="cottage-floor" />
            </div>

            {/* 壁炉光效 */}
            <div className="cottage-fireplace" />

            {/* 装饰物 */}
            {placedDecorations.map((dec) => {
              // 精确匹配图标
              const IconComp = DecorationIconMap[dec.name] || BoxIcon;

              // 根据装饰类型添加特殊样式和动画
              let extraClass = '';
              if (dec.name.includes('星星灯') || dec.name.includes('Star')) {
                extraClass = 'star-lights';
              } else if (dec.name.includes('床')) {
                extraClass = 'bed-decoration';
              } else if (dec.name.includes('蜡烛')) {
                extraClass = 'candle-glow';
              } else if (dec.name.includes('台灯') || dec.name.includes('温馨')) {
                extraClass = 'lamp-glow';
              } else if (dec.name.includes('猫')) {
                extraClass = 'cat-decoration';
              } else if (dec.name.includes('植物') || dec.name.includes('绿植')) {
                extraClass = 'plant-decoration';
              }

              return (
                <div
                  key={dec.id}
                  className={`cottage-decoration-modern ${extraClass}`}
                  style={{
                    left: dec.position?.x ? `${dec.position.x}%` : `${Math.random() * 60 + 20}%`,
                    top: dec.position?.y ? `${dec.position.y}%` : `${Math.random() * 40 + 40}%`,
                  }}
                >
                  <span className="decoration-svg"><IconComp size={44} /></span>
                </div>
              );
            })}
          </div>

          {/* 小屋信息 */}
          <div className="cottage-info-cards">
            <div className="info-card glass-card">
              <div className="info-card-icon"><BoxIcon size={24} /></div>
              <div className="info-card-content">
                <div className="info-card-value">{ownedDecorations.length}</div>
                <div className="info-card-label">装饰总数</div>
              </div>
            </div>
            <div className="info-card glass-card">
              <div className="info-card-icon"><SparkleIcon size={24} /></div>
              <div className="info-card-content">
                <div className="info-card-value">{placedDecorations.length}</div>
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

          {loading ? (
            <div className="empty-state-modern glass-card">
              <div className="empty-icon-large"><ClockIcon size={48} /></div>
              <p className="empty-text-modern">加载中...</p>
            </div>
          ) : ownedDecorations.length === 0 ? (
            <div className="empty-state-modern glass-card">
              <div className="empty-icon-large"><BoxIcon size={48} /></div>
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
              {ownedDecorations.map((dec) => {
                const iconKey = Object.keys(DecorationIconMap).find(k =>
                  dec.name.includes(k.substring(0, 2))
                ) || '';
                const IconComp = DecorationIconMap[iconKey] || BoxIcon;
                return (
                  <div key={dec.id} className="decoration-card-modern glass-card">
                    <div className="decoration-card-icon"><IconComp size={32} /></div>
                    <div className="decoration-card-info">
                      <div className="decoration-card-name">{dec.name}</div>
                      <div className="decoration-card-warmth">
                        <FlameIcon size={12} /> +{dec.warmthBonus}
                      </div>
                    </div>
                    <div className="decoration-card-status">
                      {dec.placed ? (
                        <button
                          className="btn-small btn-secondary"
                          onClick={() => handleRemove(dec.id)}
                        >
                          移除
                        </button>
                      ) : (
                        <button
                          className="btn-small btn-primary"
                          onClick={() => handlePlace(dec.id)}
                        >
                          摆放
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 商店面板 */}
      {activeTab === 'shop' && (
        <div className="shop-panel-modern">
          <h3 className="panel-title-modern">装饰商店</h3>
          <div className="shop-grid-modern">
            {SHOP_ITEMS.map((item, index) => {
              const owned = ownedDecorations.some(
                (d) => d.name === item.name
              );
              return (
                <div key={index} className="shop-item-card glass-card">
                  <div className="shop-item-icon"><item.icon size={32} /></div>
                  <div className="shop-item-info">
                    <div className="shop-item-name">{item.name}</div>
                    <div className="shop-item-warmth">
                      <FlameIcon size={12} /> +{item.warmth}
                    </div>
                  </div>
                  <div className="shop-item-price">
                    <DiamondIcon size={14} /> {item.price}
                  </div>
                  {owned ? (
                    <button className="btn-buy" disabled>
                      已拥有 <CheckIcon size={12} />
                    </button>
                  ) : (
                    <button
                      className={`btn-buy ${buyingItem === item.name ? 'loading' : ''}`}
                      onClick={() => handleBuy(item)}
                      disabled={buyingItem === item.name || balance < item.price}
                    >
                      {buyingItem === item.name ? '购买中...' : '购买'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 底部导航 */}
      <BottomNav activeTab="cottage" />
    </div>
  );
}
