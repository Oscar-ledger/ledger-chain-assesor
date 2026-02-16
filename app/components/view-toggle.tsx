'use client';

import { Code, BarChart3 } from 'lucide-react';
import { ViewMode } from '@/app/types/assessment';

interface ViewToggleProps {
  currentMode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
}

export function ViewToggle({ currentMode, onModeChange }: ViewToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-gray-100 rounded-md p-0.5">
      <button
        onClick={() => onModeChange('sales')}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded transition-all ${
          currentMode === 'sales'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        <BarChart3 className="h-4 w-4" />
        Summary
      </button>
      <button
        onClick={() => onModeChange('developer')}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded transition-all ${
          currentMode === 'developer'
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        <Code className="h-4 w-4" />
        Technical
      </button>
    </div>
  );
}
