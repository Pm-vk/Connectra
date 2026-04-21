import { PricingTable } from "@clerk/nextjs";
import Image from "next/image";
import HeroSection from "@/components/landing/hero-section";
import FeaturesSection from "@/components/landing/features-sections";
import HowItWorksSection from "@/components/landing/how-it-works-section";
import CTASection from "@/components/landing/cta-section";

export default function Home() {
  return (
    <div>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CTASection />
    </div>
  );
}
