import { MainInterface } from '@/components/oracle-ai/main-interface';

export default function Home() {
  return (
    <div className="relative min-h-screen w-full bg-background font-body overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_hsl(var(--primary)/0.1),transparent_40%)]"></div>
        <div className="absolute top-0 left-0 h-full w-full bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,hsl(var(--primary)/0.05)_2px,hsl(var(--primary)/0.05)_3px)]"></div>
        <div className="absolute top-0 left-0 h-full w-full bg-[repeating-linear-gradient(90deg,transparent,transparent_2px,hsl(var(--primary)/0.05)_2px,hsl(var(--primary)/0.05)_3px)]"></div>
      </div>
      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center p-4 sm:p-6 md:p-8">
        <MainInterface />
      </main>
    </div>
  );
}
