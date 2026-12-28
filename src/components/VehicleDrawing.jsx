import { useId } from 'react';
import CarDrawing from './CarDrawing.jsx';
import MotorcycleDrawing from './MotorcycleDrawing.jsx';
import { selectVehicleDrawing } from './vehicleShapes.js';

const surface = 'var(--color-surface-strong)';

function LegacySilhouette({ paint, wheelHref }) {
  return (
    <>
      <path d="M16 149H429M26 154H418M41 157h88m17 0h202m15 0h37" opacity=".22"/>
      <path d="M22 88V33h42m331-1h24v54M18 134v13h22m381-20v20h-22M100 153v12m242-12v12m-242-4h242" opacity=".32" strokeWidth=".8"/>
      <path d="M104 158l-4 3 4 3m234-6 4 3-4 3m54-126h27m-15 4h15m-7 4h7" opacity=".44" strokeWidth=".8"/>
      <path d="M30 107l4-16 7-11 35-7 24-8 30-20q29-20 59-23 47-5 84 14l39 22 53 7 37 11 18 10 4 10-1 19-7 10-43 6H59l-20-5-12-9z" fill={paint} strokeWidth="1.45"/>
      <path d="M108 65l32-21q24-15 54-17 38-3 71 11l39 22-37 3-128 4z" fill="var(--color-bg)" strokeWidth="1.05"/>
      <path d="M121 63l25-16q20-13 44-15l-5 31zm72-1 5-31q30-2 55 8l31 17-22 4zm67-21 32 17 6-1-33-16" opacity=".72"/>
      <path d="M133 58l18-10m-5 12 16-10m47-14-11 16m31-14-12 16" opacity=".27" strokeWidth=".75"/>
      <path d="M41 80l3-7 34-6 17 1m-55 12 31-4 11 3-16 5-28 2m329-16 32 10 15 9-22-2-26-8-9-7z" fill="var(--color-bg-elevated)"/>
      <path d="M41 84l22-2m308-6 27 6 10 5m-16 4 15 2m-369 8 16-5 14 1m-36 9 19-3m360-3 10 2m-27 9 25-7-3 10-20 4m-358-4 22 4m329 3 27-3" opacity=".68"/>
      <path d="M34 94q41-13 62-13l66-6 116-3 37-7 49 5m-218 19q69-10 149-10m-155 17q76-12 157-9m-145 28 121-1 27-9m-153 18 143-2 22-7" opacity=".73"/>
      <path d="M144 125l10-20 6-29 16-8m80-5 7 13-7 22-14 26m-84-21q47-5 99-4m-94 18 39-3m66 3 25-3" opacity=".52"/>
      <path d="M270 72l5-7 17 1 6 4-4 4-25 1z" fill="var(--color-bg)" strokeWidth=".9"/>
      <path d="M217 78h16l2 2h-18zm-151 35h-7m327-19 17 4m-8 0 9 2" opacity=".85"/>
      <path d="M65 129v-8a35 35 0 0 1 70 0v9m172 1v-10a35 35 0 0 1 70 0v9" fill="var(--color-bg)" strokeWidth="1.2"/>
      <path d="M62 114a39 39 0 0 1 76-2m165 3a39 39 0 0 1 77-1" opacity=".48" strokeWidth=".9"/>
      <use href={wheelHref} x="100" y="120"/><use href={wheelHref} x="342" y="120"/>
      <path d="M148 128h149m-142 5h137m-260-16 18 6m352 2 14-3" opacity=".6"/>
    </>
  );
}

function LegacyDrawing({ id, paint }) {
  const spokeId = `${id}-spoke`;
  const treadId = `${id}-tread`;
  const rimId = `${id}-rim`;
  const wheelHref = `#${rimId}`;

  return (
    <g stroke="#8a9192">
      <defs>
        <path id={spokeId} d="M-1.7-5-4.4-19-1-21.2 1.8-6.1M2.7-5.8 5.5-19.9 8.6-18.4 4.5-4.8"/>
        <path id={treadId} d="m-3-27 2 2.4 2 .1 2-2.5"/>
        <g id={rimId}>
          <circle r="29" fill="var(--color-bg)" strokeWidth="1.25"/><circle r="26.8" opacity=".55"/><circle r="23" opacity=".9"/>
          <circle r="21.4" opacity=".65"/><circle r="17.5" opacity=".38"/><circle r="13.4" strokeDasharray="1 2.8" opacity=".44"/>
          <g opacity=".46" strokeWidth=".8"><use href={`#${treadId}`}/><use href={`#${treadId}`} transform="rotate(30)"/><use href={`#${treadId}`} transform="rotate(60)"/><use href={`#${treadId}`} transform="rotate(90)"/><use href={`#${treadId}`} transform="rotate(120)"/><use href={`#${treadId}`} transform="rotate(150)"/><use href={`#${treadId}`} transform="rotate(180)"/><use href={`#${treadId}`} transform="rotate(210)"/><use href={`#${treadId}`} transform="rotate(240)"/><use href={`#${treadId}`} transform="rotate(270)"/><use href={`#${treadId}`} transform="rotate(300)"/><use href={`#${treadId}`} transform="rotate(330)"/></g>
          <g opacity=".85" strokeWidth=".85"><use href={`#${spokeId}`}/><use href={`#${spokeId}`} transform="rotate(72)"/><use href={`#${spokeId}`} transform="rotate(144)"/><use href={`#${spokeId}`} transform="rotate(216)"/><use href={`#${spokeId}`} transform="rotate(288)"/></g>
          <circle r="5.2" fill="var(--color-bg-elevated)"/><circle r="2.2"/>
          <path d="M17-8q5 6 1 13l-3-1q2-5-1-10z" fill="var(--color-surface-strong)" strokeWidth=".8"/>
        </g>
      </defs>
      <LegacySilhouette paint={paint} wheelHref={wheelHref}/>
    </g>
  );
}

