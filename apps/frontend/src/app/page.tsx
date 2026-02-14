import { HealthCheck } from '@/components/HealthCheck';
import { MixedText } from '@/components/MixedText';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-secondary-900 dark:via-secondary-800 dark:to-secondary-900">
      <div className="container-custom py-16">
        <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-8">
          {/* Header */}
          <div className="text-center space-y-4 animate-fade-in">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900 mb-4">
              <span className="text-4xl">🐙</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              Octopus Monorepo
            </h1>
            <p className="text-xl text-secondary-600 dark:text-secondary-400 max-w-2xl font-mixed">
              یک پروژه حرفه‌ای با <span className="font-mono">NestJS</span> و <span className="font-mono">Next.js</span>
            </p>
          </div>

          {/* Health Check Card */}
          <div className="w-full max-w-2xl animate-slide-up">
            <div className="card dark:card-dark shadow-lg">
              <h2 className="text-2xl font-semibold mb-4 text-center">
                وضعیت سیستم
              </h2>
              <HealthCheck />
            </div>
          </div>

          {/* Start Button */}
          <div className="mt-8 animate-slide-up">
            <Link href="/preview">
              <button className="btn-primary px-8 py-4 text-lg">
                شروع
              </button>
            </Link>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mt-12">
            <div className="card dark:card-dark hover:shadow-lg transition-shadow">
              <div className="text-3xl mb-3">⚡</div>
              <h3 className="text-xl font-semibold mb-2">سریع</h3>
              <p className="text-secondary-600 dark:text-secondary-400">
                با استفاده از Turborepo و pnpm
              </p>
            </div>
            
            <div className="card dark:card-dark hover:shadow-lg transition-shadow">
              <div className="text-3xl mb-3">🔒</div>
              <h3 className="text-xl font-semibold mb-2">امن</h3>
              <p className="text-secondary-600 dark:text-secondary-400">
                TypeScript و Best Practices
              </p>
            </div>
            
            <div className="card dark:card-dark hover:shadow-lg transition-shadow">
              <div className="text-3xl mb-3">📦</div>
              <h3 className="text-xl font-semibold mb-2">Modular</h3>
              <p className="text-secondary-600 dark:text-secondary-400">
                ساختار Monorepo حرفه‌ای
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

