
import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Toaster } from '@/components/ui/sonner';
import GlobalAiOverlay from '@/components/common/GlobalAiOverlay';
import ErrorBoundary from '@/components/ErrorBoundary';

// Import pages
import Login from '@/pages/Login';
import Index from '@/pages/Index';
import Chat from '@/pages/Chat';
import Profile from '@/pages/Profile';
import Settings from '@/pages/Settings';
import NovelEditor from '@/pages/NovelEditor';
import NovelDetail from '@/pages/NovelDetail';
import KnowledgeBase from '@/pages/KnowledgeBase';
import OutlineLibrary from '@/pages/OutlineLibrary';
import PolishChat from '@/pages/PolishChat';
import CloudFiles from '@/pages/CloudFiles';
import ChapterOutlineLibrary from '@/pages/ChapterOutlineLibrary';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import NotFound from '@/pages/NotFound';
import WechatPay from '@/pages/WechatPay';

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

function App() {
  const { isLoading } = useAuth();

  useEffect(() => {
    // Set theme
    document.documentElement.classList.add('light');
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          {/* Protected routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <Index />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Index />
            </ProtectedRoute>
          } />
          <Route path="/chat" element={
            <ProtectedRoute>
              <Chat />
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
          <Route path="/novel-editor" element={
            <ProtectedRoute>
              <NovelEditor />
            </ProtectedRoute>
          } />
          <Route path="/novel/:id" element={
            <ProtectedRoute>
              <NovelDetail />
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
          <Route path="/chapter-outline-library" element={
            <ProtectedRoute>
              <ChapterOutlineLibrary />
            </ProtectedRoute>
          } />
          <Route path="/polish" element={
            <ProtectedRoute>
              <PolishChat />
            </ProtectedRoute>
          } />
          <Route path="/polish-chat" element={
            <ProtectedRoute>
              <PolishChat />
            </ProtectedRoute>
          } />
          <Route path="/cloud-files" element={
            <ProtectedRoute>
              <CloudFiles />
            </ProtectedRoute>
          } />
          <Route path="/wechat-pay" element={
            <ProtectedRoute>
              <WechatPay />
            </ProtectedRoute>
          } />
          
          {/* 404 page */}
          <Route path="*" element={<NotFound />} />
          </Routes>
          <GlobalAiOverlay />
          <Toaster />
      </div>
    </ErrorBoundary>
  );
}

export default App;
