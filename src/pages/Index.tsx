import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { NowSection } from "@/components/sections/NowSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { WritingSection } from "@/components/sections/WritingSection";
import { HobbiesSection } from "@/components/sections/HobbiesSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { FooterSection } from "@/components/sections/FooterSection";

const Index = () => {
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  return (
    <div className="min-h-screen text-foreground antialiased">
      <Navbar />
      <main id="main-content" className="relative z-10 max-w-content mx-auto px-4 sm:px-6 md:px-8">
        <HeroSection />
        <NowSection />
        <ExperienceSection />
        <ProjectsSection
          selectedSkill={selectedSkill}
          onClearSkill={() => setSelectedSkill(null)}
        />
        <WritingSection />
        <HobbiesSection />
        <SkillsSection
          selectedSkill={selectedSkill}
          onSelectSkill={setSelectedSkill}
        />
        <ContactSection />
        <FooterSection />
      </main>
    </div>
  );
};

export default Index;
