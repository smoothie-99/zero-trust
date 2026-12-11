import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

export default function App() {
  const [selected, setSelected] = useState<string | null>(null);
  return <main>
    <header><div><small>CYBERSECURITY SIMULATION / V0.1</small><h1>ZERO TRUST</h1></div><span>BLUE TEAM · TRAINING</span></header>
    <section className="layout">
      <div className="scene"><Canvas camera={{ position: [6, 4, 7], fov: 45 }}>
        <color attach="background" args={['#172333']} />
        <ambientLight intensity={1.4} /><directionalLight position={[4, 7, 4]} intensity={2} />
        <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#34465a" /></mesh>
        <gridHelper args={[12, 12, '#637991', '#405369']} position={[0, .01, 0]} />
        {['WEB','DB','DNS'].map((name,i)=><group key={name} position={[(i-1)*2,0,0]} onClick={e=>{e.stopPropagation();setSelected(name);}}>
          <mesh position={[0,1.5,0]}><boxGeometry args={[1.25,3,1]} /><meshStandardMaterial color={selected===name?'#517ba8':'#263648'} /></mesh>
          {Array.from({length:8},(_,j)=><group key={j} position={[0,.3+j*.34,.52]}><mesh><boxGeometry args={[1.05,.24,.06]} /><meshStandardMaterial color="#0e1722" /></mesh><mesh position={[.4,0,.05]}><sphereGeometry args={[.035,12,12]} /><meshStandardMaterial color="#5ee0ae" emissive="#268764" /></mesh></group>)}
        </group>)}
        <OrbitControls target={[0,1,0]} minDistance={4} maxDistance={14} maxPolarAngle={Math.PI/2-.05} />
      </Canvas></div>
      <aside><small>ASSET INSPECTION</small><h2>{selected?selected+' SERVER':'서버실 조사'}</h2><p>{selected?'장비 선택 완료. 상태 분석 기능은 다음 단계에서 구현합니다.':'서버 랙을 클릭하여 조사할 장비를 선택하세요.'}</p><div className="buttons">{['WEB','DB','DNS'].map(n=><button key={n} aria-pressed={selected===n} onClick={()=>setSelected(n)}>{n}</button>)}</div><p className="muted">마우스 드래그: 시점 회전 · 휠: 확대/축소</p><p className="muted">초기 3D 렌더링 검증용 화면이며 게임 플레이는 아직 구현되지 않았습니다.</p></aside>
    </section>
  </main>;
}
