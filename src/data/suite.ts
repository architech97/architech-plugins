/**
 * ArchiTECH Platform — all 59 applications (56 Windows desktop apps + 3 web tools),
 * grouped into 10 ordered workflow disciplines across 6 separated pillars
 * (keeping AEC engineering and Finance & Accounting strictly separate).
 * Icons live in public/media/suite/<key>.svg (Concept A Obsidian Architectural Monolith).
 */
export type SuitePillar = 'AEC' | '3D' | 'Docs' | 'Creative' | 'Finance' | 'AI & System'

/**
 * teaser: a looping recording of the app's own window is in media/suite/clips/<key>.mp4
 * still: a high-resolution live workstation capture is in media/suite/<still>
 */
export interface SuiteApp {
  key: string
  name: string
  use: string
  kind?: 'Web'
  teaser?: boolean
  still?: string
  stillSize?: [number, number]
}

export interface SuiteGroup {
  title: string
  pillar: SuitePillar
  apps: SuiteApp[]
}

export const SUITE_PILLARS: readonly SuitePillar[] = [
  'AEC',
  '3D',
  'Docs',
  'Creative',
  'Finance',
  'AI & System',
] as const

export const PLATFORM_HUB_PREVIEW: SuiteApp = {
  key: 'platform',
  name: 'ArchiTECH Platform',
  use: 'Native Rust launcher unifying all 59 applications across 6 disciplines',
  still: 'platform-live.webp',
  stillSize: [1280, 793],
}

