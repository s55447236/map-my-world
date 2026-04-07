
import React, { useEffect, useRef, useState, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, PerspectiveCamera, Stars } from '@react-three/drei';
import * as THREE from 'three';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import { COUNTRY_META } from '../constants';
import gsap from 'gsap';

interface WorldMapProps {
  conqueredIds: Set<string>;
  onCountryClick: (id: string, name: string) => void;
}

interface CountryMeshProps {
  feature: any;
  isConquered: boolean;
  onClick: (id: string, name: string) => void;
  onHover: (name: string | null, x: number, y: number, isConquered: boolean) => void;
}

const CountryMesh: React.FC<CountryMeshProps> = ({ feature: countryFeature, isConquered, onClick, onHover }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  const id = useMemo(() => String(countryFeature.id).padStart(3, '0'), [countryFeature.id]);
  const meta = useMemo(() => COUNTRY_META[id], [id]);
  const chineseName = useMemo(() => meta?.chineseName || countryFeature.properties.name || `未知领土 (${id})`, [meta, countryFeature, id]);

  // Create geometry from GeoJSON feature
  const geometry = useMemo(() => {
    const projection = d3.geoOrthographic().translate([0, 0]).scale(100);
    const path = d3.geoPath().projection(projection);
    
    // This is a simplified way to create 3D paths on a sphere
    // For a real 3D mesh, we'd need to triangulate the polygon
    // But for a "holographic" look, we can use lines or a simple sphere with highlights
    // However, to keep it interactive per country, we'll use a custom shape approach
    return null; 
  }, [countryFeature]);

  // Since triangulating GeoJSON in real-time is complex, we'll use a more performant approach:
  // A single sphere with a dynamic texture or a collection of points/lines.
  // But for the "3D" request, let's use a high-quality textured sphere with interactive highlights.
  return null;
};

// Helper to convert lat/lng to 3D coords
const latLngToVector3 = (lat: number, lng: number, radius: number) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
};

const cartesianToLatLng = (vec: THREE.Vector3, radius: number) => {
  const lat = 90 - (Math.acos(vec.y / radius) * 180) / Math.PI;
  const lng = ((Math.atan2(vec.z, -vec.x) * 180) / Math.PI) % 360 - 180;
  return { lat, lng };
};

// --- Optimized 3D Globe Implementation ---

const GlobeScene: React.FC<WorldMapProps & { setHovered: any }> = ({ conqueredIds, onCountryClick, setHovered }) => {
  const globeRef = useRef<THREE.Group>(null);
  const { raycaster, mouse, camera, size } = useThree();
  const [topoData, setTopoData] = useState<any>(null);
  const [countries, setCountries] = useState<any[]>([]);
  const [hoveredCountry, setHoveredCountry] = useState<any>(null);

  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(res => res.json())
      .then(data => {
        setTopoData(data);
        const geojson = feature(data, data.objects.countries) as any;
        setCountries(geojson.features);
      });
  }, []);

  // Create a high-res texture for the land masses
  const worldTexture = useMemo(() => {
    if (!topoData) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 4096;
    canvas.height = 2048;
    const context = canvas.getContext('2d');
    if (!context) return null;

    const projection = d3.geoEquirectangular()
      .translate([canvas.width / 2, canvas.height / 2])
      .scale(canvas.width / (2 * Math.PI));

    const path = d3.geoPath(projection, context);

    // Water (Background)
    context.fillStyle = '#050505';
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Land
    context.beginPath();
    path(feature(topoData, topoData.objects.countries));
    context.fillStyle = '#1a1d23'; // Tech-blue-gray land color
    context.fill();
    
    // Subtle country borders on texture
    context.strokeStyle = '#2a2d35';
    context.lineWidth = 0.5;
    context.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [topoData]);

  // Rotation logic
  useFrame((state, delta) => {
    if (globeRef.current && !state.controls) {
      globeRef.current.rotation.y += delta * 0.08;
    }
  });

  const handlePointerMove = (event: any) => {
    if (!globeRef.current || countries.length === 0) return;
    
    const intersects = event.intersections;
    if (intersects.length > 0) {
      const point = intersects[0].point;
      const localPoint = globeRef.current.worldToLocal(point.clone());
      const { lat, lng } = cartesianToLatLng(localPoint, 2);
      
      const country = countries.find(f => d3.geoContains(f, [lng, lat]));
      
      if (country) {
        const id = String(country.id).padStart(3, '0');
        const meta = COUNTRY_META[id];
        const chineseName = meta?.chineseName || country.properties.name || `领地 ${id}`;
        
        setHoveredCountry(id);
        setHovered({
          name: chineseName,
          x: event.clientX,
          y: event.clientY,
          isConquered: conqueredIds.has(id)
        });
      } else {
        setHoveredCountry(null);
        setHovered(null);
      }
    } else {
      setHoveredCountry(null);
      setHovered(null);
    }
  };

  const handleClick = (event: any) => {
    if (!globeRef.current || countries.length === 0) return;
    
    const intersects = event.intersections;
    if (intersects.length > 0) {
      const point = intersects[0].point;
      const localPoint = globeRef.current.worldToLocal(point.clone());
      const { lat, lng } = cartesianToLatLng(localPoint, 2);
      
      const country = countries.find(f => d3.geoContains(f, [lng, lat]));
      if (country) {
        const id = String(country.id).padStart(3, '0');
        const meta = COUNTRY_META[id];
        const chineseName = meta?.chineseName || country.properties.name || `领地 ${id}`;
        onCountryClick(id, chineseName);
      }
    }
  };

  return (
    <group ref={globeRef}>
      {/* Base Globe with Land Texture */}
      <mesh onPointerMove={handlePointerMove} onClick={handleClick} onPointerOut={() => { setHovered(null); setHoveredCountry(null); }}>
        <sphereGeometry args={[2, 128, 128]} />
        <meshPhongMaterial 
          map={worldTexture}
          emissive="#050505" 
          specular="#333" 
          shininess={20}
        />
      </mesh>

      {/* Atmospheric Glow */}
      <mesh scale={[1.05, 1.05, 1.05]}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshPhongMaterial 
          color="#ef4444" 
          opacity={0.08} 
          transparent 
          side={THREE.BackSide}
        />
      </mesh>

      {/* Grid Lines */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[2.01, 40, 40]} />
        <meshPhongMaterial 
          color="#ffffff" 
          opacity={0.04} 
          transparent 
          wireframe 
        />
      </mesh>

      {/* Country Outlines (for conquered and hovered states) */}
      {countries.map((feature: any, idx: number) => {
        const id = String(feature.id).padStart(3, '0');
        const isConquered = conqueredIds.has(id);
        const isHovered = hoveredCountry === id;
        
        // Only render outlines for active countries to save performance
        if (!isConquered && !isHovered) return null;

        return (
          <CountryOutline 
            key={id || `country-${idx}`} 
            feature={feature} 
            isConquered={isConquered}
            isHovered={isHovered}
          />
        );
      })}
    </group>
  );
};

