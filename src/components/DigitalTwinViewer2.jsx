// DigitalTwinViewer2.jsx
import { useRef, useState, Suspense, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Center, Html } from '@react-three/drei';
import * as THREE from 'three';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { defaultLimits, getComponentStatuses } from '@/data/mockData';

// Helper to map mesh names to clean component names matching the dashboard
const getPartDisplayName = (meshName) => {
  const nameLower = meshName.toLowerCase();
  if (nameLower.includes('ladle')) return 'Ladle';
  if (nameLower.includes('tundish')) return 'Tundish';
  if (nameLower.includes('mold')) return 'Mold';
  if (nameLower.includes('roller') || nameLower.includes('segment')) return 'Roller Segment';
  if (nameLower.includes('cooling') || nameLower.includes('spray')) return 'Secondary Cooling';
  if (nameLower.includes('straightener')) return 'Straightener';
  if (nameLower.includes('torch') || nameLower.includes('cutter') || nameLower.includes('cutting')) return 'Torch Cutting';
  if (nameLower.includes('slab')) return 'Finished Slab';
  return meshName;
};

function Model({ componentData, onPartHover, onPartClick, selectedPart }) {
  const { scene, error } = useGLTF('/models/ccm.glb', true, false, (loader) => {
    loader.dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/'); // ← enables Draco compression
  });

  if (error) {
    console.error("GLTF loading error:", error);
    return <Html center><div className="text-red-500">Failed to load model: {error.message}</div></Html>;
  }
  const modelRef = useRef();
  const [hoveredMesh, setHoveredMesh] = useState(null);

  // Clone scene once and keep it stable
  const stableScene = useMemo(() => scene.clone(true), [scene]);

  // Center & scale model once
  useEffect(() => {
    const box = new THREE.Box3().setFromObject(stableScene);
    const center = box.getCenter(new THREE.Vector3());
    stableScene.position.sub(center);
    stableScene.scale.setScalar(3); // scale that fits best in the layout
    stableScene.rotation.set(0, 0, 0);
  }, [stableScene]);

  // Calculate component statuses
  const componentStatuses = useMemo(() => {
    return getComponentStatuses(componentData, defaultLimits);
  }, [componentData]);

  // Helper to map status to dark colors requested by user
  const getStatusColor = (status) => {
    if (status === 'critical') return new THREE.Color('#ff0000'); // Dark Red
    if (status === 'warning') return new THREE.Color('#ffaa00'); // Dark Yellow
    return new THREE.Color('#008000'); // Dark Green
  };

  const getPartStatus = (meshName) => {
    const nameLower = meshName.toLowerCase();
    if (nameLower.includes('ladle')) return componentStatuses.find(s => s.name === 'Ladle')?.status || 'normal';
    if (nameLower.includes('tundish')) return componentStatuses.find(s => s.name === 'Tundish')?.status || 'normal';
    if (nameLower.includes('mold')) return componentStatuses.find(s => s.name === 'Mold')?.status || 'normal';
    if (nameLower.includes('roller') || nameLower.includes('segment')) return componentStatuses.find(s => s.name === 'Roller Segment')?.status || 'normal';
    if (nameLower.includes('cooling') || nameLower.includes('spray')) return componentStatuses.find(s => s.name === 'Secondary Cooling')?.status || 'normal';
    if (nameLower.includes('straightener')) return componentStatuses.find(s => s.name === 'Straightener')?.status || 'normal';
    if (nameLower.includes('torch') || nameLower.includes('cutter') || nameLower.includes('cutting')) return componentStatuses.find(s => s.name === 'Torch Cutting')?.status || 'normal';
    if (nameLower.includes('slab')) return componentStatuses.find(s => s.name === 'Finished Slab')?.status || 'normal';
    return 'normal';
  };

  // Color traversing based on status
  useEffect(() => {
    stableScene.traverse((child) => {
      if (child.isMesh) {
        const meshName = child.name || '';
        const partStatus = getPartStatus(meshName);
        console.log("partStatus: ", partStatus)
        const color = getStatusColor(partStatus);

        if (child.material) {
          child.material = child.material.clone();
          child.material.color.copy(color);
          child.material.emissive.copy(color);
          child.material.emissiveIntensity = 0.5;
          child.material.roughness = 0.3;
          child.material.metalness = 0.7;
          child.material.needsUpdate = true;
        }
      }
    });
  }, [componentStatuses, stableScene]);

  // Apply hover / selection emissive glow
  useEffect(() => {
    stableScene.traverse((child) => {
      if (child.isMesh && child.material) {
        const isHovered = hoveredMesh === child.name;
        const isSelected = selectedPart === getPartDisplayName(child.name);

        if (isHovered || isSelected) {
          child.material.emissive.set('#00c8ff');
          child.material.emissiveIntensity = isSelected ? 0.85 : 0.55;
        } else {
          const meshName = child.name || '';
          const partStatus = getPartStatus(meshName);
          const color = getStatusColor(partStatus);
          child.material.emissive.copy(color);
          child.material.emissiveIntensity = 0.5;
        }
      }
    });
  }, [stableScene, hoveredMesh, selectedPart, componentStatuses]);

  // Continuous slow auto-rotation around Y axis (similar to EV motor rotating)
  // useFrame((state, delta) => {
  //   if (modelRef.current) {
  //     modelRef.current.rotation.y += delta * 0.18; // smooth 360-degree rotation
  //   }
  // });

  // Hover & click handlers
  const handlePointerOver = (e) => {
    e.stopPropagation();
    const mesh = e.object;
    const name = mesh.name || 'Component';
    setHoveredMesh(name);

    const worldPos = new THREE.Vector3();
    mesh.getWorldPosition(worldPos);

    // Position tooltip nicely relative to mesh
    worldPos.y += 0.8;

    const displayName = getPartDisplayName(name);
    onPartHover({ name: displayName, position: worldPos });
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e) => {
    e.stopPropagation();
    setHoveredMesh(null);
    onPartHover(null);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e) => {
    e.stopPropagation();
    const mesh = e.object;
    const name = mesh.name || 'Component';
    const displayName = getPartDisplayName(name);
    onPartClick(displayName);
  };

  return (
    <Center>
      <group ref={modelRef}>
        <primitive
          object={stableScene}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        />
      </group>
    </Center>
  );
}

