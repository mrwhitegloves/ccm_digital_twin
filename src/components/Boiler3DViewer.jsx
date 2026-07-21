// Boiler3DViewer.jsx
import { useRef, useState, Suspense, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Center, Html } from '@react-three/drei';
import * as THREE from 'three';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { defaultBoilerLimits, getBoilerComponentStatuses } from '@/data/boilerMockData';

// Helper to map mesh names to clean component names matching the dashboard
const getBoilerPartDisplayName = (meshName) => {
  const nameLower = meshName.toLowerCase();
  if (nameLower.includes('drum')) return 'Steam Drum';
  if (nameLower.includes('tube') || nameLower.includes('wall')) return 'Water Wall Tubes';
  if (nameLower.includes('superheater')) return 'Superheater';
  if (nameLower.includes('reheater')) return 'Reheater';
  if (nameLower.includes('economizer')) return 'Economizer';
  if (nameLower.includes('preheater')) return 'Air Preheater';
  if (nameLower.includes('pump')) return 'Feed Water Pump';
  if (nameLower.includes('valve') && nameLower.includes('control')) return 'Feed Water Control Valve';
  if (nameLower.includes('safety') || nameLower.includes('valve')) return 'Safety Valve';
  if (nameLower.includes('header') || nameLower.includes('outlet')) return 'Steam Outlet Header';
  if (nameLower.includes('id') && nameLower.includes('fan')) return 'ID Fan';
  if (nameLower.includes('fd') && nameLower.includes('fan')) return 'FD Fan';
  if (nameLower.includes('pa') && nameLower.includes('fan')) return 'PA Fan';
  if (nameLower.includes('burner')) return 'Burner Assembly';
  if (nameLower.includes('furnace') || nameLower.includes('boiler')) return 'Furnace';
  if (nameLower.includes('hopper') || nameLower.includes('ash')) return 'Ash Hopper';
  if (nameLower.includes('blowdown')) return 'Blowdown Line';
  if (nameLower.includes('soot') || nameLower.includes('blower')) return 'Soot Blower';
  return meshName || 'Boiler Unit';
};

