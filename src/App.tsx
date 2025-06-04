
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import { AiProvider } from "@/contexts/AiContext";
import { ApiProvider } from "@/contexts/ApiContext";
import { NovelProvider } from "@/contexts/NovelContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Login from "@/pages/Login";
import Chat from "@/pages/Chat";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/NotFound";
import NovelEditor from "@/pages/NovelEditor";
import NovelDetail from "@/pages/NovelDetail";
import Index from "@/pages/Index";
import KnowledgeBase from "@/pages/KnowledgeBase";
import Settings from "@/pages/Settings";
import OutlineLibrary from "@/pages/OutlineLibrary";
import CloudFiles from "@/pages/CloudFiles";
import PolishChat from "@/pages/PolishChat";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <BrowserRouter>
        <AuthProvider>
          <SettingsProvider>
            {/* AiProvider 现在独立运行，不依赖 ApiProvider */}
            <AiProvider>
              <NovelProvider>
                {/* ApiProvider 放在最后，避免循环依赖 */}
                <ApiProvider>
                  <Toaster />
                  <Sonner />
                  <Routes>
                    {/* 公开路由 */}
                    <Route path="/login" element={<Login />} />
                    
                    {/* 重定向根路径到登录页面 */}
                    <Route path="/" element={<Navigate to="/login" replace />} />
                    
                    {/* 受保护的路由 */}
                    <Route path="/dashboard" element={<ProtectedRoute><Index /></ProtectedRoute>} />
                    <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    <Route path="/novel-editor" element={<ProtectedRoute><NovelEditor /></ProtectedRoute>} />
                    <Route path="/novel-editor/detail/:id" element={<ProtectedRoute><NovelDetail /></ProtectedRoute>} />
                    <Route path="/knowledge-base" element={<ProtectedRoute><KnowledgeBase /></ProtectedRoute>} />
                    <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                    <Route path="/outline-library" element={<ProtectedRoute><OutlineLibrary /></ProtectedRoute>} />
                    <Route path="/cloud-files" element={<ProtectedRoute><CloudFiles /></ProtectedRoute>} />
                    <Route path="/polish-chat" element={<ProtectedRoute><PolishChat /></ProtectedRoute>} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </ApiProvider>
              </NovelProvider>
            </AiProvider>
          </SettingsProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
