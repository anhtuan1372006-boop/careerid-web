import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import type { PublicUser } from '@/types/auth';

interface AppLayoutProps {
  children: React.ReactNode;
  user?: PublicUser | null;
  onLogout?: () => void;
  hideFooter?: boolean;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  user,
  onLogout,
  hideFooter = false,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink-body overflow-x-clip">
      <Header user={user} onLogout={onLogout} />
      <main className="relative flex-1 w-full">{children}</main>
      {!hideFooter && <Footer />}
    </div>
  );
};
