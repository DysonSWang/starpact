/**
 * 任务页面
 * 使用 SVG 图标
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { useTaskStore, useAuthStore, useRelationshipStore } from '../stores/useStore';
import {
  PlusIcon, CheckIcon, CloseIcon, WarningIcon, ClockIcon,
  CalendarIcon, CalendarWeekIcon, TrophyIcon, UsersIcon,
  DiamondIcon, FlameIcon, SparkleIcon
} from '../components/Icons';

export default function TasksPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { relationship } = useRelationshipStore();
  const { tasks, loading, error, loadTasks, completeTask, createTask, reviewTask } = useTaskStore();
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'reviewing' | 'shared'>('all');
  const [reviewingTaskId, setReviewingTaskId] = useState<string | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskType, setNewTaskType] = useState('DAILY');
  const [newTaskReward, setNewTaskReward] = useState(10);
  const [newTaskIsShared, setNewTaskIsShared] = useState(false);
  const [newTaskUseOwnPoints, setNewTaskUseOwnPoints] = useState(false);
  const [creating, setCreating] = useState(false);

  // 加载任务
  useEffect(() => {
    loadTasks();
  }, []);

  // 调试：输出当前任务状态
  useEffect(() => {
    console.log('[TasksPage] 当前任务数:', tasks.length);
    console.log('[TasksPage] 当前筛选:', filter);
    console.log('[TasksPage] 过滤后任务数:', filteredTasks.length);
  }, [tasks, filter]);

  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return task.status === 'PENDING';
    if (filter === 'completed') return task.status === 'COMPLETED' || task.status === 'APPROVED';
    if (filter === 'reviewing') return task.status === 'COMPLETED';  // 待审核的任务
    if (filter === 'shared') return task.isShared;  // 共同任务
    return true;
  });

  const handleComplete = async (taskId: string) => {
    try {
      await completeTask(taskId);
    } catch (error) {
      console.error('完成任务失败:', error);
    }
  };

  const [reviewResult, setReviewResult] = useState<{actual: number; original: number; approved: boolean} | null>(null);

  const handleReview = async (approved: boolean) => {
    if (!reviewingTaskId) return;
    try {
      const result = await reviewTask(reviewingTaskId, approved, reviewComment);
      setReviewingTaskId(null);
      setReviewComment('');
      // 显示奖励结果
      if (result && result.actualRewardPoints !== undefined) {
        setReviewResult({
          actual: result.actualRewardPoints,
          original: result.originalRewardPoints,
          approved
        });
        setTimeout(() => setReviewResult(null), 3000);
      }
    } catch (error) {
      console.error('审核任务失败:', error);
    }
  };

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) {
      alert('任务标题不能为空');
      return;
    }

    setCreating(true);
    try {
      const task = await createTask(
        newTaskTitle,
        newTaskDescription,
        newTaskType,
        newTaskReward,
        newTaskIsShared,
        newTaskIsShared ? relationship?.id : null,
        newTaskUseOwnPoints
      );
      // 手动添加到 store（因为 createTask 只返回任务数据）
      const currentState = useTaskStore.getState();
      currentState.addTask({
        ...task,
        status: 'PENDING',
        isShared: task.isShared,
        relationshipId: task.relationshipId,
        useOwnPoints: task.useOwnPoints,
        rewardPayerId: task.rewardPayerId,
      });
      setShowCreateModal(false);
      setNewTaskTitle('');
      setNewTaskDescription('');
      setNewTaskType('DAILY');
      setNewTaskReward(10);
      setNewTaskIsShared(false);
      setNewTaskUseOwnPoints(false);
    } catch (error: any) {
      alert('创建任务失败：' + (error.message || '请稍后重试'));
    } finally {
      setCreating(false);
    }
  };

  const openCreateModal = () => {
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setNewTaskTitle('');
    setNewTaskDescription('');
    setNewTaskType('DAILY');
    setNewTaskReward(10);
    setNewTaskIsShared(false);
    setNewTaskUseOwnPoints(false);
  };

  return (
    <div className="page-container">
      <div className="app-background" />

      {/* 头部 */}
      <div className="page-header">
        <h1 className="page-title">
          <TrophyIcon size={24} /> 关系任务
        </h1>
        <button className="btn-icon-btn" onClick={openCreateModal} aria-label="创建任务">
          <PlusIcon size={20} />
        </button>
      </div>

      {/* 筛选器 */}
      <div className="filter-bar glass-card">
        <button
          className={`filter-chip ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          全部
        </button>
        <button
          className={`filter-chip ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          进行中
        </button>
        <button
          className={`filter-chip ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          已完成
        </button>
        <button
          className={`filter-chip ${filter === 'reviewing' ? 'active' : ''}`}
          onClick={() => setFilter('reviewing')}
        >
          待审核
        </button>
        <button
          className={`filter-chip ${filter === 'shared' ? 'active' : ''}`}
          onClick={() => setFilter('shared')}
        >
          共同任务
        </button>
      </div>

      {/* 任务列表 */}
      <div className="task-list">
        {loading ? (
          <div className="empty-state">
            <div className="empty-icon"><ClockIcon size={48} /></div>
            <p className="empty-text">加载中...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <div className="empty-icon"><WarningIcon size={48} /></div>
            <p className="empty-text">加载失败：{error}</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><CalendarIcon size={48} /></div>
            <p className="empty-text">还没有任务</p>
            <button className="btn-primary" onClick={openCreateModal}>
              创建第一个任务
            </button>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div key={task.id} className="task-card glass-card">
              <div className="task-header">
                <span className={`task-type-badge task-type-${task.type.toLowerCase()}`}>
                  {task.type === 'DAILY' && <><CalendarIcon size={12} /> 每日</>}
                  {task.type === 'WEEKLY' && <><CalendarWeekIcon size={12} /> 每周</>}
                  {task.type === 'CHALLENGE' && <><TrophyIcon size={12} /> 挑战</>}
                  {task.isShared && <span className="shared-badge"><UsersIcon size={12} /> 共同</span>}
                </span>
                <span className={`task-status-badge task-status-${task.status.toLowerCase()}`}>
                  {task.status === 'PENDING' && <><ClockIcon size={12} /> 进行中</>}
                  {task.status === 'COMPLETED' && <><CheckIcon size={12} /> 已完成</>}
                  {task.status === 'APPROVED' && <><SparkleIcon size={12} /> 已审核</>}
                </span>
              </div>

              <h3 className="task-title">{task.title}</h3>
              <p className="task-description">{task.description}</p>

              <div className="task-footer">
                <span className="task-reward">
                  <DiamondIcon size={14} /> {task.rewardPoints} 积分
                </span>

                {task.status === 'PENDING' && (
                  <button
                    className="btn-small btn-primary"
                    onClick={() => handleComplete(task.id)}
                  >
                    完成 <CheckIcon size={12} />
                  </button>
                )}

                {filter === 'reviewing' && task.status === 'COMPLETED' && (
                  <div className="review-actions">
                    <button
                      className="btn-small btn-primary"
                      onClick={() => {
                        setReviewingTaskId(task.id);
                        setReviewComment('');
                      }}
                    >
                      审核
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* 底部导航 */}
      <BottomNav activeTab="tasks" />

      {/* 创建任务模态框 */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={closeCreateModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">创建新任务</h2>
              <button className="modal-close" onClick={closeCreateModal} aria-label="关闭"><CloseIcon size={20} /></button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label className="form-label" htmlFor="taskTitle">任务标题 *</label>
                <input
                  type="text"
                  id="taskTitle"
                  className="form-input"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="例如：每天说一件感谢对方的事"
                  autoFocus
                  inputMode="text"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="taskDesc">任务描述</label>
                <textarea
                  id="taskDesc"
                  className="form-textarea"
                  value={newTaskDescription}
                  onChange={(e) => setNewTaskDescription(e.target.value)}
                  placeholder="详细描述任务内容..."
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="taskType">任务类型</label>
                <select
                  id="taskType"
                  className="form-select"
                  value={newTaskType}
                  onChange={(e) => setNewTaskType(e.target.value)}
                >
                  <option value="DAILY"><CalendarIcon size={14} /> 每日任务</option>
                  <option value="WEEKLY"><CalendarWeekIcon size={14} /> 每周任务</option>
                  <option value="CHALLENGE"><TrophyIcon size={14} /> 挑战任务</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="taskReward">奖励积分</label>
                <input
                  type="number"
                  id="taskReward"
                  className="form-input"
                  value={newTaskReward}
                  onChange={(e) => setNewTaskReward(Number(e.target.value))}
                  min={1}
                  max={1000}
                  inputMode="numeric"
                />
              </div>

              {relationship && (
                <div className="form-group">
                  <label className="form-checkbox">
                    <input
                      type="checkbox"
                      checked={newTaskIsShared}
                      onChange={(e) => setNewTaskIsShared(e.target.checked)}
                    />
                    <span>设为共同任务（双方可见可完成）</span>
                  </label>
                </div>
              )}

              <div className="form-group">
                <label className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={newTaskUseOwnPoints}
                    onChange={(e) => setNewTaskUseOwnPoints(e.target.checked)}
                  />
                  <span>用自己的积分作为奖励（完成后从你的账户扣除）</span>
                </label>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={closeCreateModal}>
                取消
              </button>
              <button
                className="btn-primary"
                onClick={handleCreateTask}
                disabled={creating || !newTaskTitle.trim()}
              >
                {creating ? '创建中...' : '创建任务'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 审核任务模态框 */}
      {reviewingTaskId && (
        <div className="modal-overlay" onClick={() => setReviewingTaskId(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">审核任务</h2>
              <button className="modal-close" onClick={() => setReviewingTaskId(null)} aria-label="关闭"><CloseIcon size={20} /></button>
            </div>

            <div className="modal-body">
              <p className="review-prompt">确认伴侣完成的任务？</p>
              <div className="form-group">
                <label className="form-label" htmlFor="reviewComment">备注（选填）</label>
                <textarea
                  id="reviewComment"
                  className="form-textarea"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="写点鼓励的话吧..."
                  rows={3}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn-secondary"
                onClick={() => handleReview(false)}
              >
                拒绝 <CloseIcon size={14} />
              </button>
              <button
                className="btn-primary"
                onClick={() => handleReview(true)}
              >
                通过 <CheckIcon size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 审核结果提示 */}
      {reviewResult && (
        <div className={`reward-toast ${reviewResult.approved ? 'reward-toast-success' : 'reward-toast-rejected'}`}>
          <div className="reward-toast-icon">{reviewResult.approved ? <SparkleIcon size={28} /> : <WarningIcon size={28} />}</div>
          <div className="reward-toast-content">
            <div className="reward-toast-title">
              {reviewResult.approved ? '审核通过' : '审核拒绝'}
            </div>
            {reviewResult.approved && (
              <div className="reward-toast-points">
                实际获得: <strong>{reviewResult.actual}</strong> / {reviewResult.original} 积分
                {reviewResult.actual < reviewResult.original && (
                  <span className="reward-toast-random"> (随机 {Math.round(reviewResult.actual / reviewResult.original * 100)}%)</span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
