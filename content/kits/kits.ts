import { SITE_LINKS } from '../site/site-links'

/**
 * The Kition kit catalogue: the only list of kits on kition.ai and developer.kition.ai, in the fixed
 * kit order (Office: Note, Table, Board, Doc, Sheet, Slide, PDF, HTML; Design: Photo, Vector,
 * Layout, Design; Media: Film, Motion; Engineering: CAD, Scene). Add a kit here and every page
 * picks it up.
 */
export type KitStatus = 'ready' | 'soon'
export type KitGroup = 'office' | 'design' | 'media' | 'engineering'

export interface Kit {
  id: string
  /** The rolling hero verb, e.g. "Present." */
  verb: string
  /** One line, shown on cards. */
  blurb: string
  /** Dark-theme kit colour (Kition kits/kit-colors.json, `dark`). */
  color: string
  status: KitStatus
  group: KitGroup
  /** One or two sentences for the kit page. */
  summary: string
  /** File extensions the kit opens or saves (exports included), without dots, as its showcase Info tab lists them. */
  formats: string[]
  /** The extensions it opens as a document (not export-only ones), from its showcase Info tab. */
  opens: string[]
}

/** A kit's dark-theme colour, for chips and accents on the dark site pages; the violet accent for an unknown id. */
export const kitColor = (id: string) => KITS.find((k) => k.id === id)?.color ?? '#8b7cf0'

