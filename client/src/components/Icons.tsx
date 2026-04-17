/**
 * SVG Icons 组件 - 使用 Heroicons 风格
 * 统一替换所有 emoji 图标
 */

import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

// ========== 导航类图标 ==========

export function ChatIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export function TasksIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

export function RewardsIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export function CottageIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

export function ProfileIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

// ========== 操作类图标 ==========

export function PlusIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export function CheckIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function CloseIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function CameraIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

export function BackIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

export function SendIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

export function EyeIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function PaletteIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a10 10 0 0 1 0 20" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}

export function ShopIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

// ========== 状态类图标 ==========

export function LoadingIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={`animate-spin ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" opacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" />
    </svg>
  );
}

export function WarningIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

export function LinkIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

export function FlameIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}

export function DiamondIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.7 10.3a2.4 2.4 0 0 0 0 3.4l7.6 7.6c.9.9 2.5.9 3.4 0l7.6-7.6a2.4 2.4 0 0 0 0-3.4L13.7 2.7a2.4 2.4 0 0 0-3.4 0z" />
    </svg>
  );
}

export function GiftIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 12 20 22 4 22 4 12" />
      <rect x="2" y="7" width="20" height="5" />
      <line x1="12" y1="22" x2="12" y2="7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>
  );
}

export function TrophyIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

// ========== 功能类图标 ==========

export function StarIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export function LockIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function UserIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export function UsersIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

export function CalendarIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

export function CalendarWeekIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="8" y1="14" x2="8" y2="14" />
      <line x1="12" y1="14" x2="12" y2="14" />
      <line x1="16" y1="14" x2="16" y2="14" />
      <line x1="8" y1="18" x2="8" y2="18" />
      <line x1="12" y1="18" x2="12" y2="18" />
      <line x1="16" y1="18" x2="16" y2="18" />
    </svg>
  );
}

export function ClockIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

export function BoxIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

export function SparkleIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
      <path d="M19 14l0.7 2L22 16l-2 0.3L19 19l-0.7-2L16 16l2-0.3L19 14z" />
      <path d="M5 17l0.5 1.5L7 19l-1.5 0.5L5 21l-0.5-1.5L3 19l1.5-0.5L5 17z" />
    </svg>
  );
}

export function HomeIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

export function RocketIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

// ========== 装饰类图标 (用于小屋) ==========

export function LampIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2h8l4 10H4L8 2z" />
      <path d="M12 12v6" />
      <path d="M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8z" />
    </svg>
  );
}

export function PlantIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 20h10" />
      <path d="M12 20v-8" />
      <path d="M12 12c-3.5 0-6-2.5-6-6 3.5 0 6 2.5 6 6z" />
      <path d="M12 12c3.5 0 6-2.5 6-6-3.5 0-6 2.5-6 6z" />
      <path d="M12 8V4" />
    </svg>
  );
}

export function SofaIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3" />
      <path d="M2 11v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-4 0z" />
      <path d="M4 18v2" />
      <path d="M20 18v2" />
    </svg>
  );
}

export function PictureIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}

export function CatIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5c-3.5 0-6.5 2-7 5-.5 3 1 5 1 5s2-1 5-1c1.5 0 3 .5 3 .5s-.5-2 .5-4c1-2 2.5-3 2.5-3s-1.5 2-5 2.5c-1.5.2-3-.5-3-.5s2 0 3-2c.5-1 .5-2 .5-2z" />
      <path d="M9 12V9" />
      <path d="M15 12V9" />
      <path d="M8 16s1.5 2 4 2 4-2 4-2" />
    </svg>
  );
}

export function StarLightsIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="4" r="2" />
      <circle cx="4" cy="12" r="2" />
      <circle cx="20" cy="12" r="2" />
      <circle cx="4" cy="20" r="2" />
      <circle cx="20" cy="20" r="2" />
      <path d="M12 6v2" />
      <path d="M6 12h2" />
      <path d="M16 12h2" />
      <path d="M6 14l-2 2" />
      <path d="M18 16l2 2" />
      <path d="M18 14l2-2" />
      <path d="M6 16l-2-2" />
    </svg>
  );
}

export function BlanketIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16v16H4z" />
      <path d="M4 4l16 16" />
      <path d="M20 4L4 20" />
      <line x1="4" y1="9" x2="15" y2="9" />
      <line x1="9" y1="4" x2="9" y2="15" />
    </svg>
  );
}

export function TableIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3" />
      <path d="M2 11v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0H6a2 2 0 0 0-4 0z" />
      <line x1="6" y1="21" x2="6" y2="11" />
      <line x1="18" y1="21" x2="18" y2="11" />
    </svg>
  );
}

// ========== 温馨小屋装饰品图标 (带发光效果) ==========

// 温馨双人床 - 浪漫核心
export function BedIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 32" fill="none">
      {/* 床架 */}
      <rect x="2" y="18" width="44" height="12" rx="3" fill="#8B5A2B" stroke="#5D3A1A" strokeWidth="1.5"/>
      {/* 床垫 */}
      <rect x="4" y="14" width="40" height="6" rx="2" fill="#F5F5F5" stroke="#E0E0E0" strokeWidth="1"/>
      {/* 枕头 */}
      <ellipse cx="12" cy="12" rx="7" ry="4" fill="#FFE4E1" stroke="#FFB6C1" strokeWidth="1"/>
      <ellipse cx="36" cy="12" rx="7" ry="4" fill="#FFE4E1" stroke="#FFB6C1" strokeWidth="1"/>
      {/* 被子 */}
      <path d="M6 16 Q24 10 42 16 L42 26 Q24 20 6 26 Z" fill="#E6E6FA" stroke="#9370DB" strokeWidth="1" opacity="0.9"/>
      {/* 床脚 */}
      <rect x="4" y="28" width="4" height="4" rx="1" fill="#5D3A1A"/>
      <rect x="40" y="28" width="4" height="4" rx="1" fill="#5D3A1A"/>
    </svg>
  );
}

// 温馨台灯 - 带光晕
export function WarmLampIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" fill="none">
      {/* 光晕效果 */}
      <circle cx="16" cy="14" r="12" fill="url(#lampGlow)" opacity="0.6"/>
      {/* 灯罩 */}
      <path d="M8 12 L16 4 L24 12 Z" fill="#FFD700" stroke="#FFA500" strokeWidth="1.5" strokeLinejoin="round"/>
      {/* 灯体 */}
      <rect x="14" y="12" width="4" height="8" fill="#CD853F" stroke="#8B4513" strokeWidth="1"/>
      {/* 灯座 */}
      <ellipse cx="16" cy="22" rx="6" ry="2" fill="#8B4513" stroke="#5D3A1A" strokeWidth="1"/>
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD700" stopOpacity="0.8"/>
          <stop offset="100%" stopColor="#FFD700" stopOpacity="0"/>
        </radialGradient>
      </defs>
    </svg>
  );
}

// 星星灯串 - 多彩闪烁
export function StarStringIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 24" fill="none">
      {/* 电线 */}
      <path d="M2 8 Q12 4 24 8 Q36 12 46 8" stroke="#333" strokeWidth="1.5" fill="none"/>
      {/* 星星们 */}
      <path d="M8 8 L9 5 L10 8 L13 8 L11 10 L12 13 L9 11 L6 13 L7 10 L5 8 Z" fill="#FFD700" stroke="#FFA500" strokeWidth="0.5"/>
      <path d="M20 8 L21 5 L22 8 L25 8 L23 10 L24 13 L21 11 L18 13 L19 10 L17 8 Z" fill="#FF69B4" stroke="#FF1493" strokeWidth="0.5"/>
      <path d="M32 10 L33 7 L34 10 L37 10 L35 12 L36 15 L33 13 L30 15 L31 12 L29 10 Z" fill="#87CEEB" stroke="#4682B4" strokeWidth="0.5"/>
      <path d="M42 8 L43 5 L44 8 L47 8 L45 10 L46 13 L43 11 L40 13 L41 10 L39 8 Z" fill="#98FB98" stroke="#228B22" strokeWidth="0.5"/>
    </svg>
  );
}

// 浪漫蜡烛 - 温暖烛光
export function CandleIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 32" fill="none">
      {/* 烛光 */}
      <ellipse cx="12" cy="6" rx="4" ry="6" fill="url(#candleFlame)" opacity="0.9"/>
      {/* 烛台 */}
      <rect x="10" y="10" width="4" height="14" rx="1" fill="#FFF8DC" stroke="#DEB887" strokeWidth="1"/>
      {/* 烛台底座 */}
      <ellipse cx="12" cy="26" rx="6" ry="2" fill="#FFD700" stroke="#DAA520" strokeWidth="1"/>
      {/* 烛泪 */}
      <path d="M10 12 Q8 14 10 16" stroke="#FFF8DC" strokeWidth="1" fill="none" opacity="0.7"/>
      <defs>
        <radialGradient id="candleFlame" cx="50%" cy="70%" r="60%">
          <stop offset="0%" stopColor="#FFFF00"/>
          <stop offset="40%" stopColor="#FFA500"/>
          <stop offset="100%" stopColor="#FF4500" stopOpacity="0.5"/>
        </radialGradient>
      </defs>
    </svg>
  );
}

// 浪漫照片墙
export function PhotoWallIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 32" fill="none">
      {/* 相框 */}
      <rect x="4" y="4" width="16" height="12" rx="1" fill="#8B4513" stroke="#5D3A1A" strokeWidth="1.5"/>
      {/* 照片 */}
      <rect x="6" y="6" width="12" height="8" fill="#87CEEB"/>
      <circle cx="10" cy="10" r="2" fill="#FFE4B5"/>
      <path d="M6 14 L10 11 L14 14 L18 10 L18 14 L6 14 Z" fill="#228B22"/>
      <rect x="28" y="6" width="12" height="10" rx="1" fill="#DEB887" stroke="#8B4513" strokeWidth="1.5"/>
      {/* 爱心照片 */}
      <path d="M34 8 C34 6 32 5 31 6 C30 5 28 6 28 8 C28 10 31 12 34 14 C37 12 40 10 40 8 C40 6 38 5 37 6 C36 5 34 6 34 8 Z" fill="#FF69B4"/>
      {/* 挂绳 */}
      <path d="M12 4 L24 2 L36 4" stroke="#333" strokeWidth="1" fill="none"/>
    </svg>
  );
}

// 毛绒地毯
export function RugIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 24" fill="none">
      {/* 地毯主体 */}
      <ellipse cx="24" cy="14" rx="22" ry="8" fill="url(#rugGrad)" stroke="#8B4513" strokeWidth="1.5"/>
      {/* 花纹 */}
      <ellipse cx="24" cy="14" rx="16" ry="5" fill="none" stroke="#D2691E" strokeWidth="1" opacity="0.6"/>
      <ellipse cx="24" cy="14" rx="8" ry="2.5" fill="none" stroke="#D2691E" strokeWidth="1" opacity="0.6"/>
      <defs>
        <linearGradient id="rugGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#CD853F"/>
          <stop offset="50%" stopColor="#DEB887"/>
          <stop offset="100%" stopColor="#8B4513"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

// 情侣杯
export function CoupleMugIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 28" fill="none">
      {/* 杯子 */}
      <path d="M6 8 L8 26 Q8 28 10 28 L22 28 Q24 28 24 26 L26 8 Z" fill="#FFF5EE" stroke="#FFB6C1" strokeWidth="1.5"/>
      {/* 爱心 */}
      <path d="M16 12 C16 10 14 9 13 10 C12 9 10 10 10 12 C10 14 16 18 16 18 C16 14 22 10 22 12 C22 10 20 9 19 10 C18 9 16 10 16 12 Z" fill="#FF69B4"/>
      {/* 蒸汽 */}
      <path d="M12 4 Q13 2 12 0" stroke="#999" strokeWidth="1" fill="none" opacity="0.5"/>
      <path d="M16 5 Q17 3 16 1" stroke="#999" strokeWidth="1" fill="none" opacity="0.5"/>
      <path d="M20 4 Q21 2 20 0" stroke="#999" strokeWidth="1" fill="none" opacity="0.5"/>
      {/* 把手 */}
      <path d="M26 12 Q30 12 30 16 Q30 20 26 20" stroke="#FFB6C1" strokeWidth="2" fill="none"/>
    </svg>
  );
}

// 绿植盆栽
export function PottedPlantIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" fill="none">
      {/* 花盆 */}
      <path d="M8 22 L10 30 Q10 32 12 32 L20 32 Q22 32 22 30 L24 22 Z" fill="#CD853F" stroke="#8B4513" strokeWidth="1.5"/>
      {/* 土壤 */}
      <ellipse cx="16" cy="22" rx="8" ry="2" fill="#3D2B1F"/>
      {/* 叶子 */}
      <path d="M16 20 Q10 14 12 8 Q16 12 16 20" fill="#228B22" stroke="#006400" strokeWidth="1"/>
      <path d="M16 20 Q22 14 20 8 Q16 12 16 20" fill="#32CD32" stroke="#228B22" strokeWidth="1"/>
      <path d="M16 20 Q8 18 6 14 Q12 14 16 20" fill="#228B22" stroke="#006400" strokeWidth="1"/>
      <path d="M16 20 Q24 18 26 14 Q20 14 16 20" fill="#32CD32" stroke="#228B22" strokeWidth="1"/>
      <path d="M16 18 Q16 10 16 6" stroke="#228B22" strokeWidth="1.5" fill="none"/>
    </svg>
  );
}

// 舒适沙发
export function CozySofaIcon({ className = '', size = 24 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 28" fill="none">
      {/* 沙发底座 */}
      <rect x="4" y="18" width="40" height="8" rx="3" fill="#8B4513" stroke="#5D3A1A" strokeWidth="1.5"/>
      {/* 坐垫 */}
      <rect x="6" y="10" width="36" height="10" rx="4" fill="#DEB887" stroke="#CD853F" strokeWidth="1.5"/>
      {/* 靠背 */}
      <rect x="4" y="4" width="40" height="8" rx="3" fill="#CD853F" stroke="#8B4513" strokeWidth="1.5"/>
      {/* 扶手 */}
      <rect x="2" y="8" width="6" height="14" rx="2" fill="#8B4513" stroke="#5D3A1A" strokeWidth="1"/>
      <rect x="40" y="8" width="6" height="14" rx="2" fill="#8B4513" stroke="#5D3A1A" strokeWidth="1"/>
      {/* 枕头 */}
      <ellipse cx="14" cy="14" rx="5" ry="4" fill="#FFB6C1" opacity="0.8"/>
      <ellipse cx="34" cy="14" rx="5" ry="4" fill="#FFB6C1" opacity="0.8"/>
    </svg>
  );
}

// ========== Logo 图标 ==========

export function LogoIcon({ className = '', size = 80 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" fill="rgba(102, 126, 234, 0.1)" stroke="url(#logoGradient)" />
      <path d="M12 6l1.5 4.5L18 12l-4.5 1.5L12 18l-1.5-4.5L6 12l4.5-1.5L12 6z" fill="url(#logoGradient)" stroke="none" />
      <circle cx="12" cy="12" r="3" fill="url(#logoGradient)" stroke="none" />
      <defs>
        <linearGradient id="logoGradient" x1="6" y1="6" x2="18" y2="18">
          <stop offset="0%" stopColor="#667eea" />
          <stop offset="100%" stopColor="#764ba2" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ========== Emoji 映射 (兼容旧代码) ==========
// 保持向后兼容，但推荐使用上面的具体图标

export const EmojiIconMap: Record<string, React.FC<IconProps>> = {
  '💬': ChatIcon,
  '🎯': TasksIcon,
  '💎': RewardsIcon,
  '🏠': CottageIcon,
  '👤': ProfileIcon,
  '➕': PlusIcon,
  '✓': CheckIcon,
  '✕': CloseIcon,
  '←': BackIcon,
  '🚀': RocketIcon,
  '⏳': ClockIcon,
  '⚠️': WarningIcon,
  '🔗': LinkIcon,
  '🔥': FlameIcon,
  '⭐': StarIcon,
  '✨': SparkleIcon,
  '📝': CalendarIcon,
  '📅': CalendarIcon,
  '📆': CalendarWeekIcon,
  '🏆': TrophyIcon,
  '👥': UsersIcon,
  '👀': EyeIcon,
  '🎨': PaletteIcon,
  '🛍️': ShopIcon,
  '📦': BoxIcon,
  '🎁': GiftIcon,
  '💡': LampIcon,
  '🌿': PlantIcon,
  '🛋️': SofaIcon,
  '🖼️': PictureIcon,
  '🐱': CatIcon,
  '🧶': BlanketIcon,
  '🪑': TableIcon,
  '🔒': LockIcon,
  '❤️': () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="#E11D48" stroke="none">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
};
