import VehicleWheel from './VehicleWheel.jsx';

export default function MotorcycleDrawing({ shape, body, finish, materials, lamps }) {
  const [rear, front] = shape.wheels;
  const y = shape.wheelY;
  const [forkX, forkY] = shape.fork;
  const [pivotX, pivotY] = shape.swing;
  const fork = `M${forkX} ${forkY}L${front} ${y}`;
  const swingarm = `M${rear} ${y}L${pivotX} ${pivotY}`;

  return (
    <>
      {shape.wheels.map(x => <VehicleWheel key={x} x={x} y={y} radius={shape.wheelRadius} motorcycle offroad={shape.offroad} materials={materials}/>)}
      <path d={swingarm} stroke="#1e2223" strokeWidth="12"/>
      <path d={swingarm} stroke={materials.metal} strokeWidth="7"/>
      <path d={fork} stroke="#212425" strokeWidth="11"/>
      <path d={fork} stroke={materials.metal} strokeWidth="7"/>
      <path d={`M${forkX} ${forkY}L${(forkX + front) / 2} ${(forkY + y) / 2}`} stroke="#656b6b" strokeWidth="4.5"/>
      <path d={shape.structure} fill="#343939" stroke="#7e8382" strokeWidth="1.5"/>
      <path d={shape.engine} fill="#494e4e" stroke="#929693" strokeWidth="1.3"/>
      <path d={shape.controls} stroke="#2c3032" strokeWidth="5"/>
      <path d={shape.controls} stroke="#9a9f9d" strokeWidth="2.15"/>
      {shape.screen && <path d={shape.screen} fill={materials.glass} stroke="#acb5b3" strokeWidth="1.3"/>}
      {body}
      <path d={shape.insets} fill="#292e2f" stroke="#898e8b" strokeWidth="1.15"/>
      <path d={shape.detail} stroke={finish.seam} strokeWidth="1.5"/>
      <path d={shape.exhaust} fill={materials.metal} stroke="#545a5a" strokeWidth="1.1"/>
      {lamps}
      {shape.wheels.map(x => <circle key={x} cx={x} cy={y} r="4" fill="#bdc1bf" stroke="#3c4243" strokeWidth="1.6"/>)}
    </>
  );
}
