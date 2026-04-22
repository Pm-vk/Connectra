import { PricingTable } from "@clerk/nextjs";
import Image from "next/image";
import HeroSection from "@/components/landing/hero-section";
import FeaturesSection from "@/components/landing/features-sections";
import HowItWorksSection from "@/components/landing/how-it-works-section";
import CTASection from "@/components/landing/cta-section";
import { BackgroundGradient } from "@/components/landing/background-gradient";
import PricingSection from "@/components/landing/pricing-section";
import { MotionDiv } from "@/components/ui/motion-div";

export default function Home() {
  return (
    <div className="relative min-h-screen">
      <BackgroundGradient />
      <div className='relative z-10'>
        <MotionDiv initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 1}}>
      <HeroSection />
      </MotionDiv>
      <MotionDiv initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 1}}>
      <FeaturesSection />
      </MotionDiv>
      <MotionDiv initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 1}}>
      <HowItWorksSection />
      </MotionDiv>
      <MotionDiv initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 1}}>
      <PricingSection />
      </MotionDiv>
      <MotionDiv initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 1}}>
      <CTASection />
      </MotionDiv>
      </div>
    </div>
  );
}
