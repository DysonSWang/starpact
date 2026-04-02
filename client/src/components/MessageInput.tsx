/**
 * 消息输入组件 - 支持表情、图片、语音
 */

import { useState, useRef } from 'react';
import { useChatStore } from '../stores/useStore';

export default function MessageInput() {
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { sendMessage } = useChatStore();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    try {
      // 通过 API 发送消息，后端会自动广播给聊天室
      await sendMessage(message.trim());

      setMessage('');
      setShowEmojiPicker(false);
    } catch (error) {
      console.error('发送失败:', error);
      alert('发送失败，请稍后重试');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      alert('文件大小不能超过 20MB');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const isVideo = file.type.startsWith('video/');
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/upload/${isVideo ? 'video' : 'image'}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (data.url) {
        // 通过 API 发送，后端会自动广播
        await sendMessage('', isVideo ? 'video' : 'image', data.url);
      } else {
        alert('上传失败');
      }
    } catch (error) {
      console.error('上传失败:', error);
      alert('上传失败，请稍后重试');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      recordingChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordingChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(recordingChunksRef.current, { type: 'audio/webm' });
        await uploadAudio(blob);
        // 清理
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);

      // 开始计时
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('录音失败:', error);
      alert('无法访问麦克风，请检查权限设置');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      setRecordingTime(0);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      setRecordingTime(0);
    }
  };

  const uploadAudio = async (blob: Blob) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', blob, 'recording.webm');

      const token = localStorage.getItem('token');

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:31742/api'}/upload/audio`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (data.url) {
        const duration = Math.max(1, recordingTime);
        // 通过 API 发送，后端会自动广播
        await sendMessage('', 'voice', data.url, duration.toString());
      } else {
        alert('上传失败');
      }
    } catch (error) {
      console.error('上传失败:', error);
      alert('上传失败，请稍后重试');
    } finally {
      setUploading(false);
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="message-input-wrapper">
      {/* 工具栏按钮 */}
      <div className="toolbar-buttons">
        {/* 表情按钮 */}
        <button 
          className="tool-button" 
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          title="表情"
        >
          😀
        </button>
        
        {/* 图片按钮 */}
        <button 
          className="tool-button" 
          onClick={() => fileInputRef.current?.click()}
          title="图片"
          disabled={uploading}
        >
          🖼️
        </button>
        
        {/* 语音按钮 */}
        <button
          className={`tool-button ${isRecording ? 'recording' : ''}`}
          onClick={isRecording ? stopRecording : startRecording}
          title={isRecording ? '停止录音' : '语音'}
          disabled={uploading}
        >
          {isRecording ? '⏹️' : '🎤'}
        </button>
      </div>

      {/* 录音状态显示 */}
      {isRecording && (
        <div className="recording-status">
          <span className="recording-icon">🔴</span>
          <span className="recording-time">{formatRecordingTime(recordingTime)}</span>
          <button className="cancel-recording" onClick={cancelRecording}>取消</button>
        </div>
      )}

      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        multiple={false}
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />

      {/* 输入框 */}
      <textarea
        className="message-input"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="输入消息..."
        rows={1}
        disabled={uploading}
      />

      {/* 发送按钮 */}
      <button 
        className="send-button" 
        onClick={handleSendMessage}
        disabled={!message.trim() || uploading}
      >
        {uploading ? '⏳' : '📤'}
      </button>

      {/* 表情选择器 */}
      {showEmojiPicker && (
        <div className="emoji-picker-overlay" onClick={() => setShowEmojiPicker(false)}>
          <div className="emoji-picker" onClick={(e) => e.stopPropagation()}>
            <div className="emoji-grid">
              {['😀', '😂', '😍', '🥰', '😊', '😎', '🤔', '😭', '😡', '👍', '👎', '❤️', '💕', '💖', '✨', '🎉', '🔥', '⭐', '🌙', '☀️'].map(emoji => (
                <button
                  key={emoji}
                  className="emoji-item"
                  onClick={() => handleEmojiSelect(emoji)}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
