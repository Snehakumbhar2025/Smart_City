import React, { useEffect, useState, useRef } from 'react';
import { Viewer, Scene, CameraFlyTo, Entity, PointGraphics, PathGraphics, ScreenSpaceEventHandler, ScreenSpaceEvent } from 'resium';
import { Cartesian3, Color, createOsmBuildingsAsync, ColorMaterialProperty, JulianDate, VelocityOrientationProperty, SampledPositionProperty, ExtrapolationType, ScreenSpaceEventType } from 'cesium';
import SimulationToolbar from './SimulationToolbar';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function CesiumMapView() {
  const viewerRef = useRef(null);
  const [vehicles, setVehicles] = useState([]);
  const [buildingsLoaded, setBuildingsLoaded] = useState(false);
  
  // Simulation State
  const [isSimMode, setIsSimMode] = useState(false);
  const [simEventType, setSimEventType] = useState(null);
  const [simResult, setSimResult] = useState(null);
  const [activeEvents, setActiveEvents] = useState([]);

  useEffect(() => {
    // Generate mock traffic
    const newVehicles = [];
    const baseLon = -74.006;
    const baseLat = 40.7100;
    
    for (let i = 0; i < 30; i++) {
        const startLon = baseLon + (Math.random() - 0.5) * 0.05;
        const startLat = baseLat + (Math.random() - 0.5) * 0.05;
        const positionProperty = new SampledPositionProperty();
        positionProperty.forwardExtrapolationType = ExtrapolationType.NONE;
        const start = JulianDate.now();
        let currentLon = startLon;
        let currentLat = startLat;

        for (let w = 0; w < 50; w++) {
           const time = JulianDate.addSeconds(start, w * 10, new JulianDate());
           const position = Cartesian3.fromDegrees(currentLon, currentLat, 0);
           positionProperty.addSample(time, position);
           if (Math.random() > 0.5) currentLon += (Math.random() - 0.5) * 0.002;
           else currentLat += (Math.random() - 0.5) * 0.002;
        }

        newVehicles.push({
            id: `vehicle-${i}`,
            position: positionProperty,
            orientation: new VelocityOrientationProperty(positionProperty),
            isCongested: Math.random() < 0.2
        });
    }
    setVehicles(newVehicles);
  }, []);

  useEffect(() => {
      if (viewerRef.current && viewerRef.current.cesiumElement && !buildingsLoaded) {
        const viewer = viewerRef.current.cesiumElement;
        const loadBuildings = async () => {
            try {
                const buildingsTileset = await createOsmBuildingsAsync();
                viewer.scene.primitives.add(buildingsTileset);
                setBuildingsLoaded(true);
            } catch (error) {
                console.log("Cesium OSM Buildings load failed");
            }
        };
        loadBuildings();
      }
  }, [viewerRef.current, buildingsLoaded]);

  const handleMapClick = async (movement) => {
    if (!isSimMode || !simEventType) return;

    const viewer = viewerRef.current.cesiumElement;
    
    // 1. Clear any existing building selection to keep UI clean
    viewer.selectedEntity = undefined;

    // 2. Try to pick the exact 3D position (works on buildings/terrain)
    const cartesian = viewer.scene.pickPosition(movement.position);
    
    // Fallback if pickPosition isn't supported or fails
    const finalCartesian = cartesian || viewer.camera.pickEllipsoid(movement.position, viewer.scene.globe.ellipsoid);
    
    if (finalCartesian) {
      const cartographic = viewer.scene.globe.ellipsoid.cartesianToCartographic(finalCartesian);
      const lng = (cartographic.longitude * 180) / Math.PI;
      const lat = (cartographic.latitude * 180) / Math.PI;

      runSimulation(lat, lng, simEventType);
    }
  };

  const runSimulation = async (lat, lng, type) => {
    const loadingToast = toast.loading(`Analyzing ${type} impact...`);
    try {
      const response = await axios.post('http://localhost:8080/api/simulation/run', {
        event_type: type,
        severity: 4,
        lat: lat,
        lng: lng
      });

      setSimResult(response.data);
      setActiveEvents(prev => [...prev, {
        id: Date.now(),
        lat: lat,
        lng: lng,
        type: type,
        radius: response.data.radius
      }]);
      
      toast.success('Simulation Complete', { id: loadingToast });
    } catch (error) {
      console.error(error);
      toast.error('Simulation Failed', { id: loadingToast });
    }
  };

  return (
    <div className="w-full h-full relative overflow-hidden rounded-xl bg-slate-900 border border-slate-700">
        <Viewer 
            ref={viewerRef}
            full 
            timeline={true} 
            animation={true} 
            baseLayerPicker={false}
            homeButton={false}
            geocoder={false}
            navigationHelpButton={false}
            sceneModePicker={false}
            shouldAnimate={true}
            infoBox={!isSimMode}
            selectionIndicator={!isSimMode}
        >   
            <Scene requestRenderMode={false} highDynamicRange={true} />
            
            <CameraFlyTo 
                destination={Cartesian3.fromDegrees(-74.0060, 40.7050, 1000)}
                orientation={{ heading: 0.0, pitch: -0.8, roll: 0.0 }}
                duration={3} 
                once={true}
            />

            {/* Click Handler for Simulation */}
            <ScreenSpaceEventHandler>
                <ScreenSpaceEvent action={handleMapClick} type={ScreenSpaceEventType.LEFT_CLICK} />
            </ScreenSpaceEventHandler>

            {/* Render moving vehicles */}
            {vehicles.map(v => (
                <Entity 
                    key={v.id}
                    position={v.position}
                    orientation={v.orientation}
                    name="Live Vehicle"
                >
                    <PointGraphics 
                        pixelSize={12} 
                        color={v.isCongested ? Color.RED : Color.CYAN} 
                        outlineColor={Color.WHITE} 
                        outlineWidth={2} 
                    />
                    <PathGraphics 
                        material={new ColorMaterialProperty(v.isCongested ? Color.RED.withAlpha(0.6) : Color.CYAN.withAlpha(0.6))}
                        width={4}
                        leadTime={0}
                        trailTime={15}
                    />
                </Entity>
            ))}

            {/* Render Active Events */}
            {activeEvents.map(event => (
                <Entity 
                    key={event.id}
                    position={Cartesian3.fromDegrees(event.lng, event.lat, 0)}
                    name={`${event.type.toUpperCase()} EVENT`}
                >
                    <PointGraphics 
                        pixelSize={30} 
                        color={Color.YELLOW.withAlpha(0.4)} 
                        outlineColor={Color.ORANGE} 
                        outlineWidth={3} 
                    />
                    {/* Visualizing the impact radius */}
                    <Entity
                        position={Cartesian3.fromDegrees(event.lng, event.lat, 0)}
                        ellipse={{
                            semiMinorAxis: event.radius,
                            semiMajorAxis: event.radius,
                            material: Color.RED.withAlpha(0.2),
                            outline: true,
                            outlineColor: Color.RED
                        }}
                    />
                </Entity>
            ))}
        </Viewer>

        {/* HUD Controls */}
        <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md px-4 py-3 rounded-lg border border-slate-600 shadow-xl z-10">
            <h3 className="font-bold text-teal-400">Digital Twin Control</h3>
            <button 
                onClick={() => setIsSimMode(!isSimMode)}
                className={`mt-2 px-4 py-2 rounded-md text-xs font-bold transition-all w-full ${
                    isSimMode ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'bg-slate-700 text-slate-300'
                }`}
            >
                {isSimMode ? 'EXIT SIMULATION' : 'ENTER WHAT-IF MODE'}
            </button>
        </div>

        {/* Simulation Toolbar */}
        {isSimMode && (
            <SimulationToolbar 
                selectedType={simEventType}
                onSelect={setSimEventType}
                onCancel={() => { setIsSimMode(false); setSimEventType(null); }}
            />
        )}

        {/* Simulation Results Side Panel */}
        {simResult && (
            <div className="absolute top-4 right-4 w-72 bg-slate-900/90 backdrop-blur-xl border border-slate-700 rounded-xl p-4 shadow-2xl z-20 max-h-[80vh] overflow-y-auto animate-in slide-in-from-right">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-white uppercase">{simResult.event_type} IMPACT</h2>
                    <button onClick={() => setSimResult(null)} className="text-slate-500 hover:text-white">×</button>
                </div>
                
                <div className="space-y-4 text-sm">
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <p className="text-xs text-red-400 uppercase font-bold mb-1">Traffic Impact</p>
                        <p className="text-xl font-bold text-white">+{simResult.predicted_congestion_increase} Congestion</p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-500 uppercase font-bold mb-2">Affected Utilities</p>
                        <div className="grid grid-cols-3 gap-2">
                            {Object.entries(simResult.utility_status).map(([key, val]) => (
                                <div key={key} className={`p-2 rounded border text-center ${val === 'OFF' ? 'bg-orange-500/20 border-orange-500/30 text-orange-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                                    <p className="text-[10px] uppercase">{key}</p>
                                    <p className="text-xs font-bold">{val}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <p className="text-xs text-slate-500 uppercase font-bold mb-2">Recommendations</p>
                        <ul className="space-y-1">
                            {simResult.recommendations.map((rec, i) => (
                                <li key={i} className="flex gap-2 items-start text-slate-300">
                                    <span className="text-teal-500">•</span> {rec}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
}
