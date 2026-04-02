/**
 * Button 组件测试
 * TDD: 先写测试，再实现功能
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  describe('渲染', () => {
    it('应该渲染按钮文本', () => {
      render(<Button>点击我</Button>);
      expect(screen.getByText('点击我')).toBeInTheDocument();
    });

    it('应该使用 data-testid', () => {
      render(<Button data-testid="test-button">测试</Button>);
      expect(screen.getByTestId('test-button')).toBeInTheDocument();
    });
  });

  describe('点击事件', () => {
    it('应该处理点击事件', () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick}>点击</Button>);
      
      screen.getByText('点击').click();
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('禁用状态下不应该触发点击', () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick} disabled>禁用</Button>);
      
      screen.getByText('禁用').click();
      
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('变体', () => {
    it('应该应用 primary 变体样式', () => {
      render(<Button variant="primary">主要</Button>);
      const button = screen.getByText('主要');
      expect(button).toHaveClass('bg-blue-600');
    });

    it('应该应用 secondary 变体样式', () => {
      render(<Button variant="secondary">次要</Button>);
      const button = screen.getByText('次要');
      expect(button).toHaveClass('bg-gray-200');
    });

    it('应该应用 outline 变体样式', () => {
      render(<Button variant="outline">轮廓</Button>);
      const button = screen.getByText('轮廓');
      expect(button).toHaveClass('border-2 border-blue-600');
    });
  });

  describe('尺寸', () => {
    it('应该应用 sm 尺寸', () => {
      render(<Button size="sm">小</Button>);
      const button = screen.getByText('小');
      expect(button).toHaveClass('px-3 py-1.5');
    });

    it('应该应用 md 尺寸', () => {
      render(<Button size="md">中</Button>);
      const button = screen.getByText('中');
      expect(button).toHaveClass('px-4 py-2');
    });

    it('应该应用 lg 尺寸', () => {
      render(<Button size="lg">大</Button>);
      const button = screen.getByText('大');
      expect(button).toHaveClass('px-6 py-3');
    });
  });

  describe('禁用状态', () => {
    it('应该应用禁用样式', () => {
      render(<Button disabled>禁用</Button>);
      const button = screen.getByText('禁用');
      expect(button).toHaveClass('opacity-50');
      expect(button).toHaveClass('cursor-not-allowed');
    });

    it('应该设置 disabled 属性', () => {
      render(<Button disabled>禁用</Button>);
      const button = screen.getByText('禁用') as HTMLButtonElement;
      expect(button.disabled).toBe(true);
    });
  });
});
