import { cn } from "@/lib/utils";

export const OracleIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    className={cn("oracle-icon", className)}
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <style>
        {`
          .oracle-icon .core {
            fill: hsl(var(--primary));
            filter: url(#glow);
            animation: pulse 4s ease-in-out infinite;
          }
          .oracle-icon .ring-1, .oracle-icon .ring-2, .oracle-icon .ring-3 {
            fill: none;
            stroke: hsl(var(--primary));
            stroke-width: 2;
            transform-origin: center;
          }
          .oracle-icon .ring-1 {
            animation: rotate-cw 10s linear infinite;
          }
          .oracle-icon .ring-2 {
            animation: rotate-ccw 12s linear infinite;
          }
          .oracle-icon .ring-3 {
            stroke-dasharray: 10 5;
            animation: rotate-cw 15s linear infinite, dash 1s linear infinite;
          }
          @keyframes rotate-cw {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes rotate-ccw {
            from { transform: rotate(0deg); }
            to { transform: rotate(-360deg); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 0.8; transform: scale(0.95); }
            50% { opacity: 1; transform: scale(1.05); }
          }
           @keyframes dash {
            to { stroke-dashoffset: 15; }
          }
        `}
      </style>
    </defs>
    <circle className="ring-1" cx="50" cy="50" r="30" />
    <circle className="ring-2" cx="50" cy="50" r="40" />
    <circle className="ring-3" cx="50" cy="50" r="48" />
    <circle className="core" cx="50" cy="50" r="15" />
  </svg>
);
