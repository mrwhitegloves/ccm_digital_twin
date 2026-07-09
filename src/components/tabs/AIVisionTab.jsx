// AIVisionTab.jsx
import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Camera, ShieldAlert, Cpu, CheckCircle2, History, AlertTriangle } from 'lucide-react';

export const AIVisionTab = ({ currentData }) => {
  const [selectedCamera, setSelectedCamera] = useState('cam1');
  const canvasRef = useRef(null);

  const cameras = [
    { id: 'cam1', name: 'Camera 1: Mold Slag / Liquid Level', status: 'Optimal' },
    { id: 'cam2', name: 'Camera 2: Roller Segment Alignment', status: 'Warning' },
    { id: 'cam3', name: 'Camera 3: Secondary Cooling Sprays', status: 'Optimal' },
    { id: 'cam4', name: 'Camera 4: Torch Cut Length Verification', status: 'Optimal' }
  ];

  const confidenceScores = [
    { label: 'Roller Misalignment', confidence: 96, status: 'warning' },
    { label: 'Spray Blockage', confidence: 94, status: 'warning' },
    { label: 'Water Leakage', confidence: 88, status: 'normal' },
    { label: 'Scale Formation', confidence: 91, status: 'normal' },
    { label: 'Surface Crack', confidence: 98, status: 'critical' }
  ];

  const detectionHistory = [
    { time: '12:17', event: 'Thermal Anomaly Normalization', camera: 'Cam 1', status: 'normal' },
    { time: '12:15', event: 'Nozzle 5 Blockage Detected', camera: 'Cam 3', status: 'warning' },
    { time: '12:12', event: 'Roller 14 Temperature Warning', camera: 'Cam 2', status: 'warning' },
    { time: '12:05', event: 'Ladle-to-Tundish Slag Breakout Warning', camera: 'Cam 1', status: 'critical' }
  ];

  // Draw simulated video feed and AI detection bounding boxes on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;
    let frameCount = 0;

    const render = () => {
      frameCount++;
      // Clear canvas
      ctx.fillStyle = '#07090e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid background to look like telemetry camera
      ctx.strokeStyle = 'rgba(0, 200, 255, 0.05)';
      ctx.lineWidth = 1;
      const gridSize = 30;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw camera-specific graphics
      if (selectedCamera === 'cam1') {
        // MOLD SLAG & LIQUID LEVEL MONITORING
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        // Draw Mold Outline
        ctx.strokeRect(100, 100, 400, 250);

        // Draw steel liquid level (waving orange area)
        ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
        ctx.fillRect(101, 230 + Math.sin(frameCount * 0.05) * 4, 398, 119);

        ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
        ctx.beginPath();
        ctx.moveTo(100, 230 + Math.sin(frameCount * 0.05) * 4);
        ctx.lineTo(500, 230 + Math.sin(frameCount * 0.05) * 4);
        ctx.stroke();

        // Bounding Box 1: Molten core check
        ctx.strokeStyle = '#22c55e'; // Green box
        ctx.lineWidth = 2;
        ctx.strokeRect(180, 140, 240, 60);
        ctx.fillStyle = '#22c55e';
        ctx.font = '10px monospace';
        ctx.fillText('LIQUID STEEL LEVEL: 86.4% [OPTIMAL]', 180, 135);

        // Bounding Box 2: Slag spot check (simulated sliding detection)
        const slagX = 140 + Math.sin(frameCount * 0.01) * 30;
        ctx.strokeStyle = '#eab308'; // Yellow box
        ctx.strokeRect(slagX, 220, 90, 40);
        ctx.fillStyle = '#eab308';
        ctx.fillText('SLAG CLUSTER CONF: 78.5%', slagX, 215);

      } else if (selectedCamera === 'cam2') {
        // ROLLER SEGMENT ALIGNMENT CHECK
        // Draw a set of rotating circles representing rollers
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          const cx = 100 + i * 100;
          const cy = 200;

          // Draw roller outline
          ctx.beginPath();
          ctx.arc(cx, cy, 35, 0, Math.PI * 2);
          ctx.stroke();

          // Draw spoke lines rotating
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(
            cx + Math.cos(frameCount * 0.02) * 35,
            cy + Math.sin(frameCount * 0.02) * 35
          );
          ctx.stroke();
        }

        // Bounding Box on Roller 14 (warning)
        ctx.strokeStyle = '#ef4444'; // Red alert box
        ctx.lineWidth = 2.5;
        ctx.strokeRect(360, 140, 80, 120);
        ctx.fillStyle = '#ef4444';
        ctx.font = '10px monospace';
        ctx.fillText('ROLLER 14 DEV: 0.24mm [CRITICAL]', 360, 130);

      } else if (selectedCamera === 'cam3') {
        // SECONDARY COOLING WATER SPRAYS
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1;
        // Draw steel strand (slab) going through
        ctx.fillStyle = 'rgba(224, 100, 60, 0.4)';
        ctx.fillRect(50, 160, 500, 80);

        // Water sprays (blue lines)
        ctx.strokeStyle = 'rgba(0, 168, 255, 0.4)';
        for (let i = 0; i < 15; i++) {
          const x = 80 + i * 32;
          ctx.beginPath();
          ctx.moveTo(x, 100);
          ctx.lineTo(x + Math.sin(frameCount * 0.1 + i) * 5, 155);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(x, 300);
          ctx.lineTo(x + Math.sin(frameCount * 0.1 + i) * 5, 245);
          ctx.stroke();
        }

        // Nozzle 5 Flow Blockage highlight box
        ctx.strokeStyle = '#f59e0b'; // Yellow box
        ctx.lineWidth = 2;
        ctx.strokeRect(228, 85, 36, 80);
        ctx.fillStyle = '#f59e0b';
        ctx.font = '10px monospace';
        ctx.fillText('NOZZLE 5 FLOW: LOW (94%)', 228, 78);

      } else if (selectedCamera === 'cam4') {
        // TORCH CUTTING LENGTH
        ctx.fillStyle = 'rgba(150, 150, 150, 0.3)';
        // Draw steel slab
        ctx.fillRect(50, 180, 380, 60);

        // Cutting torch flame
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(430, 120);
        ctx.lineTo(430, 300);
        ctx.stroke();

        // Laser pointer check
        ctx.fillStyle = 'rgba(239, 68, 68, 0.6)';
        ctx.fillRect(425, 205 + Math.sin(frameCount * 0.2) * 5, 10, 10);

        // Bounding Box
        ctx.strokeStyle = '#22c55e'; // Green box
        ctx.lineWidth = 2;
        ctx.strokeRect(300, 160, 150, 100);
        ctx.fillStyle = '#22c55e';
        ctx.font = '10px monospace';
        ctx.fillText('CUT LENGTH: 6.20m [OK]', 300, 150);
      }

      // Camera telemetry overlay text
      ctx.fillStyle = '#00c8ff';
      ctx.font = '11px monospace';
      ctx.fillText(`CAM FEED: ${cameras.find(c => c.id === selectedCamera).name.toUpperCase()}`, 15, 25);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fillText(`RESOLUTION: 1920x1080 | FPS: 30.0 | MODE: AI INFERENCE`, 15, 42);
      ctx.fillText(`TIME: ${new Date().toLocaleTimeString()}`, 15, 59);

      // Record indicator blinking
      if (Math.floor(frameCount / 15) % 2 === 0) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(canvas.width - 25, 20, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.fillText('REC', canvas.width - 55, 24);
      } else {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
        ctx.fillText('REC', canvas.width - 55, 24);
      }

      // Border bounds
      ctx.strokeStyle = 'rgba(0, 200, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, [selectedCamera]);

  return (
    <div className="absolute inset-0 flex pointer-events-auto">
      {/* Left Panel - Camera Selector */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-r border-border/30 h-[calc(100vh-160px)]">
        <div className="industrial-card">
          <div className="industrial-card-header">AI Video Feed Selection</div>
          <div className="p-2 space-y-2">
            {cameras.map((cam) => (
              <button
                key={cam.id}
                onClick={() => setSelectedCamera(cam.id)}
                className={cn(
                  "w-full text-left p-2.5 rounded border text-xs flex flex-col gap-1 transition-all duration-200",
                  selectedCamera === cam.id
                    ? "bg-cyan-950/40 border-cyan-500/60 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                    : "bg-secondary/20 border-border/40 text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
                )}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <Camera className={cn("w-3.5 h-3.5", selectedCamera === cam.id ? "text-cyan-400" : "text-muted-foreground")} />
                  <span>{cam.name}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] mt-0.5 w-full">
                  <span>AI status: </span>
                  <span className={cn(
                    "font-bold",
                    cam.status === 'Optimal' ? 'text-status-normal' : 'text-status-warning'
                  )}>
                    {cam.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* AI Analytics System Details */}
        <div className="industrial-card">
          <div className="industrial-card-header">Edge AI Processor Info</div>
          <div className="p-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Processor:</span>
              <span className="font-mono text-white">NVIDIA Jetson AGX</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Latency:</span>
              <span className="font-mono text-cyan-400">12 ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Model:</span>
              <span className="font-mono text-white">YOLOv8-SteelSeg-v2</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Inference load:</span>
              <span className="font-mono text-cyan-400">42%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Center Panel - Simulated Video Analytics Screen */}
      {/* Cover overlay over 3D viewer space */}
      <div className="flex-1 p-4 flex flex-col items-center justify-center bg-slate-950/80 border-x border-border/20 z-[55] pointer-events-auto h-[calc(100vh-150px)] overflow-hidden">
        <div className="relative w-full max-w-[620px] aspect-[16/10] bg-black rounded-lg border border-cyan-800/40 shadow-2xl overflow-hidden">
          <canvas
            ref={canvasRef}
            width={600}
            height={380}
            className="w-full h-full object-contain"
          />
          {/* Overlay scanner lines */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] pointer-events-none" />
        </div>
      </div>

      {/* Right Panel - Confidences & Event History */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-l border-border/30 h-[calc(100vh-160px)]">
        {/* Detection Confidence Levels */}
        <div className="industrial-card">
          <div className="industrial-card-header">Model Confidence Values</div>
          <div className="p-3 space-y-3">
            {confidenceScores.map((score, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-white">{score.label}</span>
                  <span className="font-mono text-cyan-400">{score.confidence}%</span>
                </div>
                <div className="progress-bar">
                  <div
                    className={cn(
                      "progress-fill bg-cyan-400",
                      score.status === 'warning' && 'bg-status-warning',
                      score.status === 'critical' && 'bg-status-critical'
                    )}
                    style={{ width: `${score.confidence}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Detection Summary */}
        <div className="industrial-card">
          <div className="industrial-card-header">Detection Summary (Last 1 Hour)</div>
          <div className="p-3 grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-2 border border-border/40 rounded bg-secondary/20 col-span-2">
              <span className="text-[10px] text-muted-foreground uppercase block">Objects Processed</span>
              <span className="text-base font-bold font-mono text-white">18</span>
            </div>
            <div className="p-2 border border-border/40 rounded bg-secondary/20">
              <span className="text-[10px] text-status-normal uppercase block">Optimal</span>
              <span className="text-sm font-bold font-mono text-status-normal">15</span>
            </div>
            <div className="p-2 border border-border/40 rounded bg-secondary/20">
              <span className="text-[10px] text-status-warning uppercase block">Warnings</span>
              <span className="text-sm font-bold font-mono text-status-warning">2</span>
            </div>
          </div>
        </div>

        {/* Vision Detection History log */}
        <div className="industrial-card">
          <div className="industrial-card-header flex items-center gap-1">
            <History className="w-3.5 h-3.5" />
            <span>Detection History Log</span>
          </div>
          <div className="p-2 space-y-2 max-h-[160px] overflow-y-auto">
            {detectionHistory.map((hist, idx) => (
              <div
                key={idx}
                className="p-1.5 rounded border border-border/40 bg-secondary/10 text-[10px] flex justify-between items-start gap-1"
              >
                <div>
                  <div className="font-semibold text-white">{hist.event}</div>
                  <div className="text-[9px] text-muted-foreground/80 mt-0.5">Camera: {hist.camera}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-mono text-cyan-400 bg-secondary/40 px-1 rounded">{hist.time}</span>
                  <span className={cn(
                    "text-[8px] font-bold px-1 rounded-sm uppercase",
                    hist.status === 'normal' ? 'bg-green-500/20 text-green-400' :
                      hist.status === 'warning' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-red-500/20 text-red-400'
                  )}>
                    {hist.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
