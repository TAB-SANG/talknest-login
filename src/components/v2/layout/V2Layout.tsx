import React from 'react';
import { V2Sidebar } from './V2Sidebar';
import { V2Header } from './V2Header';

interface V2LayoutProps {
  children: React.ReactNode;
}

export const V2Layout: React.FC<V2LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background">
      <V2Header />
      <div className="flex">
        <V2Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};