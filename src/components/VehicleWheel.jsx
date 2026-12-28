const spokes = [0, 72, 144, 216, 288];
const bolts = [0, 72, 144, 216, 288];
const tread = Array.from({ length: 18 }, (_, index) => index * 20);

export default function VehicleWheel({ x, y, radius, motorcycle, offroad, materials }) {
  const rimScale = motorcycle ? .79 : .89;
  return (
    <g transform={`translate(${x} ${y}) scale(${radius / 30})`}>
      <circle r="29.4" fill={materials.rubber} stroke="#777b7b" strokeWidth="1.2"/>
      <circle r="26.4" stroke="#686c6d" strokeWidth="1.1" opacity=".7"/>
      {offroad && tread.map(angle => (
        <path key={angle} transform={`rotate(${angle})`} d="M-2.7-28.8h5.4l-1 3.2h-3.4z" fill="#6b6f6e"/>
      ))}
      <g transform={`scale(${rimScale})`}>
        <circle r="24.8" fill="#222628" stroke={materials.metal} strokeWidth="1.65"/>
        <circle r="18.5" fill="#444949" stroke="#767b7b" strokeWidth=".9"/>
        <circle r="15.9" stroke="#b3b7b5" strokeWidth=".9" strokeDasharray="1.4 2.8" opacity=".7"/>
        {!motorcycle && <path d="M16-9l4 .5q4 6 .5 12L16 2q2-5 0-11z" fill="#ae6254"/>}
        {spokes.map(angle => (
          <path key={angle} transform={`rotate(${angle})`} d="M-3.5-4-6-21l3-2 3.5 17 4.3-16 3 2L3.6-4z" fill={materials.metal} stroke="#555a5b" strokeWidth=".65"/>
        ))}
        <circle r="6.7" fill="#585e5e" stroke="#c7cac7" strokeWidth="1.05"/>
        {!motorcycle && bolts.map(angle => (
          <circle key={angle} transform={`rotate(${angle})`} cy="-4.4" r=".94" fill="#e2e4e0"/>
        ))}
        <circle r="2.35" fill="#262a2c"/>
      </g>
      <path d="M-24-9a26 26 0 0 1 27-17" stroke="#9ba09d" strokeWidth="1" opacity=".36"/>
    </g>
  );
}
