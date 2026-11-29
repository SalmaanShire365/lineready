import Motion from '@/components/Motion';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Marquee from '@/components/Marquee';
import Problem from '@/components/Problem';
import How from '@/components/How';
import Proof from '@/components/Proof';
import Roles from '@/components/Roles';
import { Compare, Plants, Trust, Pilot } from '@/components/Sections';
import { Join, Footer } from '@/components/Join';

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Marquee />
        <Problem />
        <How />
        <Proof />
        <Compare />
        <Roles />
        <Plants />
        <Trust />
        <Pilot />
        <Join />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
