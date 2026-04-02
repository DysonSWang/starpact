/**
 * 登录表单组件测试
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LoginForm } from './LoginForm';

describe('LoginForm', () => {
  const mockOnLoginSuccess = vi.fn();
  const mockOnRegisterClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('渲染', () => {
    it('应该渲染登录表单', () => {
      render(<LoginForm onLoginSuccess={mockOnLoginSuccess} onRegisterClick={mockOnRegisterClick} />);
      
      expect(screen.getByLabelText(/邮箱/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/密码/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /登录/i })).toBeInTheDocument();
    });

    it('应该显示注册链接', () => {
      render(<LoginForm onLoginSuccess={mockOnLoginSuccess} onRegisterClick={mockOnRegisterClick} />);
      
      expect(screen.getByText(/没有账号/i)).toBeInTheDocument();
      expect(screen.getByText(/立即注册/i)).toBeInTheDocument();
    });
  });

  describe('表单验证', () => {
    it('应该验证必填字段', () => {
      render(<LoginForm onLoginSuccess={mockOnLoginSuccess} onRegisterClick={mockOnRegisterClick} />);
      
      const submitButton = screen.getByRole('button', { name: /登录/i });
      fireEvent.click(submitButton);

      // 验证邮箱输入框有错误样式
      const emailInput = screen.getByLabelText(/邮箱/i);
      expect(emailInput.classList).toContain('border-red-500');
    });
  });

  describe('提交', () => {
    it('应该调用登录 API 并处理成功', async () => {
      const mockLoginApi = vi.fn().mockResolvedValue({
        user: { email: 'test@example.com', nickname: '测试' },
        token: 'fake-token',
      });

      render(
        <LoginForm 
          onLoginSuccess={mockOnLoginSuccess} 
          onRegisterClick={mockOnRegisterClick}
          loginApi={mockLoginApi}
        />
      );
      
      const emailInput = screen.getByLabelText(/邮箱/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: /登录/i });

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      fireEvent.change(passwordInput, { target: { value: 'Password123!' } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockLoginApi).toHaveBeenCalled();
        expect(mockOnLoginSuccess).toHaveBeenCalled();
      });
    });

    it('应该处理登录失败', async () => {
      const mockLoginApi = vi.fn().mockRejectedValue(new Error('登录失败'));

      render(
        <LoginForm 
          onLoginSuccess={mockOnLoginSuccess} 
          onRegisterClick={mockOnRegisterClick}
          loginApi={mockLoginApi}
        />
      );
      
      const emailInput = screen.getByLabelText(/邮箱/i);
      const passwordInput = screen.getByLabelText(/密码/i);
      const submitButton = screen.getByRole('button', { name: /登录/i });

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      fireEvent.change(passwordInput, { target: { value: 'WrongPassword' } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/登录失败/i)).toBeInTheDocument();
      });
    });
  });

  describe('交互', () => {
    it('应该点击注册链接时调用回调', () => {
      render(<LoginForm onLoginSuccess={mockOnLoginSuccess} onRegisterClick={mockOnRegisterClick} />);
      
      const registerLink = screen.getByText(/立即注册/i);
      fireEvent.click(registerLink);

      expect(mockOnRegisterClick).toHaveBeenCalledTimes(1);
    });
  });
});
