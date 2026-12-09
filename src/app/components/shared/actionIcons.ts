// Two actions that look alike and are not: one queues a job, the other hands
// you a file. They get different words (decision 6) and different glyphs, so a
// tenant can tell which is which before clicking rather than after.
//
//   ExportIcon    the action creates a task in Export Management and the file
//                 arrives there later — Analytics metric and page exports, the
//                 Orders Export button, a benefit's Export.
//   DownloadIcon  the file goes straight to the browser now — benefit
//                 activation's Download Template, and the per-row Download in
//                 Export Management, which is the thing a finished task hands
//                 over.
//
// FileDown rather than FileOutput or FileUp: a document with a downward arrow
// reads as "a file comes out of this", which is what an export is from where
// the tenant stands — the task behind it is the product's business, not theirs.
// An outward arrow read as "sent somewhere else", and an upward one as
// uploading, which is the opposite journey. Download keeps the plain arrow it
// has always had, so the two stay tellable apart: a document with an arrow
// makes a file, a bare arrow moves one you already have.
//
// Imported from here rather than from lucide-react directly, so the pairing
// stays a rule instead of a habit — and so changing either glyph is one line.
export { FileDown as ExportIcon, Download as DownloadIcon } from 'lucide-react';
