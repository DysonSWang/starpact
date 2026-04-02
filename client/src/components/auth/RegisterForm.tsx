/**
 * 注册表单组件
 */

import React, { useState } from 'react';
import { Button } from '../ui/Button';

export interface RegisterFormProps {
  onRegisterSuccess: (user: any, token: string) => void;
  onLoginClick: () => void;
  registerApi?: (data: { email: string; password: string; nickname: string }) => Promise<{ user: any; token: string }>;
  isLoading?: boolean;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  onRegisterSuccess,
  onLoginClick,
  registerApi,
  isLoading = false,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
    nickname?: string;
  }>({});

  // 验证邮箱格式
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setValidationErrors(prev => ({ ...prev, email: '邮箱格式不正确' }));
      return false;
    }
    setValidationErrors(prev => ({ ...prev, email: undefined }));
    return true;
  };

  // 验证密码强度
  const validatePassword = (password: string): boolean => {
    if (password.length < 8) {
      setValidationErrors(prev => ({ ...prev, password: '密码长度至少为 8 位' }));
      return false;
    }
    if (!/[A-Za-z]/.test(password)) {
      setValidationErrors(prev => ({ ...prev, password: '密码必须包含字母' }));
      return false;
    }
    if (!/[0-9]/.test(password)) {
      setValidationErrors(prev => ({ ...prev, password: '密码必须包含数字' }));
      return false;
    }
    setValidationErrors(prev => ({ ...prev, password: undefined }));
    return true;
  };

  // 验证确认密码
  const validateConfirmPassword = (): boolean => {
    if (password !== confirmPassword) {
      setValidationErrors(prev => ({ ...prev, confirmPassword: '两次输入的密码不一致' }));
      return false;
    }
    setValidationErrors(prev => ({ ...prev, confirmPassword: undefined }));
    return true;
  };

  // 验证昵称
  const validateNickname = (): boolean => {
    if (!nickname.trim()) {
      setValidationErrors(prev => ({ ...prev, nickname: '昵称不能为空' }));
      return false;
    }
    if (nickname.length > 50) {
      setValidationErrors(prev => ({ ...prev, nickname: '昵称长度不能超过 50 字符' }));
      return false;
    }
    setValidationErrors(prev => ({ ...prev, nickname: undefined }));
    return true;
  };

  // 处理提交
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 验证所有字段
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);
    const isConfirmPasswordValid = validateConfirmPassword();
    const isNicknameValid = validateNickname();

    if (!isEmailValid || !isPasswordValid || !isConfirmPasswordValid || !isNicknameValid) {
      return;
    }

    try {
      // 调用注册 API
      const response = await registerApi?.({ email, password, nickname });
      
      if (response) {
        onRegisterSuccess(response.user, response.token);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败，请稍后重试');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="nickname"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          昵称
        </label>
        <input
          type="text"
          id="nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          onBlur={validateNickname}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            validationErrors.nickname ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="你的昵称"
          data-testid="nickname"
          disabled={isLoading}
        />
        {validationErrors.nickname && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.nickname}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          邮箱
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => validateEmail(email)}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            validationErrors.email ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="your@email.com"
          data-testid="email"
          disabled={isLoading}
        />
        {validationErrors.email && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.email}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          密码
        </label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => validatePassword(password)}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            validationErrors.password ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="至少 8 位，包含字母和数字"
          data-testid="password"
          disabled={isLoading}
        />
        {validationErrors.password && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.password}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="confirmPassword"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          确认密码
        </label>
        <input
          type="password"
          id="confirmPassword"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onBlur={validateConfirmPassword}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            validationErrors.confirmPassword ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="再次输入密码"
          data-testid="confirmPassword"
          disabled={isLoading}
        />
        {validationErrors.confirmPassword && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.confirmPassword}</p>
        )}
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600" data-testid="error-message">{error}</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isLoading}
          data-testid="submit"
        >
          {isLoading ? '注册中...' : '注册'}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onLoginClick}
          disabled={isLoading}
        >
          返回登录
        </Button>
      </div>

      <p className="text-sm text-gray-600 text-center">
        已有账号？{' '}
        <button
          type="button"
          onClick={onLoginClick}
          className="text-blue-600 hover:underline"
        >
          立即登录
        </button>
      </p>
    </form>
  );
};

export default RegisterForm;