const CountryOutline: React.FC<{ feature: any, isConquered: boolean, isHovered: boolean }> = ({ feature, isConquered, isHovered }) => {
  const points = useMemo(() => {
    const radius = 2.02;
    if (feature.geometry.type === 'Polygon') {
      return feature.geometry.coordinates[0].map((coord: any) => latLngToVector3(coord[1], coord[0], radius));
    } else if (feature.geometry.type === 'MultiPolygon') {
      // For MultiPolygon, we need to handle multiple rings
      return feature.geometry.coordinates.map((poly: any) => 
        poly[0].map((coord: any) => latLngToVector3(coord[1], coord[0], radius))
      );
    }
    return [];
  }, [feature]);

  if (points.length === 0) return null;

  const color = isConquered ? "#ef4444" : (isHovered ? "#ffffff" : "#333");
  const opacity = isConquered ? 0.8 : (isHovered ? 0.6 : 0.2);

  return (
    <group>
      {feature.geometry.type === 'Polygon' ? (
        <lineLoop>
          <bufferGeometry attach="geometry" onUpdate={self => self.setFromPoints(points as THREE.Vector3[])} />
          <lineBasicMaterial attach="material" color={color} transparent opacity={opacity} />
        </lineLoop>
      ) : (
        (points as THREE.Vector3[][]).map((p, i) => (
          <lineLoop key={i}>
            <bufferGeometry attach="geometry" onUpdate={self => self.setFromPoints(p)} />
            <lineBasicMaterial attach="material" color={color} transparent opacity={opacity} />
          </lineLoop>
        ))
      )}
    </group>
  );
};

