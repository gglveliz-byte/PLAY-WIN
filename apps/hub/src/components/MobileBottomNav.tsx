'use client';

import React from 'react';

interface MobileBottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function MobileBottomNav({ activeTab, onTabChange }: MobileBottomNavProps) {
  const tabs = [
    {
      id: 'games',
      label: '1v1',
      icon: (active: boolean) => (
        <svg className={`w-4 h-4 ${active ? 'text-white' : 'text-stone-600'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M14.5 3.5 20.5 3.5 20.5 9.5 11 19 5 13 14.5 3.5Z" />
          <path d="M5 13l-1.5 1.5M7.5 15.5 6 17M3.5 14.5 9.5 20.5" />
        </svg>
      ),
    },
    {
      id: 'leagues',
      label: 'Ligas',
      icon: (active: boolean) => (
        <svg className={`w-4 h-4 ${active ? 'text-[#f0621a]' : 'text-stone-600'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
          <path d="M7 5.5H4.5A2.5 2.5 0 0 0 7 10M17 5.5h2.5A2.5 2.5 0 0 1 17 10" />
          <path d="M12 14v3M9 20h6M10 17h4l.6 3h-5.2l.6-3Z" />
        </svg>
      ),
    },
    {
      id: 'passport',
      label: 'Pasaporte',
      icon: (active: boolean) => (
        <svg className={`w-4 h-4 ${active ? 'text-[#f0621a]' : 'text-stone-600'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="4" y="3" width="16" height="18" rx="2.5" />
          <circle cx="12" cy="10" r="2.4" />
          <path d="M8.6 16.2c.7-1.4 1.9-2.1 3.4-2.1s2.7.7 3.4 2.1" />
        </svg>
      ),
    },
    {
      id: 'wallet',
      label: 'Billetera',
      icon: (active: boolean) => (
        <svg className={`w-4 h-4 ${active ? 'text-[#f0621a]' : 'text-stone-600'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18a2 2 0 0 1 2 2v1" />
          <path d="M3 7.5V17a2.5 2.5 0 0 0 2.5 2.5H19a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2H5.5" />
          <circle cx="16.5" cy="13.6" r="1.5" fill="currentColor" />
        </svg>
      ),
    },
  ];

  return (
    <nav
      aria-label="Navegación Móvil Principal"
      className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto z-50 bg-[#ffffff]/95 backdrop-blur-lg border-t border-[#eae3d6] px-3 py-1.5 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div className="grid grid-cols-4 items-center">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`tap-press flex flex-col items-center justify-center py-1 gap-0.5 transition cursor-pointer border-0 bg-transparent ${
                isActive ? 'text-[#141210]' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <div
                className={`w-10 h-7 rounded-full flex items-center justify-center transition ${
                  isActive
                    ? 'bg-[#1b1916] text-white shadow-sm ring-1 ring-black/10'
                    : 'bg-transparent text-stone-500'
                }`}
              >
                {tab.icon(isActive)}
              </div>
              <span
                className={`text-[10px] tracking-wider uppercase ${
                  isActive ? 'font-black text-[#141210]' : 'font-bold text-stone-500'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