function ComponentTooltip({ partName, position, componentData }) {
  const renderReadings = () => {
    switch (partName) {
      case 'Ladle':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Temperature:</span>
              <span className="font-mono text-orange-400">1550°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Steel Weight:</span>
              <span className="font-mono text-cyan-400">120 Tons</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">State:</span>
              <span className="font-mono text-green-400">Pouring</span>
            </div>
          </>
        );
      case 'Tundish':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Temperature:</span>
              <span className="font-mono text-orange-400">1480°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Weight capacity:</span>
              <span className="font-mono text-cyan-400">25 Tons</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Refractory Life:</span>
              <span className="font-mono text-green-400">92%</span>
            </div>
          </>
        );
      case 'Mold':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Top Temp:</span>
              <span className="font-mono">{componentData.moldTemperature?.top.toFixed(1)}°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Bottom Temp:</span>
              <span className="font-mono">{componentData.moldTemperature?.bottom.toFixed(1)}°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Frequency:</span>
              <span className="font-mono">120 Hz</span>
            </div>
          </>
        );
      case 'Roller Segment':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Segment Temp:</span>
              <span className="font-mono">54.5°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Rollers Count:</span>
              <span className="font-mono">16 Rollers</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Alignment Dev:</span>
              <span className="font-mono text-status-warning">0.24 mm</span>
            </div>
          </>
        );
      case 'Secondary Cooling':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Flow Rate:</span>
              <span className="font-mono">{componentData.coolingWater?.flowRate.toFixed(1)} LPM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pressure:</span>
              <span className="font-mono">{componentData.coolingWater?.pressure.toFixed(2)} Bar</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Efficiency:</span>
              <span className="font-mono">{componentData.coolingWater?.efficiency.toFixed(1)}%</span>
            </div>
          </>
        );
      case 'Straightener':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Hydr Pressure:</span>
              <span className="font-mono">{componentData.hydraulicPressure?.toFixed(1)} Bar</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Drive Speed:</span>
              <span className="font-mono">{componentData.castingSpeed?.toFixed(2)} m/min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Motor Power:</span>
              <span className="font-mono">{componentData.energy?.power.toFixed(1)} kW</span>
            </div>
          </>
        );
      case 'Torch Cutting':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Flame Temp:</span>
              <span className="font-mono text-orange-400">1100°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cut Length:</span>
              <span className="font-mono">6.2 m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Torch Status:</span>
              <span className="font-mono text-green-400">Ready</span>
            </div>
          </>
        );
      case 'Finished Slab':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Thickness:</span>
              <span className="font-mono">{componentData.quality?.slabThickness.toFixed(1)} mm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Width:</span>
              <span className="font-mono">{componentData.quality?.slabWidth.toFixed(0)} mm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Surface Temp:</span>
              <span className="font-mono">{componentData.quality?.surfaceTemp?.zone4.toFixed(1)}°C</span>
            </div>
          </>
        );
      default:
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Temperature:</span>
              <span className="font-mono text-orange-400">{componentData.moldTemperature?.top.toFixed(1)}°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Steel Weight:</span>
              <span className="font-mono text-cyan-400">120 Tons</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">State:</span>
              <span className="font-mono text-green-400">Pouring</span>
            </div>
          </>
        );
    }
  };

  return (
    <Html position={[position.x, position.y, position.z]} center>
      <div className="min-w-[200px] bg-background/95 backdrop-blur-md border border-cyan-500/50 rounded-lg p-3 shadow-[0_0_20px_rgba(0,200,255,0.25)] pointer-events-none z-50">
        <h4 className="text-sm font-bold text-cyan-400 mb-2 font-display uppercase tracking-wider">
          {partName}
        </h4>
        <div className="space-y-1.5 text-xs">
          {renderReadings()}
        </div>
      </div>
    </Html>
  );
}

