/**
 * 任务页面 - 我执行的 / Ta执行的两个Tab + 状态过滤
 */

import { useState, useEffect } from 'react';
import BottomNav from '../components/BottomNav';
import { useTaskStore, useRelationshipStore } from '../stores/useStore';
import {
  PlusIcon, CheckIcon, CloseIcon, WarningIcon, ClockIcon,
  CalendarIcon, TrophyIcon, UsersIcon,
  DiamondIcon, SparkleIcon, UserIcon
} from '../components/Icons';

const ASSIGNEE_OPTIONS = [
  { value: 'SELF', label: '己方执行' },
  { value: 'PARTNER', label: '对方执行' },
  { value: 'BOTH', label: '双方执行' },
];

type AssigneeType = 'SELF' | 'PARTNER' | 'BOTH';

const MINE_FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '进行中' },
  { key: 'reviewing', label: '待审核' },
  { key: 'rejected', label: '已拒绝' },
  { key: 'completed', label: '已完成' },
];

const PARTNER_FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '进行中' },
  { key: 'reviewing', label: '待审核' },
  { key: 'approved', label: '已通过' },
  { key: 'rejected', label: '已拒绝' },
];

export default function TasksPage() {
  const { tasks, loading, error, loadTasks, completeTask, createTask, reviewTask } = useTaskStore();
  const { relationship } = useRelationshipStore();
  const [tab, setTab] = useState<'mine' | 'partner'>('mine');
  const [mineFilter, setMineFilter] = useState('pending');
  const [partnerFilter, setPartnerFilter] = useState('pending');
  const [reviewingTask, setReviewingTask] = useState<any>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskType, setNewTaskType] = useState('DAILY');
  const [newTaskReward, setNewTaskReward] = useState(10);
  const [newTaskAssignee, setNewTaskAssignee] = useState<AssigneeType>('SELF');
  const [creating, setCreating] = useState(false);
  const [reviewResult, setReviewResult] = useState<{actual: number; original: number; approved: boolean} | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);
  const [completeNote, setCompleteNote] = useState('');
  const [completeImages, setCompleteImages] = useState<string[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => { loadTasks(); }, []);

  // 判断任务是否是我执行的
  const isMyTask = (task: any): boolean => task.assigneeType !== 'PARTNER';

  // 判断任务是否是ta执行的
  const isPartnerTask = (task: any): boolean => task.assigneeType === 'PARTNER';

  // 我执行的任务
  const myTasks = tasks.filter(t => {
    if (!isMyTask(t)) return false;
    if (mineFilter === 'all') return true;
    if (mineFilter === 'pending') return t.status === 'PENDING';
    if (mineFilter === 'reviewing') return t.status === 'COMPLETED';
    if (mineFilter === 'rejected') return t.status === 'REJECTED';
    if (mineFilter === 'completed') return t.status === 'APPROVED';
    return false;
  });

  // ta执行的任务（我创建的PARTNER模式 + 对方的BOTH模式COMPLETED）
  const partnerTasks = tasks.filter(t => {
    if (!isPartnerTask(t)) return false;
    if (partnerFilter === 'all') return true;
    if (partnerFilter === 'pending') return t.status === 'PENDING';
    if (partnerFilter === 'reviewing') return t.status === 'COMPLETED';
    if (partnerFilter === 'approved') return t.status === 'APPROVED';
    if (partnerFilter === 'rejected') return t.status === 'REJECTED';
    return false;
  });

  // ta执行的任务计数
  const partnerPendingCount = tasks.filter(t => isPartnerTask(t) && t.status === 'PENDING').length;
  const partnerReviewCount = tasks.filter(t => isPartnerTask(t) && t.status === 'COMPLETED').length;
  const partnerApprovedCount = tasks.filter(t => isPartnerTask(t) && t.status === 'APPROVED').length;
  const partnerRejectedCount = tasks.filter(t => isPartnerTask(t) && t.status === 'REJECTED').length;

  const handleComplete = async () => {
    if (!completingTaskId) return;
    try {
      // TODO: Submit completeNote and completeImages to API if supported
      await completeTask(completingTaskId);
      setShowCompleteModal(false);
      setCompletingTaskId(null);
      setCompleteNote('');
      setCompleteImages([]);
    } catch (e) { console.error(e); }
  };

  const handleOpenComplete = (taskId: string) => {
    setCompletingTaskId(taskId);
    setShowCompleteModal(true);
    setCompleteNote('');
    setCompleteImages([]);
  };

  const handleUploadCompleteImage = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setUploadingImage(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/upload/image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setCompleteImages([...completeImages, data.url]);
      }
    } catch (e) { console.error(e); } finally { setUploadingImage(false); }
  };

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) handleUploadCompleteImage(file);
    };
    input.click();
  };

  const handleReview = async (approved: boolean) => {
    if (!reviewingTask) return;
    try {
      const result = await reviewTask(reviewingTask.id, approved, reviewComment);
      setReviewingTask(null);
      if (result?.actualRewardPoints !== undefined) {
        setReviewResult({ actual: result.actualRewardPoints, original: result.originalRewardPoints, approved });
        setTimeout(() => setReviewResult(null), 3000);
      }
    } catch (e) { console.error(e); }
  };

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) return;
    setCreating(true);
    try {
      const task = await createTask(
        newTaskTitle, newTaskDescription, newTaskType, newTaskReward,
        newTaskAssignee === 'BOTH',
        newTaskAssignee === 'BOTH' || newTaskAssignee === 'PARTNER' ? relationship?.id || null : null,
        false, newTaskAssignee
      );
      useTaskStore.getState().addTask({ ...task, status: 'PENDING', isShared: task.isShared, relationshipId: task.relationshipId, useOwnPoints: false, rewardPayerId: task.rewardPayerId });
      setShowCreateModal(false);
      setNewTaskTitle(''); setNewTaskDescription(''); setNewTaskType('DAILY'); setNewTaskReward(10); setNewTaskAssignee('SELF');
    } catch (e) { alert('创建失败'); } finally { setCreating(false); }
  };

  const getStatusConfig = (status: string) => {
    if (status === 'PENDING') return { label: '进行中', bg: '#FFF7ED', color: '#F97316' };
    if (status === 'COMPLETED') return { label: '待审核', bg: '#F0FDF4', color: '#22C55E' };
    if (status === 'APPROVED') return { label: '已完成', bg: '#EFF6FF', color: '#3B82F6' };
    if (status === 'REJECTED') return { label: '已拒绝', bg: '#FEF2F2', color: '#EF4444' };
    return { label: status, bg: '#F4F4F5', color: '#71717A' };
  };

  const getTypeLabel = (type: string) => {
    if (type === 'WEEKLY') return '每周';
    if (type === 'CHALLENGE') return '挑战';
    return '每日';
  };

  const displayedTasks = tab === 'mine' ? myTasks : partnerTasks;

  return (
    <div className="page-container" style={{ background: '#F5F5F5' }}>
      {/* 顶部栏 */}
      <header style={{ background: '#FFFFFF', padding: '12px 16px', paddingTop: 'max(12px, env(safe-area-inset-top))', borderBottom: '1px solid #E5E5E5', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <h1 style={{ fontSize: '17px', fontWeight: 600, color: '#1a1a1a', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#E11D48', display: 'flex' }}><TrophyIcon size={20} /></span>
          关系任务
        </h1>
        <button onClick={() => setShowCreateModal(true)} style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#07C160', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <PlusIcon size={18} />
        </button>
      </header>

      {/* Tab切换 */}
      <div style={{ background: '#FFFFFF', display: 'flex', borderBottom: '1px solid #E5E5E5' }}>
        <button onClick={() => setTab('mine')} style={{ flex: 1, padding: '14px 0', background: 'none', border: 'none', borderBottom: tab === 'mine' ? '3px solid #E11D48' : '3px solid transparent', color: tab === 'mine' ? '#E11D48' : '#666', fontSize: '15px', fontWeight: tab === 'mine' ? 600 : 400, cursor: 'pointer' }}>
          我执行的
        </button>
        <button onClick={() => setTab('partner')} style={{ flex: 1, padding: '14px 0', background: 'none', border: 'none', borderBottom: tab === 'partner' ? '3px solid #E11D48' : '3px solid transparent', color: tab === 'partner' ? '#E11D48' : '#666', fontSize: '15px', fontWeight: tab === 'partner' ? 600 : 400, cursor: 'pointer' }}>
          Ta执行的
        </button>
      </div>

      {/* 状态筛选 */}
      <div style={{ background: '#FFFFFF', padding: '8px 12px', display: 'flex', gap: '8px', borderBottom: '1px solid #F0F0F0', overflowX: 'auto' }}>
        {(tab === 'mine' ? MINE_FILTERS : PARTNER_FILTERS).map(f => (
          <button
            key={f.key}
            onClick={() => tab === 'mine' ? setMineFilter(f.key) : setPartnerFilter(f.key)}
            style={{
              padding: '6px 14px',
              borderRadius: '16px',
              fontSize: '13px',
              border: 'none',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              background: (tab === 'mine' ? mineFilter : partnerFilter) === f.key ? '#E11D48' : '#F4F4F5',
              color: (tab === 'mine' ? mineFilter : partnerFilter) === f.key ? '#FFF' : '#666',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 任务列表 */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
            <ClockIcon size={32} />
            <p style={{ margin: '12px 0 0', fontSize: '14px' }}>加载中...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
            <WarningIcon size={32} />
            <p style={{ margin: '12px 0 0', fontSize: '14px' }}>{error}</p>
          </div>
        ) : displayedTasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#999' }}>
            <span style={{ opacity: 0.5, display: 'block' }}><CalendarIcon size={48} /></span>
            <p style={{ margin: '16px 0', fontSize: '15px', color: '#666' }}>
              {tab === 'mine' ? (mineFilter === 'all' ? '还没有任务' : '暂无此类任务') : (partnerFilter === 'all' ? '还没有任务' : '暂无此类任务')}
            </p>
            {tab === 'mine' && mineFilter !== 'completed' && mineFilter !== 'rejected' && (
              <button onClick={() => setShowCreateModal(true)} style={{ padding: '10px 24px', background: '#E11D48', color: '#fff', border: 'none', borderRadius: '20px', fontSize: '14px', cursor: 'pointer' }}>
                创建任务
              </button>
            )}
          </div>
        ) : (
          displayedTasks.map(task => {
            const statusConfig = getStatusConfig(task.status);
            return (
              <div key={task.id} style={{ background: '#FFF', borderRadius: '8px', padding: '14px', marginBottom: '10px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', borderLeft: task.status === 'REJECTED' ? '3px solid #EF4444' : '3px solid transparent' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', background: '#FEF3C7', color: '#D97706' }}>
                      {getTypeLabel(task.type)}
                    </span>
                    {task.assigneeType !== 'SELF' && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', background: '#F3E8FF', color: '#9333EA' }}>
                        <UserIcon size={10} /> {task.assigneeType === 'PARTNER' ? '对方执行' : '双方执行'}
                      </span>
                    )}
                  </div>
                  <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '11px', ...statusConfig }}>
                    {statusConfig.label}
                  </span>
                </div>

                <h3 style={{ fontSize: '15px', fontWeight: 500, color: '#1a1a1a', margin: '0 0 6px', lineHeight: 1.4 }}>{task.title}</h3>
                {task.description && <p style={{ fontSize: '13px', color: '#666', margin: '0 0 10px', lineHeight: 1.4 }}>{task.description}</p>}

                {task.status === 'REJECTED' && task.reviewComment && (
                  <div style={{ padding: '8px 10px', background: '#FEF2F2', borderRadius: '6px', marginBottom: '10px', fontSize: '13px', color: '#DC2626' }}>
                    <strong>拒绝原因：</strong>{task.reviewComment}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#E11D48' }}>
                    <DiamondIcon size={14} /> {task.rewardPoints} 积分
                  </span>

                  {tab === 'mine' && task.status === 'PENDING' && (
                    <button onClick={() => handleOpenComplete(task.id)} style={{ padding: '6px 16px', background: '#07C160', color: '#fff', border: 'none', borderRadius: '16px', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckIcon size={14} /> 完成
                    </button>
                  )}

                  {tab === 'partner' && task.status === 'COMPLETED' && (
                    <button onClick={() => { setReviewingTask(task); setReviewComment(''); }} style={{ padding: '6px 16px', background: '#3B82F6', color: '#fff', border: 'none', borderRadius: '16px', fontSize: '13px', cursor: 'pointer' }}>
                      审核
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div style={{ height: '60px' }} />
      <BottomNav activeTab="tasks" />

      {/* 创建任务模态框 */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-end', zIndex: 1000 }} onClick={() => setShowCreateModal(false)}>
          <div style={{ background: '#FFF', borderRadius: '16px 16px 0 0', width: '100%', maxHeight: '85vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid #EEE' }}>
              <span style={{ fontSize: '17px', fontWeight: 600, color: '#1a1a1a' }}>创建新任务</span>
              <button onClick={() => setShowCreateModal(false)} style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#F5F5F5', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#666', display: 'flex' }}><CloseIcon size={16} /></span>
              </button>
            </div>

            <div style={{ padding: '16px', overflowY: 'auto', flex: 1 }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', color: '#666', marginBottom: '8px' }}>执行方</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {ASSIGNEE_OPTIONS.map(opt => (
                    <label key={opt.value} onClick={() => setNewTaskAssignee(opt.value as AssigneeType)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '8px', border: newTaskAssignee === opt.value ? '2px solid #07C160' : '2px solid #E5E5E5', background: newTaskAssignee === opt.value ? '#F0FDF4' : '#FFF', cursor: 'pointer' }}>
                      <div style={{ width: '18px', height: '18px', borderRadius: '50%', border: newTaskAssignee === opt.value ? '2px solid #07C160' : '2px solid #CCC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {newTaskAssignee === opt.value && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#07C160' }} />}
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: '#333' }}>{opt.label}</div>
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', color: '#666', marginBottom: '6px' }}>任务标题 *</label>
                <input type="text" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} placeholder="例如：每天说一件感谢对方的事" style={{ width: '100%', padding: '10px 12px', fontSize: '15px', border: '1px solid #E5E5E5', borderRadius: '8px', outline: 'none', boxSizing: 'border-box' }} />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', color: '#666', marginBottom: '6px' }}>任务描述</label>
                <textarea value={newTaskDescription} onChange={e => setNewTaskDescription(e.target.value)} placeholder="详细描述任务内容..." rows={2} style={{ width: '100%', padding: '10px 12px', fontSize: '15px', border: '1px solid #E5E5E5', borderRadius: '8px', outline: 'none', boxSizing: 'border-box', resize: 'none' }} />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '14px', color: '#666', marginBottom: '6px' }}>任务类型</label>
                  <select value={newTaskType} onChange={e => setNewTaskType(e.target.value)} style={{ width: '100%', padding: '10px 12px', fontSize: '15px', border: '1px solid #E5E5E5', borderRadius: '8px', outline: 'none', background: '#FFF', boxSizing: 'border-box' }}>
                    <option value="DAILY">每日任务</option>
                    <option value="WEEKLY">每周任务</option>
                    <option value="CHALLENGE">挑战任务</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '14px', color: '#666', marginBottom: '6px' }}>奖励积分</label>
                  <input type="number" value={newTaskReward} onChange={e => setNewTaskReward(Number(e.target.value))} min={1} style={{ width: '100%', padding: '10px 12px', fontSize: '15px', border: '1px solid #E5E5E5', borderRadius: '8px', outline: 'none', boxSizing: 'border-box' }} />
                </div>
              </div>
            </div>

            <div style={{ padding: '12px 16px', paddingBottom: 'max(12px, env(safe-area-inset-bottom))', borderTop: '1px solid #EEE' }}>
              <button onClick={handleCreateTask} disabled={creating || !newTaskTitle.trim()} style={{ width: '100%', padding: '14px', fontSize: '16px', fontWeight: 500, background: creating ? '#CCC' : '#07C160', color: '#FFF', border: 'none', borderRadius: '8px', cursor: creating ? 'not-allowed' : 'pointer' }}>
                {creating ? '创建中...' : '创建任务'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 完成任务模态框 */}
      {showCompleteModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-end', zIndex: 1000 }} onClick={() => setShowCompleteModal(false)}>
          <div style={{ background: '#FFF', borderRadius: '16px 16px 0 0', width: '100%', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #EEE' }}>
              <button onClick={() => setShowCompleteModal(false)} style={{ background: 'none', border: 'none', fontSize: '15px', color: '#666', cursor: 'pointer' }}>取消</button>
              <span style={{ fontSize: '17px', fontWeight: 600, color: '#1a1a1a' }}>完成任务</span>
              <button onClick={() => handleComplete()} disabled={completingTaskId === null} style={{ background: 'none', border: 'none', fontSize: '15px', color: '#07C160', fontWeight: 600, cursor: completingTaskId ? 'pointer' : 'not-allowed', opacity: completingTaskId ? 1 : 0.5 }}>完成</button>
            </div>
            <div style={{ padding: '16px', maxHeight: '60vh', overflowY: 'auto' }}>
              <textarea
                value={completeNote}
                onChange={e => setCompleteNote(e.target.value)}
                placeholder="填写完成说明...（选填）"
                rows={3}
                style={{ width: '100%', padding: '12px', fontSize: '15px', border: '1px solid #E5E5E5', borderRadius: '8px', outline: 'none', resize: 'none', boxSizing: 'border-box', lineHeight: 1.5 }}
              />
              <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {completeImages.map((url, idx) => (
                  <div key={idx} style={{ position: 'relative', width: '80px', height: '80px' }}>
                    <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                    <button onClick={() => setCompleteImages(completeImages.filter((_, i) => i !== idx))} style={{ position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', color: '#FFF', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
                  </div>
                ))}
                <button onClick={handleImageUpload} disabled={uploadingImage} style={{ width: '80px', height: '80px', background: '#F5F5F5', border: '1px dashed #DDD', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: uploadingImage ? 'not-allowed' : 'pointer', opacity: uploadingImage ? 0.5 : 1 }}>
                  {uploadingImage ? (
                    <span style={{ fontSize: '20px' }}>...</span>
                  ) : (
                    <>
                      <span style={{ fontSize: '20px', color: '#07C160' }}>+</span>
                      <span style={{ fontSize: '11px', color: '#999', marginTop: '2px' }}>图片</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 审核模态框 */}
      {reviewingTask && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setReviewingTask(null)}>
          <div style={{ background: '#FFF', borderRadius: '12px', width: '85%', maxWidth: '320px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '20px 16px 16px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 600, color: '#1a1a1a', margin: '0 0 8px' }}>审核任务</h3>
              <p style={{ fontSize: '14px', color: '#666', margin: '0 0 12px' }}>「{reviewingTask.title}」</p>
              <textarea value={reviewComment} onChange={e => setReviewComment(e.target.value)} placeholder="写点鼓励的话吧...（拒绝时请说明原因）" rows={2} style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #E5E5E5', borderRadius: '6px', outline: 'none', resize: 'none', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'flex', borderTop: '1px solid #EEE' }}>
              <button onClick={() => handleReview(false)} style={{ flex: 1, padding: '14px', fontSize: '15px', background: '#FFF', border: 'none', color: '#EF4444', cursor: 'pointer' }}>拒绝</button>
              <button onClick={() => handleReview(true)} style={{ flex: 1, padding: '14px', fontSize: '15px', background: '#07C160', border: 'none', color: '#FFF', cursor: 'pointer' }}>通过</button>
            </div>
          </div>
        </div>
      )}

      {/* 审核结果提示 */}
      {reviewResult && (
        <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: reviewResult.approved ? '#07C160' : '#EF4444', color: '#FFF', padding: '24px 40px', borderRadius: '12px', zIndex: 2000, textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
          <span style={{ marginBottom: '8px', display: 'block' }}><CheckIcon size={36} /></span>
          <div style={{ fontSize: '18px', fontWeight: 600 }}>{reviewResult.approved ? '审核通过' : '审核拒绝'}</div>
          {reviewResult.approved && <div style={{ fontSize: '14px', marginTop: '4px' }}>获得 {reviewResult.actual} 积分</div>}
        </div>
      )}
    </div>
  );
}
