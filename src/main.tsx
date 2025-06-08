
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from './contexts/AuthContext';
import { NovelProvider } from './contexts/NovelContext';
import { AiProvider } from './contexts/AiContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { ApiProvider } from './contexts/ApiContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <NovelProvider>
            <AiProvider>
              <SettingsProvider>
                <ApiProvider>
                  <App />
                  <Toaster />
                </ApiProvider>
              </SettingsProvider>
            </AiProvider>
          </NovelProvider>
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>
);