export const SUITE: SuiteGroup[] = [
  {
    title: 'BIM and coordination',
    pillar: 'AEC',
    apps: [
      { key: 'bim-suite', name: 'BIM Suite', use: 'All-in-one BIM viewer and modeller' },
      { key: 'bim', name: 'BIM', use: 'Building information models (.rvt/.bimc)', teaser: true },
      { key: 'navis', name: 'Navis', use: 'IFC federation and clash review' },
      { key: 'bim-validator', name: 'BIM Validator', use: 'IDS compliance and BCF issues' },
      { key: 'ifc-viewer', name: 'IFC Viewer', use: 'Lightweight IFC inspection' },
      { key: 'pointcloud-studio', name: 'Pointcloud Studio', use: 'Laser scan and point cloud viewer' },
    ],
  },
  {
    title: 'CAD and civil infrastructure',
    pillar: 'AEC',
    apps: [
      { key: 'cad-studio', name: 'CAD Studio', use: '2D and 3D DWG/DXF CAD' },
      { key: 'cad', name: 'CAD', use: 'Drafting, with a familiar workflow', teaser: true },
      { key: 'infra-studio', name: 'Infra Studio', use: 'GIS and civil design plugin' },
      { key: '3dmap-studio', name: '3DMap Studio', use: '3D printable city maps' },
      { key: 'web-ifccad', name: 'IFCCAD Explorer', use: 'IFCX CAD format explorer', kind: 'Web' },
    ],
  },
  {
    title: 'Structural and geotechnical',
    pillar: 'AEC',
    apps: [
      { key: 'calcsheet-studio', name: 'CalcSheet Studio', use: 'Structural calculation sheets' },
      { key: 'geotech-studio', name: 'Geotech Studio', use: 'CPT, boreholes and geotechnical checks' },
      { key: 'pile-plan-studio', name: 'Pile Plan Studio', use: 'Pile foundation plans and schedules' },
      { key: 'precast-concrete-studio', name: 'Precast Concrete Studio', use: 'Hollow-core slabs and precast elements' },
      { key: 'frame-studio', name: 'Frame Studio', use: '2D frame structural FEM solver' },
      { key: 'stair-studio', name: 'Stair Studio', use: 'Parametric stair geometry and export' },
    ],
  },
  {
    title: 'Cost, planning and field',
    pillar: 'AEC',
    apps: [
      { key: 'calc-studio', name: 'Calc Studio', use: 'Quantity takeoff and estimating' },
      { key: 'planner-studio', name: 'Planner Studio', use: 'Construction scheduling and Gantt' },
      { key: 'field-studio', name: 'Field Studio', use: 'Site snags, checklists and reports' },
      { key: 'web-y-app', name: 'Y-App', use: 'Digital site inspections', kind: 'Web' },
    ],
  },
  {
    title: 'Building physics and energy',
    pillar: 'AEC',
    apps: [
      { key: 'energy-studio', name: 'Energy Studio', use: 'Energy performance and solar checks' },
      { key: 'heatloss-studio', name: 'Heatloss Studio', use: 'ISSO 51 thermal heat loss calculations' },
    ],
  },
  {
    title: '3D modelling and surfaces',
    pillar: '3D',
    apps: [
      { key: 'sculta', name: 'Sculta', use: 'Pure-Rust B-Rep 3D engine (CLI, MCP & workbench)', still: 'sculta-live.webp', stillSize: [1280, 798] },
      { key: 'sketch', name: 'Sketch', use: 'Concept Push/Pull modelling', teaser: true },
      { key: 'surface', name: 'Surface', use: 'NURBS surface and solid modelling', teaser: true },
      { key: 'scene', name: 'Scene', use: '3D scenes and rendering', teaser: true },
      { key: 'material', name: 'Material', use: 'Procedural PBR materials', teaser: true },
      { key: 'texture', name: 'Texture', use: '3D mesh texture painting', teaser: true },
      { key: 'i3d', name: 'I3D', use: 'Photo and mesh to 3D / Revit family' },
    ],
  },
  {
    title: 'PDF, documents and office',
    pillar: 'Docs',
    apps: [
      { key: 'pdf', name: 'PDF', use: 'Construction PDF review and takeoff', teaser: true },
      { key: 'aec-pdf-studio', name: 'AEC PDF Studio', use: 'Open AEC PDF markup and sheets' },
      { key: 'pdf-studio', name: 'PDF Studio', use: 'PDF editing, compare and packaging', teaser: true },
      { key: 'office-studio', name: 'Office Studio', use: 'Open AEC document workspace' },
      { key: 'word', name: 'Word', use: 'Word processing and reports', teaser: true },
      { key: 'grid', name: 'Grid', use: 'Spreadsheets and issue schedules', teaser: true },
      { key: 'deck', name: 'Deck', use: 'Presentations and client decks', teaser: true },
      { key: 'web-books-studio', name: 'Books Studio', use: 'Structured technical documentation', kind: 'Web' },
    ],
  },
  {
    title: 'Creative, design and media',
    pillar: 'Creative',
    apps: [
      { key: 'photo', name: 'Photo', use: 'Image editing and retouching', teaser: true },
      { key: 'light', name: 'Light', use: 'RAW photography development', teaser: true },
      { key: 'vector', name: 'Vector', use: 'Vector illustration and diagrams', teaser: true },
      { key: 'design', name: 'Design', use: 'Page layout and publishing', teaser: true },
      { key: 'interface', name: 'Interface', use: 'UI/UX interface design', teaser: true },
      { key: 'canvas', name: 'Canvas', use: 'AI design agent and prototyping workspace', still: 'canvas-live.webp', stillSize: [1280, 900] },
      { key: 'paint-studio', name: 'Paint Studio', use: 'Image and vector sketch markup' },
      { key: 'film', name: 'Film', use: 'Non-linear video editing', teaser: true },
      { key: 'effects', name: 'Effects', use: 'Node-based VFX and compositing', teaser: true },
      { key: 'animate', name: 'Animate', use: '2D animation and storyboards', teaser: true },
      { key: 'sound', name: 'Sound', use: 'Audio production and mixing', teaser: true },
      { key: 'studio', name: 'Studio', use: 'AI image and video generation' },
    ],
  },
  {
    title: 'Finance and accounting',
    pillar: 'Finance',
    apps: [
      { key: 'accounts', name: 'Accounts', use: 'Project accounting and reconciliation' },
      { key: 'invoice', name: 'Invoice', use: 'Invoice drafting and billing', teaser: true },
    ],
  },
  {
    title: 'AI, cloud and platform',
    pillar: 'AI & System',
    apps: [
      { key: 'assistant', name: 'Assistant', use: 'AI assistant for Revit and BIM' },
      { key: 'speech-studio', name: 'Speech Studio', use: 'Local Whisper speech dictation' },
      { key: 'workspace-composer', name: 'Workspace Composer', use: 'Multi-app workspace orchestration' },
      { key: 'supercloud', name: 'SuperCloud', use: 'Nextcloud desktop sync' },
      { key: 'aec-hub', name: 'AEC Hub', use: 'Open AEC installer and updater' },
      { key: 'launcher', name: 'Craft Launcher', use: 'Craft suite package updater', teaser: true },
      { key: 'explorer', name: 'Explorer', use: 'Software inspection workspace', teaser: true },
    ],
  },
]

export const SUITE_APPS = SUITE.flatMap((g) => g.apps)
export const SUITE_COUNT = SUITE_APPS.length
export const SUITE_WEB_COUNT = SUITE_APPS.filter((a) => a.kind === 'Web').length
export const SUITE_DESKTOP_COUNT = SUITE_COUNT - SUITE_WEB_COUNT
