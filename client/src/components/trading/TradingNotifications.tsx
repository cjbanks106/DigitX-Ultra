import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface NotificationState {
  type: 'enhanced' | 'simple' | null;
  data: {
    profit?: number;
    target?: number;
    totalTrades?: number;
    winRate?: number;
    title?: string;
    message?: string;
  } | null;
}

let notificationState: NotificationState = { type: null, data: null };
let listeners: Set<() => void> = new Set();
let autoCloseTimer: number | null = null;

const notify = (state: NotificationState) => {
  notificationState = state;
  listeners.forEach(listener => listener());
};

const closeNotification = () => {
  if (autoCloseTimer) {
    clearTimeout(autoCloseTimer);
    autoCloseTimer = null;
  }
  notify({ type: null, data: null });
};

export const showTakeProfitNotification = (
  profit: number,
  target: number,
  totalTrades: number,
  winRate: number
) => {
  closeNotification(); // Close any existing notification
  notify({
    type: 'enhanced',
    data: { profit, target, totalTrades, winRate },
  });
  
  // Auto-close after 7 seconds
  autoCloseTimer = window.setTimeout(() => {
    closeNotification();
  }, 7000);
};

export const showLossNotification = (
  type: 'stop_loss' | 'consecutive_losses' | 'total_losses',
  amount: number
) => {
  closeNotification(); // Close any existing notification
  
  let title = '';
  let message = '';
  
  switch (type) {
    case 'stop_loss':
      title = 'Stop Loss Triggered';
      message = `Your session has reached the stop loss limit of $${amount.toFixed(2)}. Trading has been stopped to protect your account.`;
      break;
    case 'consecutive_losses':
      title = 'Max Consecutive Losses';
      message = `You have reached the maximum consecutive losses limit (${amount}). Trading has been stopped to prevent further losses.`;
      break;
    case 'total_losses':
      title = 'Max Total Losses';
      message = `You have reached the maximum total losses limit (${amount}). Trading has been stopped.`;
      break;
  }
  
  notify({
    type: 'simple',
    data: { title, message },
  });
  
  // Auto-close after 5 seconds
  autoCloseTimer = window.setTimeout(() => {
    closeNotification();
  }, 5000);
};

export function TradingNotifications() {
  const [state, setState] = useState<NotificationState>(notificationState);
  const enhancedRef = useRef<HTMLDivElement>(null);
  const simpleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const listener = () => {
      setState({ ...notificationState });
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.type) {
        closeNotification();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [state.type]);

  if (!state.type) return null;

  return (
    <>
      {/* Enhanced Notification (Take Profit) */}
      {state.type === 'enhanced' && state.data && (
        <div
          ref={enhancedRef}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)' }}
        >
          <div className="w-full max-w-[450px] rounded-xl p-[30px] border-2 border-success bg-gradient-to-br from-success/15 to-primary/15 shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
            <div className="text-center mb-4">
              <div className="text-[60px] mb-3">🎯</div>
              <h3 className="text-xl font-bold text-success mb-2">Take Profit Achieved!</h3>
              <p className="text-sm text-muted-foreground">
                Congratulations! You've reached your profit target.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-card/50 rounded-lg p-3 border border-border/50">
                <div className="text-2xl font-bold text-success mb-1">
                  ${state.data.profit?.toFixed(2) || '0.00'}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Profit Earned
                </div>
              </div>
              <div className="bg-card/50 rounded-lg p-3 border border-border/50">
                <div className="text-2xl font-bold text-primary mb-1">
                  ${state.data.target?.toFixed(2) || '0.00'}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Target
                </div>
              </div>
              <div className="bg-card/50 rounded-lg p-3 border border-border/50">
                <div className="text-2xl font-bold text-foreground mb-1">
                  {state.data.totalTrades || 0}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Total Trades
                </div>
              </div>
              <div className="bg-card/50 rounded-lg p-3 border border-border/50">
                <div className="text-2xl font-bold text-secondary mb-1">
                  {state.data.winRate?.toFixed(1) || '0.0'}%
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Win Rate
                </div>
              </div>
            </div>
            
            <button
              onClick={closeNotification}
              className="w-full py-3 px-4 bg-success hover:bg-success/90 text-white font-semibold rounded-lg transition-colors duration-200"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* Simple Notification (Losses) */}
      {state.type === 'simple' && state.data && (
        <div
          ref={simpleRef}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)' }}
        >
          <div className="w-full max-w-[450px] rounded-xl p-[30px] border border-destructive/30 bg-card/95 shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
            <h3 className="text-xl font-bold text-destructive mb-3 text-center">
              {state.data.title}
            </h3>
            <p className="text-sm text-muted-foreground/80 mb-6 text-center leading-relaxed">
              {state.data.message}
            </p>
            <button
              onClick={closeNotification}
              className="w-full py-3 px-4 border-2 border-destructive text-destructive hover:bg-destructive/10 font-semibold rounded-lg transition-colors duration-200"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </>
  );
}

