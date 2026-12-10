import counts from './counts.generated.json'
import pages from './pageIndex.generated.json'
import { isBrowserDemo } from './liveDemos'

const SUFFIX = ' | ArchiTECH Automation'

type PageRecord = { slug: string; name: string; tagline: string; demo: string | null; windows: number }

const PAGES = pages as PageRecord[]

export type PageMeta = { title: string; description: string }

const home: PageMeta = {
  title: 'ArchiTECH Automation | Platform & BIM tools by Navneet Singh',
  // under ~155 characters, so search results show it whole
  description: `ArchiTECH Platform (${counts.platformApps} apps), ${counts.revitTools} Revit add-ins and ${counts.connectors} AI connectors by Navneet Singh, shown through real windows.`,
}

const STATIC: Record<string, PageMeta> = {
  plugins: {
    title: 'All tools' + SUFFIX,
    description: `All ${counts.products} Revit and AI catalogue tools, sorted by the job each one does. ${counts.catalogue}.`,
  },
  connect: {
    title: 'Get in touch' + SUFFIX,
    description: 'Get in touch with Navneet Singh about a role, a project, or one of his tools.',
  },
  coverage: {
    title: 'How the pictures were made' + SUFFIX,
    description: 'How the pictures were made: what each dialog picture is, which are screenshots, and which products have no picture yet.',
  },
  pricing: {
    title: 'Discuss a tool' + SUFFIX,
    description: 'Pricing depends on the tool, host application and deployment scope. This legacy route continues to the contact page.',
  },
  'custom-development': {
    title: 'Discuss a custom workflow' + SUFFIX,
    description: 'Describe a repetitive BIM task or integration requirement. This legacy route continues to the contact page.',
  },
}

/** Title and description for one route. Plugin pages never share either string. */
export function pageMeta(route: string): PageMeta {
  const path = route.replace(/^\/+|\/+$/g, '')
  if (!path) return home
  const fixed = STATIC[path]
  if (fixed) return fixed

  const pluginSlug = path.startsWith('plugins/') ? path.slice('plugins/'.length) : ''
  const plugin = pluginSlug ? PAGES.find((page) => page.slug === pluginSlug) : undefined
  if (plugin) {
    const live = isBrowserDemo(plugin.slug) ? ' A browser demo is on this page.' : ''
    return {
      title: `${plugin.name}${SUFFIX}`,
      description: `${plugin.name}. ${plugin.tagline}${live}`,
    }
  }

  return {
    title: 'Page not found' + SUFFIX,
    description: 'This ArchiTECH Automation page is not here. Browse the tools, or go back to the Automation home.',
  }
}
