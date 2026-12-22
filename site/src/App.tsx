import {useEffect} from 'react';
import {Career} from './components/Career';
import {Contact} from './components/Contact';
import {Header} from './components/Header';
import {Index} from './components/Index';
import {Reel} from './components/Reel';
import {Repair} from './components/Repair';
import {Services} from './components/Services';
import {useReducedMotion} from './hooks/useReducedMotion';
import {startScroll} from './lib/scroll';

export default function App() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <>
      <Header />
      <main>
        <Repair />
        <Services />
        <Reel />
        <Index />
        <Career />
        <Contact />
      </main>
    </>
  );
}
