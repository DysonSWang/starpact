/**
 * 主应用组件
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/useStore';

// 页面组件
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPage from './pages/ChatPage';
import TasksPage from './pages/TasksPage';
import CottagePage from './pages/CottagePage';
import ProfilePage from './pages/ProfilePage';
import BindPage from './pages/BindPage';
import RewardsPage from './pages/RewardsPage';

// 样式
import './styles/global.css';
import './styles/pages.css';
import './styles/auth-cottage.css';

function App() {
  const { user } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        {/* 公开路由 */}
        <Route 
          path="/login" 
          element={user ? <Navigate to="/chat" /> : <LoginPage />} 
        />
        <Route 
          path="/register" 
          element={user ? <Navigate to="/chat" /> : <RegisterPage />} 
        />

        {/* 需要认证的路由 */}
        <Route
          path="/chat"
          element={user ? <ChatPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/tasks"
          element={user ? <TasksPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/cottage"
          element={user ? <CottagePage /> : <Navigate to="/login" />}
        />
        <Route
          path="/bind"
          element={user ? <BindPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/rewards"
          element={user ? <RewardsPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/profile"
          element={user ? <ProfilePage /> : <Navigate to="/login" />}
        />

        {/* 默认重定向 */}
        <Route 
          path="/" 
          element={<Navigate to={user ? "/chat" : "/login"} />} 
        />
        <Route 
          path="*" 
          element={<Navigate to={user ? "/chat" : "/login"} />} 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
