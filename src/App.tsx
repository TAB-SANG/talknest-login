
import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/AuthContext';
import { NovelProvider } from '@/contexts/NovelContext';
import { ApiProvider } from '@/contexts/ApiContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { AiGenerationProvider } from '@/contexts/AiGenerationContext';
import { Toaster } from "@/components/ui/sonner";
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { NetworkStatus } from '@/components/common/NetworkStatus';
import './App.css';

// Lazy load components
const Index = lazy(() => import('@/pages/Index'));
const Login = lazy(() => import('@/pages/Login'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
const Chat = lazy(() => import('@/pages/Chat'));
const PolishChat = lazy(() => import('@/pages/PolishChat'));
const NovelEditor = lazy(() => import('@/pages/NovelEditor'));
const NovelDetail = lazy(() => import('@/pages/NovelDetail'));
const OutlineLibrary = lazy(() => import('@/pages/OutlineLibrary'));
const KnowledgeBase = lazy(() => import('@/pages/KnowledgeBase'));
const Settings = lazy(() => import('@/pages/Settings'));
const Profile = lazy(() => import('@/pages/Profile'));
const CloudFiles = lazy(() => import('@/pages/CloudFiles'));
const WechatPay = lazy(() => import('@/pages/WechatPay'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SettingsProvider>
          <AiGenerationProvider>
            <ApiProvider>
              <NovelProvider>
                <Router>
                  <div className="min-h-screen bg-background">
                    <NetworkStatus />
                    <Suspense fallback={<div className="flex justify-center items-center h-screen">加载中...</div>}>
                      <Routes>
                        <Route path="/" element={<Index />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/wechat-pay" element={<WechatPay />} />
                        
                        {/* Protected Routes */}
                        <Route path="/dashboard" element={
                          <ProtectedRoute>
                            <Chat />
                          </ProtectedRoute>
                        } />
                        <Route path="/polish" element={
                          <ProtectedRoute>
                            <PolishChat />
                          </ProtectedRoute>
                        } />
                        <Route path="/novel-editor" element={
                          <ProtectedRoute>
                            <NovelEditor />
                          </ProtectedRoute>
                        } />
                        <Route path="/novel/:novelId" element={
                          <ProtectedRoute>
                            <NovelDetail />
                          </ProtectedRoute>
                        } />
                        <Route path="/outline-library" element={
                          <ProtectedRoute>
                            <OutlineLibrary />
                          </ProtectedRoute>
                        } />
                        <Route path="/knowledge-base" element={
                          <ProtectedRoute>
                            <KnowledgeBase />
                          </ProtectedRoute>
                        } />
                        <Route path="/settings" element={
                          <ProtectedRoute>
                            <Settings />
                          </ProtectedRoute>
                        } />
                        <Route path="/profile" element={
                          <ProtectedRoute>
                            <Profile />
                          </ProtectedRoute>
                        } />
                        <Route path="/cloud-files" element={
                          <ProtectedRoute>
                            <CloudFiles />
                          </ProtectedRoute>
                        } />
                        
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                    <Toaster />
                  </div>
                </Router>
              </NovelProvider>
            </ApiProvider>
          </AiGenerationProvider>
        </SettingsProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
