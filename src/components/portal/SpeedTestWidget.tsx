import React, { useState } from 'react';
import { Gauge, Play, RotateCcw, CheckCircle2, Zap } from 'lucide-react';

interface SpeedTestWidgetProps {
  maxDownMbps: number;
  maxUpMbps: number;
}

export const SpeedTestWidget: React.FC<SpeedTestWidgetProps> = ({ maxDownMbps, maxUpMbps }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [stage, setStage] = useState<'idle' | 'ping' | 'download' | 'upload' | 'completed'>('idle');
  const [ping, setPing] = useState<number>(0);
  const [jitter, setJitter] = useState<number>(0);
  const [downloadSpeed, setDownloadSpeed] = useState<number>(0);
  const [uploadSpeed, setUploadSpeed] = useState<number>(0);

  const startTest = () => {
    setIsRunning(true);
    setStage('ping');
    setPing(0);
    setJitter(0);
    setDownloadSpeed(0);
    setUploadSpeed(0);

    // Step 1: Ping
    setTimeout(() => {
      const simulatedPing = Math.floor(12 + Math.random() * 15);
      const simulatedJitter = Math.floor(1 + Math.random() * 4);
      setPing(simulatedPing);
      setJitter(simulatedJitter);
      setStage('download');

      // Step 2: Download
      let currentDown = 0;
      const targetDown = +(maxDownMbps * (0.9 + Math.random() * 0.12)).toFixed(1);
      const downInterval = setInterval(() => {
        currentDown += Math.max(1, (targetDown - currentDown) * 0.25);
        if (currentDown >= targetDown - 0.5) {
          clearInterval(downInterval);
          setDownloadSpeed(targetDown);
          setStage('upload');

          // Step 3: Upload
          let currentUp = 0;
          const targetUp = +(maxUpMbps * (0.88 + Math.random() * 0.14)).toFixed(1);
          const upInterval = setInterval(() => {
            currentUp += Math.max(0.8, (targetUp - currentUp) * 0.25);
            if (currentUp >= targetUp - 0.4) {
              clearInterval(upInterval);
              setUploadSpeed(targetUp);
              setStage('completed');
              setIsRunning(false);
            } else {
              setUploadSpeed(+currentUp.toFixed(1));
            }
          }, 100);
        } else {
          setDownloadSpeed(+currentDown.toFixed(1));
        }
      }, 100);
    }, 800);
  };

  const currentDisplaySpeed =
    stage === 'download'
      ? downloadSpeed
      : stage === 'upload'
      ? uploadSpeed
      : stage === 'completed'
      ? downloadSpeed
      : 0;

  return (
    <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-5 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Network Speed Check</h4>
            <p className="text-xs text-slate-400">Live latency & throughput meter</p>
          </div>
        </div>
        <div className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
          Tier: {maxDownMbps} / {maxUpMbps} Mbps
        </div>
      </div>

      {/* Speedometer display */}
      <div className="text-center py-4 bg-slate-950/60 rounded-xl border border-slate-800/80 mb-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-radial from-blue-500/5 to-transparent pointer-events-none"></div>

        <div className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400 font-mono tracking-tight">
          {currentDisplaySpeed.toFixed(1)}
        </div>
        <div className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wider">
          {stage === 'download'
            ? 'Testing Download...'
            : stage === 'upload'
            ? 'Testing Upload...'
            : stage === 'ping'
            ? 'Testing Latency...'
            : stage === 'completed'
            ? 'Download Speed (Mbps)'
            : 'Mbps Ready'}
        </div>

        {isRunning && (
          <div className="w-48 h-1 bg-slate-800 mx-auto mt-3 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 animate-pulse w-full"></div>
          </div>
        )}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2 mb-4 text-center">
        <div className="bg-slate-800/40 rounded-lg p-2 border border-slate-800">
          <span className="block text-[11px] text-slate-400">Ping</span>
          <span className="text-sm font-bold font-mono text-cyan-300">
            {ping ? `${ping} ms` : '--'}
          </span>
        </div>
        <div className="bg-slate-800/40 rounded-lg p-2 border border-slate-800">
          <span className="block text-[11px] text-slate-400">Download</span>
          <span className="text-sm font-bold font-mono text-blue-400">
            {downloadSpeed ? `${downloadSpeed} M` : '--'}
          </span>
        </div>
        <div className="bg-slate-800/40 rounded-lg p-2 border border-slate-800">
          <span className="block text-[11px] text-slate-400">Upload</span>
          <span className="text-sm font-bold font-mono text-emerald-400">
            {uploadSpeed ? `${uploadSpeed} M` : '--'}
          </span>
        </div>
      </div>

      {/* Action button */}
      <button
        onClick={startTest}
        disabled={isRunning}
        className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
          isRunning
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
            : stage === 'completed'
            ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-lg shadow-blue-500/20'
        }`}
      >
        {isRunning ? (
          <>
            <Zap className="w-4 h-4 animate-bounce text-cyan-400" />
            <span>Analyzing Connection...</span>
          </>
        ) : stage === 'completed' ? (
          <>
            <RotateCcw className="w-4 h-4" />
            <span>Retest Performance</span>
          </>
        ) : (
          <>
            <Play className="w-4 h-4 fill-white" />
            <span>Test My Connection</span>
          </>
        )}
      </button>
    </div>
  );
};
