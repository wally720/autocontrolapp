import VehicleWheel from './VehicleWheel.jsx';

export default function CarDrawing({ shape, paint, body, clip, finish, materials, lamps }) {
  return (
    <>
      {shape.structure && <path d={shape.structure} fill="#393e3e" stroke="#909593" strokeWidth="1.2"/>}
      {body}
      <g clipPath={clip}>
        <path d={shape.trim} fill="#242829" stroke="#666b6b" strokeWidth="1"/>
        <path d={shape.arches} stroke={shape.archWidth ? '#292d2e' : finish.seam} strokeWidth={shape.archWidth ?? 3} opacity={shape.archWidth ? 1 : .75}/>
        {shape.archWidth && <path d={shape.arches} transform="translate(0 -2.5)" stroke="#828786" strokeWidth="1.1" opacity=".75"/>}
      </g>
      <path d={shape.insets} fill={materials.glass} stroke="#232829" strokeWidth="3.5"/>
      <path d={shape.insets} stroke="#c2c7c3" strokeWidth="1.1" opacity=".72"/>
      <path d={shape.pillars} fill="#252929"/>
      <path d={shape.detail} stroke={finish.seam} strokeWidth="1.35"/>
      <path d={shape.handles} stroke={finish.edge} strokeWidth="2.3"/>
      <path d={shape.mirror} fill={paint} stroke={finish.edge} strokeWidth="1.25"/>
      {lamps}
      {shape.wheels.map(x => <VehicleWheel key={x} x={x} y={shape.wheelY} radius={shape.wheelRadius} materials={materials}/>)}
    </>
  );
}
