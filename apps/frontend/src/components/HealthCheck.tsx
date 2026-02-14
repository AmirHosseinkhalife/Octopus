'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

interface HealthStatus {
  status: string;
  timestamp: string;
  service: string;
}

export function HealthCheck() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3099/api';
        const response = await axios.get<HealthStatus>(
          `${apiUrl}/health`,
          { timeout: 5000 }
        );
        setHealth(response.data);
        setError(null);
      } catch (err: any) {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3099/api';
        let errorMessage = 'Backend در دسترس نیست';
        
        if (err.code === 'ECONNREFUSED' || err.message?.includes('Network Error')) {
          errorMessage = `نمی‌تواند به ${apiUrl} متصل شود. مطمئن شوید که backend در حال اجرا است.`;
        } else if (err.response?.status === 404) {
          errorMessage = 'Endpoint health پیدا نشد.';
        } else if (err.code === 'ETIMEDOUT') {
          errorMessage = 'Timeout: Backend پاسخ نمی‌دهد.';
        }
        
        setError(errorMessage);
        console.error('Health check failed:', {
          error: err,
          apiUrl,
          message: err.message,
          code: err.code,
        });
      } finally {
        setLoading(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-6 border-2 border-dashed border-secondary-300 dark:border-secondary-700 rounded-lg">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
          <p className="text-secondary-600 dark:text-secondary-400">در حال بررسی وضعیت Backend...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 rounded-lg bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800">
        <div className="flex items-start space-x-3 space-x-reverse">
          <div className="flex-shrink-0">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-100 dark:bg-red-900">
              <span className="text-red-600 dark:text-red-400 text-xl">❌</span>
            </div>
          </div>
          <div className="flex-1">
            <p className="text-red-600 dark:text-red-400 font-semibold mb-2">{error}</p>
            <div className="text-sm text-red-500 dark:text-red-300 mt-3 space-y-2">
              <p className="font-medium">راه‌حل‌های احتمالی:</p>
              <ul className="list-disc list-inside space-y-1 text-right">
                <li>مطمئن شوید که backend در حال اجرا است</li>
                <li>دستور <code className="bg-red-100 dark:bg-red-900 px-2 py-1 rounded text-xs">pnpm dev</code> را در ریشه پروژه اجرا کنید</li>
                <li>یا به صورت جداگانه: <code className="bg-red-100 dark:bg-red-900 px-2 py-1 rounded text-xs">cd apps/backend && pnpm dev</code></li>
                <li>بررسی کنید که port 3099 آزاد است</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-lg bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800">
      <div className="flex items-start space-x-3 space-x-reverse">
        <div className="flex-shrink-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-100 dark:bg-green-900">
            <span className="text-green-600 dark:text-green-400 text-xl">✅</span>
          </div>
        </div>
        <div className="flex-1">
          <p className="text-green-600 dark:text-green-400 font-semibold mb-3">
            Backend متصل است
          </p>
          {health && (
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-green-200 dark:border-green-800">
                <span className="text-secondary-600 dark:text-secondary-400">Service:</span>
                <span className="font-medium text-secondary-900 dark:text-secondary-100">{health.service}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-green-200 dark:border-green-800">
                <span className="text-secondary-600 dark:text-secondary-400">Status:</span>
                <span className="font-medium text-green-600 dark:text-green-400 capitalize">{health.status}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-secondary-600 dark:text-secondary-400">Time:</span>
                <span className="font-medium text-secondary-900 dark:text-secondary-100">
                  {new Date(health.timestamp).toLocaleString('fa-IR')}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

