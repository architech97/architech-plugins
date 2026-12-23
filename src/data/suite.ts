import platform from './platform.generated.json'

/**
 * ArchiTECH Platform: its apps, and the programs inside each app. The list, the versions, the plain descriptions and the
 * logos (public/media/suite/<logo>.svg) all come from the Platform's own catalogue: python scripts/build-platform.py.
 * Pictures of each program's window are in public/media/suite/clips/<key>.mp4 with <key>-poster.webp.
 */
export type SuitePillar = 'AEC' | '3D' | 'Docs' | 'Creative' | 'Finance' | 'AI & System'

export interface SuiteProgram {
  key: string
  name: string
  use: string
  logo: string
  version?: string
  /** Set when public/media/suite/clips/ has no clip of this program; the page then shows its logo. */
  noPicture?: boolean
}

export interface SuiteApp {
  key: string
  name: string
  use: string
  logo: string
  kind?: 'Web'
  /** One entry for a plain app; several where programs were merged into one app. */
  programs: SuiteProgram[]
}

export interface SuiteGroup {
  title: string
  pillar: SuitePillar
  apps: SuiteApp[]
}

export const SUITE = platform.groups as SuiteGroup[]

export const SUITE_PILLARS: readonly SuitePillar[] = [
  'AEC',
  '3D',
  'Docs',
  'Creative',
  'Finance',
  'AI & System',
] as const

export const SUITE_APPS = SUITE.flatMap((g) => g.apps)
export const SUITE_COUNT = SUITE_APPS.length
export const SUITE_WEB_COUNT = SUITE_APPS.filter((a) => a.kind === 'Web').length
export const SUITE_DESKTOP_COUNT = SUITE_COUNT - SUITE_WEB_COUNT
export const SUITE_PROGRAMS = SUITE_APPS.flatMap((a) => a.programs)
export const SUITE_PROGRAM_COUNT = SUITE_PROGRAMS.length

/** "23 December 2026": the day the list was taken from the Platform. */
export const SUITE_UPDATED = new Date(platform.updated + 'T00:00:00Z')
  .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export const PLATFORM_HUB_PREVIEW: SuiteProgram = {
  key: 'platform',
  name: 'ArchiTECH Platform',
  use: 'One window to find and open every app',
  logo: 'platform',
}

/** What a program does, and where it belongs when it is part of a merged app. */
export function programLine(program: SuiteProgram) {
  const app = SUITE_APPS.find((a) => a.programs.includes(program))
  return [
    program.use + '.',
    app && app.programs.length > 1 && app.name !== program.name ? `Part of ${app.name}.` : '',
    program.version ? `Version ${program.version}.` : '',
  ].filter(Boolean).join(' ')
}