function getPaintFinish(paint) {
  const red = parseInt(paint.slice(1, 3), 16);
  const green = parseInt(paint.slice(3, 5), 16);
  const blue = parseInt(paint.slice(5, 7), 16);
  const lightness = .2126 * red + .7152 * green + .0722 * blue;
  if (lightness < 60) return { edge: '#a0a5a2', seam: '#929995', reflection: .37, edgeOpacity: .85 };
  if (lightness > 173) return { edge: '#626866', seam: '#6e7471', reflection: .44, edgeOpacity: .92 };
  return { edge: '#343838', seam: '#363a39', reflection: .25, edgeOpacity: .76 };
}

function ProfileDrawing({ id, shape, paint }) {
  const finish = getPaintFinish(paint);
  const ref = part => `url(#${id}-${part})`;
  const clip = ref('shell');
  const materials = { glass: ref('glass'), metal: ref('metal'), rubber: ref('rubber') };
  const [rear, front] = shape.wheels;
  const Drawing = shape.kind === 'car' ? CarDrawing : MotorcycleDrawing;
  const body = (
    <>
      <path d={shape.outline} fill={paint}/>
      <path d={shape.outline} fill={ref('coat')}/>
      <path d={shape.reflection} fill="#fff" opacity={finish.reflection} clipPath={clip}/>
      <path d={shape.outline} stroke={finish.edge} strokeWidth="1.65" opacity={finish.edgeOpacity}/>
    </>
  );
  const lamps = (
    <>
      <path d={shape.lamps.rear} fill={ref('tail')} stroke="#613331" strokeWidth="1.05"/>
      <path d={shape.lamps.front} fill={ref('lens')} stroke="#6a716f" strokeWidth="1.05"/>
    </>
  );

  return (
    <>
      <defs>
        <clipPath id={`${id}-shell`}><path d={shape.outline}/></clipPath>
        <linearGradient id={`${id}-coat`} x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".14"/>
          <stop offset=".56" stopColor="#fff" stopOpacity="0"/>
          <stop offset=".71" stopColor="#161719" stopOpacity="0"/>
          <stop offset="1" stopColor="#161719" stopOpacity=".25"/>
        </linearGradient>
        <linearGradient id={`${id}-glass`} x2=".2" y2="1">
          <stop stopColor="#a9b2ae"/>
          <stop offset=".28" stopColor="#616c6c"/>
          <stop offset=".64" stopColor="#4a5456"/>
          <stop offset=".68" stopColor="#424b4d"/>
          <stop offset="1" stopColor="#292e32"/>
        </linearGradient>
        <linearGradient id={`${id}-metal`} x2=".35" y2="1">
          <stop stopColor="#eeefeb"/>
          <stop offset=".48" stopColor="#a5aaa9"/>
          <stop offset="1" stopColor="#767d7e"/>
        </linearGradient>
        <linearGradient id={`${id}-rubber`} x2=".3" y2="1">
          <stop stopColor="#3b3f40"/>
          <stop offset=".52" stopColor="#232527"/>
          <stop offset="1" stopColor="#17191a"/>
        </linearGradient>
        <linearGradient id={`${id}-lens`} x2="0" y2="1">
          <stop stopColor="#fffef1"/>
          <stop offset=".55" stopColor="#f0f1e7"/>
          <stop offset=".61" stopColor="#959f9d"/>
          <stop offset="1" stopColor="#c2cbc6"/>
        </linearGradient>
        <linearGradient id={`${id}-tail`} x2="0" y2="1">
          <stop stopColor="#ffb4a4"/>
          <stop offset=".23" stopColor="#f87b6d"/>
          <stop offset=".32" stopColor="#b84542"/>
          <stop offset="1" stopColor="#902d32"/>
        </linearGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor="#000" stopOpacity=".48"/>
          <stop offset="1" stopColor="#000" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx={(rear + front) / 2} cy="152" rx={(front - rear) / 2 + shape.wheelRadius + 24} ry="9" fill={ref('shadow')}/>
      {shape.wheels.map(x => <ellipse key={x} cx={x} cy="152" rx={shape.wheelRadius * .85} ry="3.8" fill={ref('shadow')}/>)}
      <Drawing shape={shape} paint={paint} body={body} clip={clip} finish={finish} materials={materials} lamps={lamps}/>
    </>
  );
}

export default function VehicleDrawing({ profile } = {}) {
  const id = useId();
  const { shape, paint } = selectVehicleDrawing(profile);

  return (
    <svg className="car" viewBox="0 0 440 172" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {shape
        ? <ProfileDrawing id={id} shape={shape} paint={paint ?? '#4b5359'}/>
        : <LegacyDrawing id={id} paint={paint ?? surface}/>}
    </svg>
  );
}
