
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from './components/ui/toaster';

// 导入页面组件
import Index from './pages/Index';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';
import NovelDetail from './pages/NovelDetail';
import NovelEditor from './pages/NovelEditor';
import KnowledgeBase from './pages/KnowledgeBase';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import OutlineLibrary from './pages/OutlineLibrary';

// 导入上下文提供者
import { ApiProvider } from './contexts/ApiContext';
import { AuthProvider } from './contexts/AuthContext';
import { NovelProvider } from './contexts/NovelContext';
import { AiProvider } from './contexts/AiContext';
import { AiGenerationProvider } from './contexts/AiGenerationContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { OutlineProvider } from './contexts/OutlineContext';

// 导入受保护的路由组件
import ProtectedRoute from './components/auth/ProtectedRoute';

// 导入公共组件
import { NetworkStatus } from './components/common/NetworkStatus';
import { Toaster as Sonner } from 'sonner';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ApiProvider>
          <NovelProvider>
            <AiProvider>
              <AiGenerationProvider>
                <SettingsProvider>
                  <OutlineProvider>
                    <NetworkStatus />
                    <Routes>
                      <Route path="/" element={<Index />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password" element={<ResetPassword />} />
                      
                      <Route path="/novel/:id" element={
                        <ProtectedRoute>
                          <NovelDetail />
                        </ProtectedRoute>
                      } />
                      
                      <Route path="/novel/:id/editor" element={
                        <ProtectedRoute>
                          <NovelEditor />
                        </ProtectedRoute>
                      } />
                      
                      <Route path="/knowledge-base" element={
                        <ProtectedRoute>
                          <KnowledgeBase />
                        </ProtectedRoute>
                      } />
                      
                      <Route path="/outline-library" element={
                        <ProtectedRoute>
                          <OutlineLibrary />
                        </ProtectedRoute>
                      } />
                      
                      <Route path="/profile" element={
                        <ProtectedRoute>
                          <Profile />
                        </ProtectedRoute>
                      } />
                      
                      <Route path="/settings" element={
                        <ProtectedRoute>
                          <Settings />
                        </ProtectedRoute>
                      } />
                      
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                    
                    {/* 消息提示组件 */}
                    <Toaster />
                    <Sonner position="top-right" />
                  </OutlineProvider>
                </SettingsProvider>
              </AiGenerationProvider>
            </AiProvider>
          </NovelProvider>
        </ApiProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