function Scene({
  componentData,
  hoveredPart,
  onPartHover,
  onPartClick,
  selectedPart,
}) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#06b6d4" />
      <pointLight position={[-10, -10, -10]} intensity={0.8} color="#8b5cf6" />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#f0abfc" />
      <directionalLight position={[5, 5, 5]} intensity={0.6} />

      <Model
        componentData={componentData}
        onPartHover={onPartHover}
        onPartClick={onPartClick}
        selectedPart={selectedPart}
      />

      {hoveredPart && (
        <ComponentTooltip
          partName={hoveredPart.name}
          position={hoveredPart.position}
          componentData={componentData}
        />
      )}

      <OrbitControls
        enablePan
        enableZoom
        enableRotate
        maxPolarAngle={Math.PI / 1.5}
        minPolarAngle={Math.PI / 4}
        rotateSpeed={0.8}
        zoomSpeed={1.2}
        panSpeed={0.6}
      />
    </>
  );
}

useGLTF.preload('/models/ccm.glb');

export function DigitalTwinViewer2({ componentData, onComponentClick, activeTab = 'condition' }) {
  const [hoveredPart, setHoveredPart] = useState(null);
  const [selectedPart, setSelectedPart] = useState(null);
  const { theme } = useTheme();

  const handlePartClick = (partName) => {
    setSelectedPart(selectedPart === partName ? null : partName);
    onComponentClick?.(partName);
  };

  return (
    <div className={`relative w-full h-full min-h-[600px] ${theme === 'light' ? 'bg-gradient-to-br from-gray-100 to-white' : 'bg-gradient-to-br from-gray-950 to-black'} rounded-xl overflow-hidden border border-cyan-900/30 shadow-2xl`}>
      {/* Header */}
      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between px-6 py-3 bg-black/60 backdrop-blur-md rounded-lg border border-cyan-800/50">
        <h3 className="text-lg font-bold text-cyan-400 tracking-wider">
          CCM 3D DIGITAL TWIN
        </h3>
        <div className="flex items-center gap-6 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-green-400">Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-yellow-400">Warning</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-red-400">Critical</span>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <Suspense
        fallback={
          <div className="absolute inset-0 flex items-center justify-center text-cyan-400">
            Loading 3D Model...
          </div>
        }
      >
        <Canvas camera={{ position: [0, 4, 8], fov: 42 }} gl={{ antialias: true }}>
          <Scene
            componentData={componentData}
            hoveredPart={hoveredPart}
            onPartHover={setHoveredPart}
            onPartClick={handlePartClick}
            selectedPart={selectedPart}
          />
        </Canvas>
      </Suspense>
    </div>
  );
}