/**
 * The ArchiTECH Windows suite, grouped the way the app identity board groups it.
 * Names and one-line uses come from App Branding/README.md and the Launcher; icons are each app's own icon.svg.
 */
/** teaser: a recording of the app's own window is in media/suite/clips/<key>.mp4 */
export interface SuiteApp { key: string; name: string; use: string; teaser?: boolean }
export interface SuiteGroup { title: string; apps: SuiteApp[] }

export const SUITE: SuiteGroup[] = [
  { title: 'CAD and modelling', apps: [
    { key: 'cad', name: 'CAD', use: 'Drafting, with a familiar workflow' , teaser: true },
    { key: 'bim', name: 'BIM', use: 'Building information models' , teaser: true },
    { key: 'sketch', name: 'Sketch', use: 'Concept modelling' , teaser: true },
    { key: 'surface', name: 'Surface', use: 'NURBS surface modelling' , teaser: true },
    { key: 'scene', name: 'Scene', use: '3D scenes and rendering' , teaser: true },
  ] },
  { title: 'Coordination', apps: [
    { key: 'navis', name: 'Navis', use: 'IFC federation and clash review' },
    { key: 'pdf', name: 'PDF', use: 'Drawing review and takeoff' , teaser: true },
  ] },
  { title: 'Image and design', apps: [
    { key: 'photo', name: 'Photo', use: 'Image editing' , teaser: true },
    { key: 'light', name: 'Light', use: 'RAW development' , teaser: true },
    { key: 'vector', name: 'Vector', use: 'Vector illustration' , teaser: true },
    { key: 'design', name: 'Design', use: 'Page layout' , teaser: true },
    { key: 'interface', name: 'Interface', use: 'Interface design' , teaser: true },
  ] },
  { title: 'Materials and AI', apps: [
    { key: 'material', name: 'Material', use: 'Procedural materials' , teaser: true },
    { key: 'texture', name: 'Texture', use: '3D texture painting' , teaser: true },
    { key: 'studio', name: 'Studio', use: 'AI image and video' },
    { key: 'explorer', name: 'Explorer', use: 'See how any software works' , teaser: true },
  ] },
  { title: 'Motion and audio', apps: [
    { key: 'film', name: 'Film', use: 'Video editing' , teaser: true },
    { key: 'effects', name: 'Effects', use: 'Visual effects' , teaser: true },
    { key: 'animate', name: 'Animate', use: '2D animation' , teaser: true },
    { key: 'sound', name: 'Sound', use: 'Audio production' , teaser: true },
  ] },
  { title: 'Office and accounts', apps: [
    { key: 'word', name: 'Word', use: 'Word processing' , teaser: true },
    { key: 'deck', name: 'Deck', use: 'Presentations' , teaser: true },
    { key: 'grid', name: 'Grid', use: 'Spreadsheets' , teaser: true },
    { key: 'pdf-studio', name: 'PDF Studio', use: 'PDF editing and packaging' , teaser: true },
    { key: 'invoice', name: 'Invoice', use: 'Invoices' , teaser: true },
    { key: 'accounts', name: 'Accounts', use: 'Accounts and reconciliation' },
    { key: 'launcher', name: 'Launcher', use: 'Installs and opens every app' , teaser: true },
  ] },
]

export const SUITE_APPS = SUITE.flatMap((g) => g.apps)
export const SUITE_COUNT = SUITE.reduce((n, g) => n + g.apps.length, 0)
