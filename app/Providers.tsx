'use client';

import { AuthProvider } from './context/AuthContext';
import AdminFloatingButton from './components/AdminFloatingButton';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <AdminFloatingButton />
    </AuthProvider>
  );
}

