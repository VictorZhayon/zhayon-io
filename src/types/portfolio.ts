export interface ProjectHighlight {
  badge: string;
  note: string;
}

export interface Project {
  title: string;
  description: string;
  tech: string[];
  github?: string;
  live?: string;
  category?: string;
  highlight?: ProjectHighlight;
}

export interface ExperienceRole {
  title: string;
  period: string;
  employmentType?: string;
}

export interface Experience {
  company: string;
  title?: string;
  period?: string;
  employmentType?: string;
  roles?: ExperienceRole[];
  tech?: string[];
}

export interface Article {
  title: string;
  publisher: string;
  url: string;
  date?: string;
  description: string;
  readTime?: string;
  tag?: string;
}

export interface NowItem {
  label: string;
  focus: string;
  description: string;
}

export interface NowData {
  lastUpdated: string;
  location: string;
  status: string;
  items: NowItem[];
}

export interface Hobby {
  title: string;
  description: string;
}

export interface SkillCategory {
  name: string;
  skills: string[];
}

export interface SocialLink {
  label: string;
  handle: string;
  href: string;
  icon: string;
}

export interface PersonalData {
  name: string;
  alternateName: string;
  title: string;
  subTitle: string;
  email: string;
  bookingUrl: string;
  location: string;
  bioParagraphs: string[];
}

export interface PortfolioContent {
  personalData: PersonalData;
  nowData: NowData;
  experiences: Experience[];
  featuredProjects: Project[];
  articles: Article[];
  hobbies: Hobby[];
  skillCategories: SkillCategory[];
  socialLinks: SocialLink[];
}
