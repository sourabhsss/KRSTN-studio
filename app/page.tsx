import Navigation from './components/Navigation/Navigation';
import Hero from './components/Hero/Hero';
import Projects from './components/Projects/Projects';
import About from './components/About/About';
import Process from './components/Process/Process';
import Capabilities from './components/Capabilities/Capabilities';
import Testimonials from './components/Testimonials/Testimonials';
import Contact from './components/Contact/Contact';

export default function Home() {
  return (
    <main>
      <Navigation />
      <Hero />
      <Projects />
      <About />
      <Process />
      <Capabilities />
      <Testimonials />
      <Contact />
    </main>
  );
}
