// kition.ai's Blog: the words of its feed pages. The articles themselves are content/docs/articles
// (their title, summary, type and dates); the Blog lists the published ones, newest first.

export const BLOG = {
  name: 'Kition Blog',
  title: 'Kition Blog',
  description: 'Articles from the Kition team: field guides, troubleshooting checklists and tours of Kition Desktop, newest first.',
  intro: 'Field guides, troubleshooting checklists and tours of Kition Desktop, newest first. The step-by-step guides to every kit are in the docs.',
  /** The Blog's RSS feed: its title, as the head's alternate link names it. */
  rssTitle: 'Kition Blog',
  /** The docs index's short entry where the articles used to be listed (kition.ai/docs#articles). */
  docsEntry: 'Longer field guides, troubleshooting checklists and tours of Kition Desktop are on the',
}

/** A type page's description, from the type's own (content/docs/articles/categories.ts). */
export const blogTypeDescription = (label: string, description: string) => `${label} articles on the Kition Blog: ${description}`