function BoilerModel({ componentData, onPartHover, onPartClick, selectedPart }) {
  const { scene, error } = useGLTF('/models/3D_Boiler.glb', true, false, (loader) => {
    loader.dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
  });

  if (error) {
    console.error("GLTF loading error:", error);
    return <Html center><div className="text-red-500">Failed to load boiler model: {error.message}</div></Html>;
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
    stableScene.scale.setScalar(2.8); // standard scale factor for 3D_Boiler.glb
    stableScene.rotation.set(0, 0.8, 0);
  }, [stableScene]);

  // Calculate component statuses
  const componentStatuses = useMemo(() => {
    return getBoilerComponentStatuses(componentData, defaultBoilerLimits);
  }, [componentData]);

  // Map status to dark colors requested by user
  const getStatusColor = (status) => {
    if (status === 'critical') return new THREE.Color('#ff0000'); // Dark Red
    if (status === 'warning') return new THREE.Color('#ffaa00'); // Dark Yellow
    return new THREE.Color('#008000'); // Dark Green
  };

  const getPartStatus = (meshName) => {
    const displayName = getBoilerPartDisplayName(meshName);
    const matched = componentStatuses.find(s => s.name.toLowerCase() === displayName.toLowerCase());
    return matched ? matched.status : 'normal';
  };

  // Color traversing based on status
  useEffect(() => {
    stableScene.traverse((child) => {
      if (child.isMesh) {
        const meshName = child.name || '';
        const partStatus = getPartStatus(meshName);
        const color = getStatusColor(partStatus);

        if (child.material) {
          child.material = child.material.clone();
          child.material.color.copy(color);
          child.material.emissive.copy(color);
          child.material.emissiveIntensity = 0.45;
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
        const isSelected = selectedPart === getBoilerPartDisplayName(child.name);

        if (isHovered || isSelected) {
          child.material.emissive.set('#00c8ff');
          child.material.emissiveIntensity = isSelected ? 0.85 : 0.55;
        } else {
          const meshName = child.name || '';
          const partStatus = getPartStatus(meshName);
          const color = getStatusColor(partStatus);
          child.material.emissive.copy(color);
          child.material.emissiveIntensity = 0.45;
        }
      }
    });
  }, [stableScene, hoveredMesh, selectedPart, componentStatuses]);

  // Continuous slow auto-rotation around Y axis
  // useFrame((state, delta) => {
  //   if (modelRef.current) {
  //     modelRef.current.rotation.y += delta * 0.18; // smooth 360-degree rotation
  //   }
  // });

  const handlePointerOver = (e) => {
    e.stopPropagation();
    const mesh = e.object;
    const name = mesh.name || 'Component';
    setHoveredMesh(name);

    const worldPos = new THREE.Vector3();
    mesh.getWorldPosition(worldPos);
    worldPos.y += 0.8;

    const displayName = getBoilerPartDisplayName(name);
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
    const displayName = getBoilerPartDisplayName(name);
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

function BoilerComponentTooltip({ partName, position, componentData }) {
  const renderReadings = () => {
    switch (partName) {
      case 'Steam Drum':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Level:</span>
              <span className="font-mono text-green-400">Normal</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pressure:</span>
              <span className="font-mono text-cyan-400">{componentData.drum?.pressure} MPa</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Feed Water Temp:</span>
              <span className="font-mono text-orange-400">{componentData.drum?.feedWaterTemp}°C</span>
            </div>
          </>
        );
      case 'Superheater':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Temperature:</span>
              <span className="font-mono text-orange-400">{componentData.steamTemperature}°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pressure:</span>
              <span className="font-mono text-cyan-400">{componentData.superheatedSteamPressure} MPa</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Health:</span>
              <span className="font-mono text-yellow-400">99%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Leak Risk:</span>
              <span className="font-mono text-green-400">0.2%</span>
            </div>
          </>
        );
      case 'Furnace':
      case 'Water Wall Tubes':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Furnace Temp:</span>
              <span className="font-mono text-orange-400">{componentData.furnace?.temperature}°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tube Metal Temp:</span>
              <span className="font-mono text-orange-400">{componentData.waterTube?.metalTemp}°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Oxygen %:</span>
              <span className="font-mono text-cyan-400">{componentData.furnace?.oxygen}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Wall Thickness:</span>
              <span className="font-mono text-green-400">{componentData.waterTube?.wallThickness} mm</span>
            </div>
          </>
        );
      case 'Economizer':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Flue Gas Temp:</span>
              <span className="font-mono text-orange-400">{componentData.furnace?.flueGasTemp}°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Efficiency:</span>
              <span className="font-mono text-green-400">{componentData.energy?.boilerEfficiency}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status:</span>
              <span className="font-mono text-red-400">Temp High</span>
            </div>
          </>
        );
      case 'Feed Water Pump':
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pump Current:</span>
              <span className="font-mono text-cyan-400">{componentData.feedWaterSystem?.pumpCurrent} A</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pump Pressure:</span>
              <span className="font-mono text-cyan-400">{componentData.feedWaterSystem?.pumpPressure} MPa</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Vibration:</span>
              <span className="font-mono text-yellow-400">{componentData.feedWaterSystem?.pumpVibration} mm/s</span>
            </div>
          </>
        );
      default:
        return (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Steam Flow:</span>
              <span className="font-mono text-cyan-400">{componentData.steamGeneration} TPH</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Steam Temp:</span>
              <span className="font-mono text-orange-400">{componentData.steamTemperature}°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Health Status:</span>
              <span className="font-mono text-green-400">Operational</span>
            </div>
          </>
        );
    }
  };

  return (
    <Html position={[position.x, position.y, position.z]} center>
      <div className="min-w-[210px] bg-background/95 backdrop-blur-md border border-cyan-500/50 rounded-lg p-3 shadow-[0_0_20px_rgba(0,200,255,0.25)] pointer-events-none z-50">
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

function Scene({ componentData, hoveredPart, onPartHover, onPartClick, selectedPart }) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#06b6d4" />
      <pointLight position={[-10, -10, -10]} intensity={0.8} color="#8b5cf6" />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#f0abfc" />
      <directionalLight position={[5, 5, 5]} intensity={0.6} />

      <BoilerModel
        componentData={componentData}
        onPartHover={onPartHover}
        onPartClick={onPartClick}
        selectedPart={selectedPart}
      />

      {hoveredPart && (
        <BoilerComponentTooltip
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

useGLTF.preload('/models/3D_Boiler.glb');

export function Boiler3DViewer({ componentData, onComponentClick }) {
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
          BOILER 3D DIGITAL TWIN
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
            Loading 3D Boiler Model...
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

      {selectedPart && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md px-6 py-2.5 rounded-full border border-cyan-800/50 text-cyan-300 text-xs font-medium shadow-xl">
          Selected Component: <span className="font-bold text-white uppercase">{selectedPart}</span> — Click again to deselect
        </div>
      )}
    </div>
  );
}

export default Boiler3DViewer;
