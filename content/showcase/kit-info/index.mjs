// What each kit is, for the Info tab of its showcase page (<base>/<kit>/info); the Cases tab
// (<base>/<kit>) lists its samples. One file per kit, keyed by kit id.
//
// Every statement must be true today and traceable (of the kit as it is in its repository, for one
// that no release has yet): `sources` lists the files (repo and path)
// that back it, and is not rendered. A kit's shape:
//
//   id          the kit id
//   verb        the kit's verb on kition.ai ("Engineer."), shown as "Engineer with AI."
//   pitch       2–3 sentences under the title
//   forWho      who it is for, one line
//   features    3–6 groups { title, lead, items: [3–6 short capabilities] }
//   formats     [{ ext, open, save, imports?, exports?, note? }]; `imports`: brought into a document
//               exports: the format can be exported but cannot be saved in place
//   prompts     3–5 { ask, does } requests to an AI and what the kit's tools do (`code` allowed)
//   agentChecks what an agent can verify, 2–4 items (`code` allowed)
//   switchingFrom 0–3 { from, line }
//   limits      honest current limits, 2–5 items
//   faq         [{ q, a }]
//   sources     evidence, not rendered

import board from "./board.mjs";
import cad from "./cad.mjs";
import design from "./design.mjs";
import doc from "./doc.mjs";
import film from "./film.mjs";
import html from "./html.mjs";
import mockup from "./mockup.mjs";
import motion from "./motion.mjs";
import music from "./music.mjs";
import note from "./note.mjs";
import pdf from "./pdf.mjs";
import photo from "./photo.mjs";
import scene from "./scene.mjs";
import sheet from "./sheet.mjs";
import slide from "./slide.mjs";
import table from "./table.mjs";

export const KIT_INFO = { board, cad, design, doc, film, html, mockup, motion, music, note, pdf, photo, scene, sheet, slide, table };
