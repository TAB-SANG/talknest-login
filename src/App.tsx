
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ApiProvider } from "@/contexts/ApiContext";
import { AiProvider } from "@/contexts/AiContext";
import { NovelProvider } from "@/contexts/NovelContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import Index from "./pages/Index";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Chat from "./pages/Chat";
import PolishChat from "./pages/PolishChat";
import Settings from "./pages/Settings";
import KnowledgeBase from "./pages/KnowledgeBase";
import NovelEditor from "./pages/NovelEditor";
import NovelDetail from "./pages/NovelDetail";
import OutlineLibrary from "./pages/OutlineLibrary";
import CloudFiles from "./pages/CloudFiles";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/auth/ProtectedRoute";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <SettingsProvider>
            <ApiProvider>
              <AiProvider>
                <NovelProvider>
                  <Toaster />
                  <Sonner />
                  <BrowserRouter>
                    <Routes>
                      <Route path="/" element={
                        <ProtectedRoute>
                          <Index />
                        </ProtectedRoute>
                      } />
                      <Route path="/login" element={<Login />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password" element={<ResetPassword />} />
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
                      <Route path="/polish" element={
                        <ProtectedRoute>
                          <PolishChat />
                        </ProtectedRoute>
                      } />
                      <Route path="/settings" element={
                        <ProtectedRoute>
                          <Settings />
                        </ProtectedRoute>
                      } />
                      <Route path="/knowledge" element={
                        <ProtectedRoute>
                          <KnowledgeBase />
                        </ProtectedRoute>
                      } />
                      <Route path="/knowledge-base" element={
                        <ProtectedRoute>
                          <KnowledgeBase />
                        </ProtectedRoute>
                      } />
                      <Route path="/novel-editor" element={
                        <ProtectedRoute>
                          <NovelEditor />
                        </ProtectedRoute>
                      } />
                      <Route path="/novel-detail/:id" element={
                        <ProtectedRoute>
                          <NovelDetail />
                        </ProtectedRoute>
                      } />
                      <Route path="/outline-library" element={
                        <ProtectedRoute>
                          <OutlineLibrary />
                        </ProtectedRoute>
                      } />
                      <Route path="/cloud-files" element={
                        <ProtectedRoute>
                          <CloudFiles />
                        </ProtectedRoute>
                      } />
                      <Route path="/profile" element={
                        <ProtectedRoute>
                          <Profile />
                        </ProtectedRoute>
                      } />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </BrowserRouter>
                </NovelProvider>
              </AiProvider>
            </ApiProvider>
          </SettingsProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