export const KITS: Kit[] = [
  { id: 'note', verb: 'Write.', blurb: 'Notes and writing', color: '#8b7cf0', status: 'ready', group: 'office', summary: 'Markdown notes that save exactly what you wrote, changing only what you edit, with comments kept beside the file, and HTML or PDF exports.', formats: ['md', 'markdown', 'html', 'pdf'] , opens: ['md',  'markdown'] },
  { id: 'table', verb: 'Organize.', blurb: 'Databases and views', color: '#3fd1bf', status: 'ready', group: 'office', summary: 'Table documents with typed fields, AI fields and several views, importing CSV, TSV and Excel files with type inference and exporting CSV or Markdown.', formats: ['ktable', 'csv', 'md'] , opens: ['ktable'] },
  { id: 'board', verb: 'Sketch.', blurb: 'Infinite whiteboard', color: '#ffd04d', status: 'ready', group: 'office', summary: 'An infinite whiteboard of shapes, text, connectors, freehand strokes, pictures, frames and cards that point at other workspace files, exported as PNG, SVG or PDF.', formats: ['kboard', 'png', 'svg', 'pdf'] , opens: ['kboard'] },
  { id: 'doc', verb: 'Draft.', blurb: 'Documents', color: '#6b9bff', status: 'ready', group: 'office', summary: 'A word processor that opens and saves .docx files, opens .html pages to read, and exports PDF and page PNGs.', formats: ['docx', 'kdoc', 'html', 'pdf', 'png'] , opens: ['docx', 'kdoc'] },
  { id: 'sheet', verb: 'Calculate.', blurb: 'Spreadsheet editing', color: '#4fd17b', status: 'ready', group: 'office', summary: 'A spreadsheet that opens and saves .xlsx and .xlsm files, opens .xls, .xlsb, .ods, .csv and other workbooks to read, and exports a sheet as PDF, CSV, a web page or PNG.', formats: ['xlsx', 'ksheet', 'xlsm', 'xls', 'xlsb', 'ods', 'csv', 'pdf', 'html', 'png', 'xltx'] , opens: ['xlsx', 'ksheet', 'xlsm', 'xltx'] },
  { id: 'slide', verb: 'Present.', blurb: 'Slide editing', color: '#ff9a55', status: 'ready', group: 'office', summary: 'A slide editor that opens PowerPoint .pptx and .kslide files, saves them back in the same format, and exports PDF, PNG, JPEG, MP4 video and a text outline.', formats: ['pptx', 'kslide', 'pdf', 'png', 'jpg', 'txt', 'mp4'] , opens: ['pptx',  'kslide'] },
  { id: 'pdf', verb: 'Mark up.', blurb: 'Read, mark up, fill PDFs', color: '#ff7a6b', status: 'ready', group: 'office', summary: 'Reads, marks up and edits PDF files, saves them as .pdf, and exports a Word document, a web page, text, or pages as PNG and JPEG pictures.', formats: ['pdf', 'png', 'jpg', 'docx', 'html', 'txt'] , opens: ['pdf'] },
  { id: 'html', verb: 'Publish.', blurb: 'Web pages', color: '#ff986b', status: 'ready', group: 'office', summary: 'A web page editor with a live preview that opens and saves .html and .htm files, and exports MP4 video.', formats: ['html', 'htm', 'mp4'] , opens: ['html',  'htm'] },
  { id: 'photo', verb: 'Retouch.', blurb: 'Photo editing and retouching', color: '#4ccbf0', status: 'ready', group: 'design', summary: 'Layered image editing that opens and saves PSD, PSB and .kphoto files, and exports flat PNG, JPEG, TIFF and WebP copies and MP4 video.', formats: ['psd', 'psb', 'kphoto', 'png', 'jpg', 'tiff', 'webp', 'mp4'] , opens: ['psd',  'psb',  'kphoto'] },
  { id: 'vector', verb: 'Illustrate.', blurb: 'Vector illustration', color: '#a6d64a', status: 'ready', group: 'design', summary: 'Vector illustration that opens and saves .svg and .kvector files, reads AI and EPS, and exports SVG, PDF, AI, EPS, DXF, PNG and other image formats.', formats: ['kvector', 'svg', 'ai', 'eps', 'pdf', 'png', 'svgz', 'jpg', 'webp', 'gif', 'tiff', 'bmp', 'tga', 'psd', 'txt', 'dxf', 'emf', 'wmf'] , opens: ['kvector',  'svg',  'ai',  'eps'] },
  { id: 'layout', verb: 'Lay out.', blurb: 'Layouts and social graphics', color: '#f57bbd', status: 'ready', group: 'design', summary: 'Page layout that opens .klayout and IDML files, saves .klayout, and exports PDF, PNG, JPEG, HTML, IDML and EPUB.', formats: ['klayout', 'idml', 'pdf', 'png', 'jpg', 'html', 'epub'] , opens: ['klayout',  'idml'] },
  { id: 'design', verb: 'Prototype.', blurb: 'Interface design', color: '#02da96', status: 'ready', group: 'design', summary: 'Interface design and prototyping that opens and saves .kdesign files, reads .fig and Sketch files, and exports SVG, PNG, JPEG, WebP, PDF, .fig and MP4 video.', formats: ['kdesign', 'fig', 'sketch', 'svg', 'png', 'jpg', 'pdf', 'webp', 'xml', 'mp4'] , opens: ['kdesign',  'fig',  'sketch'] },
  { id: 'film', verb: 'Cut.', blurb: 'Video editing', color: '#a3a7b8', status: 'ready', group: 'media', summary: 'Video editing in .kfilm projects, started from MP4, MOV or WebM clips, that exports MP4, MOV, MXF and GIF, audio, stills, and timelines for other editors.', formats: ['kfilm', 'mp4', 'mov', 'webm', 'mxf', 'png', 'tif', 'bmp', 'gif', 'wav', 'aif', 'edl', 'xml', 'fcpxml', 'otio', 'aaf', 'omf', 'ale'] , opens: ['kfilm',  'mp4',  'mov',  'webm'] },
  { id: 'motion', verb: 'Animate.', blurb: 'Motion graphics and effects', color: '#d27cf0', status: 'ready', group: 'media', summary: 'Motion graphics and visual effects in .kmotion projects, exported as MP4, WebM, GIF or Lottie, or as frames and audio.', formats: ['kmotion', 'mp4', 'webm', 'gif', 'png', 'jpg', 'wav', 'json', 'lottie'] , opens: ['kmotion'] },
  { id: 'cad', verb: 'Engineer.', blurb: '2D CAD drafting', color: '#8eabc8', status: 'ready', group: 'engineering', summary: '2D drafting that opens and saves DXF files and exports PDF, SVG and PNG.', formats: ['dxf', 'kcad', 'pdf', 'svg', 'png'] , opens: ['dxf', 'kcad'] },
  { id: 'scene', verb: 'Model.', blurb: '3D modeling, animation, rendering', color: '#e3a46b', status: 'ready', group: 'engineering', summary: '3D modelling, animation and rendering in .kscene scenes, exporting glTF, FBX, USD, OBJ and STL models, PNG renders and MP4 animation.', formats: ['kscene', 'glb', 'gltf', 'fbx', 'usda', 'usdc', 'usdz', 'obj', 'stl', 'png', 'mp4'] , opens: ['kscene'] },
]

export const kitPath = (id: string) => `${SITE_LINKS.showcase}/${id}/info`
export const findKit = (id: string) => KITS.find((k) => k.id === id)
/** A kit's name as Kition Desktop's create menu writes it (createMenu.format): Note, PDF, HTML, CAD. */
export const kitName = (id: string) => (['pdf', 'html', 'cad'].includes(id) ? id.toUpperCase() : id[0].toUpperCase() + id.slice(1))
/** A kit that is in the desktop app now. */
export const isAvailable = (k: Pick<Kit, 'status'>) => k.status !== 'soon'
/**
 * The badge text a card shows; null for a kit in the app, which carries no label. Kition Desktop
 * 0.1.2 and the kits give no kit a maturity label (no "Preview" or "Beta" in the app's strings, the
 * kits' manifests, READMEs or npm metadata), so the site gives none either.
 */
export const STATUS_LABEL: Record<KitStatus, string | null> = { ready: null, soon: 'Soon' }
/** Kits in the desktop app now. Name kept for existing callers. */
export const shippedKits = () => KITS.filter(isAvailable)
