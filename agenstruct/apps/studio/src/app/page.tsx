import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Pillars } from "@/components/landing/Pillars";
import { Components } from "@/components/landing/Components";
import { Integrations } from "@/components/landing/Integrations";
import { HowItWorks } from "@/components/landing/HowItWorksDiagram";
import { ProductDemo } from "@/components/landing/ProductDemo";
import { EvaluationProof } from "@/components/landing/EvaluationProof";
import { Documentation } from "@/components/landing/Documentation";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";

/**
 * Agenstruct landing page — Milestone 1.
 * Composition only; every section is a reusable component.
 * No backend, no runtime, no mock functionality.
 */
export default function Home() {
  return (
    <div className="page-backdrop min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <div className="rule-aqua mx-auto max-w-5xl" aria-hidden="true" />
        <Pillars />
        <Components />
        <Integrations />
        <HowItWorks />
        <ProductDemo />
        <EvaluationProof />
        <Documentation />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
