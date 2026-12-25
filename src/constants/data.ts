import portfolioJson from "@/content/portfolio.json";
import type {
  Project,
  ExperienceRole,
  Experience,
  Article,
  NowItem,
  NowData,
  Hobby,
  SkillCategory,
  SocialLink,
  PersonalData,
  PortfolioContent,
} from "@/types/portfolio";

export type {
  Project,
  ExperienceRole,
  Experience,
  Article,
  NowItem,
  NowData,
  Hobby,
  SkillCategory,
  SocialLink,
  PersonalData,
  PortfolioContent,
};

const content = portfolioJson as PortfolioContent;

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Now", href: "#now" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Writing", href: "#writing" },
  { label: "Hobbies", href: "#hobbies" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

export const personalData: PersonalData = content.personalData;
export const nowData: NowData = content.nowData;
export const experiences: Experience[] = content.experiences;
export const featuredProjects: Project[] = content.featuredProjects;
export const articles: Article[] = content.articles;
export const hobbies: Hobby[] = content.hobbies;
export const skillCategories: SkillCategory[] = content.skillCategories;
export const socialLinks: SocialLink[] = content.socialLinks;