const FlatMap: React.FC<WorldMapProps & { setHovered: any }> = ({ conqueredIds, onCountryClick, setHovered }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [topoData, setTopoData] = useState<any>(null);

  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(res => res.json())
      .then(data => setTopoData(data));
  }, []);

  useEffect(() => {
    if (!topoData || !svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const gWrapper = svg.append('g');
    const projection = d3.geoMercator().scale(width / 6.5).translate([width / 2, height / 1.6]);
    const path = d3.geoPath().projection(projection);
    const countriesData = feature(topoData, topoData.objects.countries) as any;

    gWrapper.selectAll('path')
      .data(countriesData.features)
      .enter()
      .append('path')
      .attr('d', path as any)
      .attr('class', (d: any) => {
        const id = String(d.id).padStart(3, '0');
        return conqueredIds.has(id) 
          ? 'fill-red-600 stroke-red-400 transition-colors duration-500' 
          : 'fill-gray-900 stroke-gray-800 hover:fill-gray-700 transition-colors cursor-pointer';
      })
      .on('mouseenter', (event, d: any) => {
        const id = String(d.id).padStart(3, '0');
        const meta = COUNTRY_META[id];
        setHovered({
          name: meta?.chineseName || d.properties.name || `领地 ${id}`,
          x: event.clientX,
          y: event.clientY,
          isConquered: conqueredIds.has(id)
        });
      })
      .on('mousemove', (event) => {
        setHovered((prev: any) => prev ? { ...prev, x: event.clientX, y: event.clientY } : null);
      })
      .on('mouseleave', () => setHovered(null))
      .on('click', (event, d: any) => {
        const id = String(d.id).padStart(3, '0');
        const meta = COUNTRY_META[id];
        onCountryClick(id, meta?.chineseName || d.properties.name || `领地 ${id}`);
      });

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 8])
      .on('zoom', (event) => gWrapper.attr('transform', event.transform));
    svg.call(zoom);
  }, [topoData, conqueredIds]);

  return (
    <div ref={containerRef} className="w-full h-full relative">
      <svg ref={svgRef} className="w-full h-full" />
    </div>
  );
};


const WorldMap: React.FC<WorldMapProps> = React.memo(({ conqueredIds, onCountryClick }) => {
  const [hovered, setHovered] = useState<any>(null);
  const [isFlat, setIsFlat] = useState(false);

  return (
    <div className="w-full h-full relative bg-[#050505] overflow-hidden">
      {isFlat ? (
        <FlatMap conqueredIds={conqueredIds} onCountryClick={onCountryClick} setHovered={setHovered} />
      ) : (
        <Canvas dpr={[1, 2]}>
          <PerspectiveCamera makeDefault position={[0, 0, 5]} />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <ambientLight intensity={0.8} />
          <pointLight position={[10, 10, 10]} intensity={1.5} />
          <pointLight position={[-10, -10, -10]} color="#ef4444" intensity={0.8} />
          <spotLight position={[0, 5, 10]} angle={0.15} penumbra={1} intensity={2} />
          
          <Suspense fallback={null}>
            <GlobeScene conqueredIds={conqueredIds} onCountryClick={onCountryClick} setHovered={setHovered} />
          </Suspense>

          <OrbitControls 
            enablePan={false} 
            minDistance={3} 
            maxDistance={8} 
            rotateSpeed={0.5}
            autoRotate={!hovered}
            autoRotateSpeed={0.5}
          />
        </Canvas>
      )}
      
      {/* Mode Toggle */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-30 flex bg-black/40 backdrop-blur-md border border-white/10 p-1 rounded-full shadow-2xl">
        <button 
          onClick={() => setIsFlat(false)}
          className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${!isFlat ? 'bg-red-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
        >
          3D 地球
        </button>
        <button 
          onClick={() => setIsFlat(true)}
          className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${isFlat ? 'bg-red-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
        >
          2D 平面
        </button>
      </div>
      
      {hovered && (
        <div 
          className="fixed pointer-events-none z-[60] px-3 py-1.5 glass rounded-lg border border-white/20 shadow-xl flex items-center gap-2 transform -translate-x-1/2 -translate-y-[calc(100%+12px)] transition-transform duration-75"
          style={{ left: hovered.x, top: hovered.y }}
        >
          <div className={`w-2 h-2 rounded-full ${hovered.isConquered ? 'bg-red-500 shadow-[0_0_5px_#ef4444]' : 'bg-gray-500'}`} />
          <span className="text-white text-sm font-bold whitespace-nowrap">
            {hovered.name}
          </span>
          {hovered.isConquered && (
            <span className="text-[10px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-bold">
              已占领
            </span>
          )}
        </div>
      )}

      <div className="absolute bottom-4 left-4 flex flex-col gap-2 z-20">
        <div className="flex gap-4 text-[10px] text-gray-500 uppercase tracking-widest font-bold pointer-events-none">
          <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-600"></div> 已占领</span>
          <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-gray-700"></div> 未开辟</span>
        </div>
        <div className="text-[10px] text-gray-600 uppercase tracking-widest font-bold">
          鼠标滚轮缩放 • 拖拽旋转地球 • 点击国家占领
        </div>
      </div>

      {/* Holographic Overlay Effects */}
      <div className="absolute inset-0 pointer-events-none border-[40px] border-black/20 rounded-full shadow-[inset_0_0_100px_rgba(0,0,0,0.8)]" />
    </div>
  );
});

export default WorldMap;

