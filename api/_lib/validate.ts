function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === "string";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function validatePortfolioContent(data: unknown): { valid: true } | { valid: false; error: string } {
  if (!isPlainObject(data)) {
    return { valid: false, error: "Root content must be a JSON object." };
  }

  // personalData
  const pd = data.personalData;
  if (!isPlainObject(pd)) {
    return { valid: false, error: "personalData must be an object." };
  }
  for (const field of ["name", "alternateName", "title", "subTitle", "email", "bookingUrl", "location"]) {
    if (!isString(pd[field])) {
      return { valid: false, error: `personalData.${field} must be a string.` };
    }
  }
  if (!isStringArray(pd.bioParagraphs)) {
    return { valid: false, error: "personalData.bioParagraphs must be an array of strings." };
  }

  // nowData
  const nd = data.nowData;
  if (!isPlainObject(nd)) {
    return { valid: false, error: "nowData must be an object." };
  }
  for (const field of ["lastUpdated", "location", "status"]) {
    if (!isString(nd[field])) {
      return { valid: false, error: `nowData.${field} must be a string.` };
    }
  }
  if (!Array.isArray(nd.items)) {
    return { valid: false, error: "nowData.items must be an array." };
  }
  for (let i = 0; i < nd.items.length; i++) {
    const item = nd.items[i];
    if (!isPlainObject(item) || !isString(item.label) || !isString(item.focus) || !isString(item.description)) {
      return { valid: false, error: `nowData.items[${i}] requires string label, focus, and description.` };
    }
  }

  // experiences
  if (!Array.isArray(data.experiences)) {
    return { valid: false, error: "experiences must be an array." };
  }
  for (let i = 0; i < data.experiences.length; i++) {
    const exp = data.experiences[i];
    if (!isPlainObject(exp) || !isString(exp.company)) {
      return { valid: false, error: `experiences[${i}] must have a string company.` };
    }
    if (
      !isOptionalString(exp.title) ||
      !isOptionalString(exp.period) ||
      !isOptionalString(exp.employmentType)
    ) {
      return {
        valid: false,
        error: `experiences[${i}] title, period, and employmentType must be strings if provided.`,
      };
    }
    if (exp.roles !== undefined) {
      if (!Array.isArray(exp.roles)) {
        return { valid: false, error: `experiences[${i}].roles must be an array.` };
      }
      for (let j = 0; j < exp.roles.length; j++) {
        const role = exp.roles[j];
        if (
          !isPlainObject(role) ||
          !isString(role.title) ||
          !isString(role.period) ||
          !isOptionalString(role.employmentType)
        ) {
          return {
            valid: false,
            error: `experiences[${i}].roles[${j}] requires string title, period, and optional string employmentType.`,
          };
        }
      }
    }
  }

  // featuredProjects
  if (!Array.isArray(data.featuredProjects)) {
    return { valid: false, error: "featuredProjects must be an array." };
  }
  for (let i = 0; i < data.featuredProjects.length; i++) {
    const proj = data.featuredProjects[i];
    if (
      !isPlainObject(proj) ||
      !isString(proj.title) ||
      !isString(proj.description) ||
      !isStringArray(proj.tech) ||
      !isOptionalString(proj.github) ||
      !isOptionalString(proj.live) ||
      !isOptionalString(proj.category)
    ) {
      return { valid: false, error: `featuredProjects[${i}] has invalid fields.` };
    }
    if (proj.highlight !== undefined) {
      if (
        !isPlainObject(proj.highlight) ||
        !isString(proj.highlight.badge) ||
        !isString(proj.highlight.note)
      ) {
        return {
          valid: false,
          error: `featuredProjects[${i}].highlight requires string badge and note.`,
        };
      }
    }
  }

  // articles
  if (!Array.isArray(data.articles)) {
    return { valid: false, error: "articles must be an array." };
  }
  for (let i = 0; i < data.articles.length; i++) {
    const art = data.articles[i];
    if (
      !isPlainObject(art) ||
      !isString(art.title) ||
      !isString(art.publisher) ||
      !isString(art.url) ||
      !isString(art.description) ||
      !isOptionalString(art.date) ||
      !isOptionalString(art.readTime) ||
      !isOptionalString(art.tag)
    ) {
      return { valid: false, error: `articles[${i}] has invalid fields.` };
    }
  }

  // hobbies
  if (!Array.isArray(data.hobbies)) {
    return { valid: false, error: "hobbies must be an array." };
  }
  for (let i = 0; i < data.hobbies.length; i++) {
    const hobby = data.hobbies[i];
    if (!isPlainObject(hobby) || !isString(hobby.title) || !isString(hobby.description)) {
      return { valid: false, error: `hobbies[${i}] requires string title and description.` };
    }
  }

  // skillCategories
  if (!Array.isArray(data.skillCategories)) {
    return { valid: false, error: "skillCategories must be an array." };
  }
  for (let i = 0; i < data.skillCategories.length; i++) {
    const cat = data.skillCategories[i];
    if (!isPlainObject(cat) || !isString(cat.name) || !isStringArray(cat.skills)) {
      return { valid: false, error: `skillCategories[${i}] requires string name and string[] skills.` };
    }
  }

  // socialLinks
  if (!Array.isArray(data.socialLinks)) {
    return { valid: false, error: "socialLinks must be an array." };
  }
  for (let i = 0; i < data.socialLinks.length; i++) {
    const link = data.socialLinks[i];
    if (
      !isPlainObject(link) ||
      !isString(link.label) ||
      !isString(link.handle) ||
      !isString(link.href) ||
      !isString(link.icon)
    ) {
      return { valid: false, error: `socialLinks[${i}] requires string label, handle, href, and icon.` };
    }
  }

  return { valid: true };
}
