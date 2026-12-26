import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import Testimonials from "@/components/Testimonials";
import ProcessSection from "@/components/ProcessSection";
import About from "@/components/About";
import Faq from "@/components/Faq";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-on-surface">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-surface focus:px-5 focus:py-2 focus:text-sm focus:font-semibold focus:text-text-title focus:shadow-card focus:outline focus:outline-2 focus:outline-accent-dark focus:outline-offset-2"
      >
        Aller au contenu
      </a>
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Hero />
        <Services />
        <Projects />
        <Testimonials />
        <ProcessSection />
        <About />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
