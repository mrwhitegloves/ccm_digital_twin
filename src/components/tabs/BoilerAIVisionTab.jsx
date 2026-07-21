// BoilerAIVisionTab.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Camera, ShieldAlert, Cpu, Eye, CheckCircle2, AlertTriangle, Video, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BoilerAIVisionTab({ data }) {
  const [selectedCamera, setSelectedCamera] = useState('cam1');
  const canvasRef = useRef(null);

  const cameras = [
    { id: 'cam1', name: 'Camera 1: Furnace Flame', loc: 'Furnace Chamber' },
    { id: 'cam2', name: 'Camera 2: Water Tube Bank', loc: 'Water Tubes' },
    { id: 'cam3', name: 'Camera 3: Superheater', loc: 'Superheater Outlet' },
    { id: 'cam4', name: 'Camera 4: Steam Drum', loc: 'Top Drum Level' },
    { id: 'cam5', name: 'Camera 5: Feed Water Pump', loc: 'Pump Bay' },
    { id: 'cam6', name: 'Camera 6: Boiler Casing', loc: 'Outer Structure' }
  ];

  const detections = [
    { label: 'Pipe Leakage', confidence: 96, status: 'warning' },
    { label: 'Steam Leakage', confidence: 94, status: 'normal' },
    { label: 'Thermal Hotspot', confidence: 91, status: 'critical' },
    { label: 'Corrosion', confidence: 93, status: 'normal' },
    { label: 'Insulation Damage', confidence: 95, status: 'normal' },
    { label: 'Water Dripping', confidence: 98, status: 'normal' }
  ];

  const historyLogs = [
    { time: '12:14', event: 'Tube Leakage', location: 'Water Tube #12', level: 'warning' },
    { time: '12:19', event: 'Feed Pump Hot', location: 'Bearing Assembly', level: 'normal' },
    { time: '12:26', event: 'Steam Leak', location: 'Economizer Outlet', level: 'critical' },
    { time: '12:31', event: 'Corrosion Spot', location: 'Burner Housing', level: 'normal' }
  ];

  // Draw simulated camera stream with animated bounding boxes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let time = 0;

    const render = () => {
      time += 0.03;
      const width = canvas.width;
      const height = canvas.height;

      // Dark background gradient simulating infrared/CCTV camera
      const bgGradient = ctx.createLinearGradient(0, 0, width, height);
      if (selectedCamera === 'cam1') {
        bgGradient.addColorStop(0, '#090a0f');
        bgGradient.addColorStop(0.5, '#1e0c03');
        bgGradient.addColorStop(1, '#050201');
      } else {
        bgGradient.addColorStop(0, '#090d16');
        bgGradient.addColorStop(0.5, '#04101e');
        bgGradient.addColorStop(1, '#02060d');
      }
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      // Draw simulated grid/lines
      ctx.strokeStyle = 'rgba(0, 200, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw camera graphics (Furnace flame glow or tube structures)
      if (selectedCamera === 'cam1') {
        const flameX = width / 2 + Math.sin(time * 2) * 15;
        const flameY = height / 2 + Math.cos(time * 3) * 10;
        const radial = ctx.createRadialGradient(flameX, flameY, 10, flameX, flameY, 120);
        radial.addColorStop(0, 'rgba(255, 120, 0, 0.9)');
        radial.addColorStop(0.5, 'rgba(255, 50, 0, 0.4)');
        radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = radial;
        ctx.beginPath();
        ctx.arc(flameX, flameY, 120, 0, Math.PI * 2);
        ctx.fill();
      }

      // Animated YOLO Bounding Boxes
      const box1X = 140 + Math.sin(time) * 5;
      const box1Y = 80 + Math.cos(time * 0.8) * 4;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(box1X, box1Y, 180, 110);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(box1X, box1Y - 20, 140, 20);
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px monospace';
      ctx.fillText('HOTSPOT DETECTED 91%', box1X + 5, box1Y - 6);

      const box2X = 360;
      const box2Y = 160;
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(box2X, box2Y, 150, 90);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(box2X, box2Y - 18, 120, 18);
      ctx.fillStyle = '#000000';
      ctx.font = '9px monospace';
      ctx.fillText('PIPE LEAKAGE 96%', box2X + 4, box2Y - 5);

      // Stamp timestamp & camera status
      ctx.fillStyle = '#00c8ff';
      ctx.font = '11px monospace';
      ctx.fillText(`CCTV FEED :: ${cameras.find(c => c.id === selectedCamera)?.name.toUpperCase()} [REC]`, 15, 25);
      ctx.fillText(`YOLOv11 INFERENCE: 18ms | 30 FPS`, 15, height - 15);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [selectedCamera]);

  return (
    <div className="absolute inset-0 flex pointer-events-auto">
      {/* Left Panel Overlay */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-r border-border/30 h-[calc(100vh-160px)]">
        {/* Camera Selection */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <Camera className="w-4 h-4 text-cyan-400" />
            Live Camera Feeds
          </h4>
          <div className="space-y-1.5 text-xs">
            {cameras.map((cam) => (
              <button
                key={cam.id}
                onClick={() => setSelectedCamera(cam.id)}
                className={cn(
                  'w-full text-left p-2 rounded border transition-colors flex justify-between items-center text-[11px]',
                  selectedCamera === cam.id
                    ? 'bg-cyan-950/60 border-cyan-500/60 text-cyan-300 font-bold'
                    : 'bg-secondary/30 border-cyan-900/20 text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
                )}
              >
                <span>{cam.name}</span>
                <Video className="w-3 h-3 text-cyan-400" />
              </button>
            ))}
          </div>
        </div>

        {/* AI Detection Capabilities */}
        {/* <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <Eye className="w-4 h-4 text-purple-400" />
            YOLOv11 Model Detections
          </h4>
          <div className="space-y-1.5 text-xs">
            {detections.map((det) => (
              <div key={det.label} className="flex justify-between items-center p-1.5 bg-secondary/30 rounded border border-cyan-900/20 text-[11px]">
                <span className="text-muted-foreground">{det.label}</span>
                <span className="font-mono font-bold text-cyan-300">{det.confidence}%</span>
              </div>
            ))}
          </div>
        </div> */}
      </div>

      {/* Center Simulated Camera View Overlay */}
      <div className="flex-1 p-4 flex flex-col items-center justify-center bg-slate-950/80 border-x border-border/20 z-[55] pointer-events-auto h-[calc(100vh-150px)] overflow-hidden">
        <div className="relative w-full max-w-[620px] aspect-[16/10] bg-black rounded-lg border border-cyan-800/40 shadow-2xl overflow-hidden">
          <canvas
            ref={canvasRef}
            width={600}
            height={380}
            className="w-full h-full object-contain"
          />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] pointer-events-none" />
        </div>
      </div>

      {/* Right Panel Overlay */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-l border-border/30 h-[calc(100vh-160px)]">
        {/* Detection Summary */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Detection Summary
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Total Objects</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">32</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Normal Items</span>
              <span className="font-mono font-bold text-green-400 text-sm">26</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Warnings</span>
              <span className="font-mono font-bold text-yellow-400 text-sm">4</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Critical Alerts</span>
              <span className="font-mono font-bold text-red-400 text-sm">2</span>
            </div>
          </div>
        </div>

        {/* Edge AI Hardware */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            Edge AI Hardware Specs
          </h4>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">AI Processor:</span>
              <span className="font-mono text-cyan-300">NVIDIA Jetson AGX</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Inference Latency:</span>
              <span className="font-mono text-green-400">18 ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Vision Architecture:</span>
              <span className="font-mono text-cyan-300">YOLOv11 Heavy</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Overall Confidence:</span>
              <span className="font-mono text-green-400">96.4%</span>
            </div>
          </div>
        </div>

        {/* Detection History */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-3 shadow-xl space-y-2 text-xs">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground border-b border-cyan-900/20 pb-1">
            Vision Event History Log
          </h4>
          <div className="space-y-1 text-[11px]">
            {historyLogs.map((log, i) => (
              <div key={i} className="flex justify-between items-center">
                <span className="font-mono text-cyan-400 text-[10px]">{log.time}</span>
                <span className="text-foreground font-medium">{log.event}</span>
                <span className="text-[9px] text-muted-foreground">{log.location}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BoilerAIVisionTab;
