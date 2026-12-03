import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import RestaurantScene from "./scenes/RestaurantScene";

export default function FoodHero() {
  return (
    <div className="absolute inset-0 bg-[#1a1412]">
      <Canvas camera={{ position: [0, 0.5, 5], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <Suspense fallback={null}>
          <RestaurantScene scrollProgress={0} />
        </Suspense>
      </Canvas>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-black/40 to-black/80 pointer-events-none" />
    </div>
  );
}