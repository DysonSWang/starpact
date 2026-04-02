/**
 * 登录表单组件
 */

import React, { useState } from 'react';
import { Button } from '../ui/Button';

export interface LoginFormProps {
  onLoginSuccess: (user: any, token: string) => void;
  onRegisterClick: () => void;
  loginApi?: (data: { email: string; password: string }) => Promise<{ user: any; token: string }>;
  isLoading?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onLoginSuccess,
  onRegisterClick,
  loginApi,
  isLoading = false,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{
    email?: string;
    password?: string;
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

  // 验证密码长度
  const validatePassword = (password: string): boolean => {
    if (password.length < 6) {
      setValidationErrors(prev => ({ ...prev, password: '密码长度至少为 6 位' }));
      return false;
    }
    setValidationErrors(prev => ({ ...prev, password: undefined }));
    return true;
  };

  // 处理提交
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 验证
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    try {
      // 调用登录 API
      const response = await loginApi?.({ email, password });
      
      if (response) {
        onLoginSuccess(response.user, response.token);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败，请稍后重试');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
          placeholder="••••••••"
          data-testid="password"
          disabled={isLoading}
        />
        {validationErrors.password && (
          <p className="mt-1 text-sm text-red-600">{validationErrors.password}</p>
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
          {isLoading ? '登录中...' : '登录'}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRegisterClick}
          disabled={isLoading}
        >
          注册
        </Button>
      </div>

      <p className="text-sm text-gray-600 text-center">
        没有账号？{' '}
        <button
          type="button"
          onClick={onRegisterClick}
          className="text-blue-600 hover:underline"
        >
          立即注册
        </button>
      </p>
    </form>
  );
};

export default LoginForm;
