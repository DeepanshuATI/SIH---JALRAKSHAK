import Sidebar from '@/components/Sidebar';
import ProfileIcon from '@/components/ProfileIcon';
import React from 'react'; 


type DashboardLayoutProps = {
  children: React.ReactNode;
};


export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-cyan-100">
      <Sidebar />
      <main className="flex-1 p-6 md:p-8 overflow-y-auto relative">
        
        <div className="absolute top-6 right-8 z-20">
          <ProfileIcon />
        </div>
        
        
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-cyan-300/20 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>
        <div className="relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}