// A string's user-perceived characters, for type set one character at a time: a Thai vowel or tone
// mark (ด้, ว), a Vietnamese stacked mark or an emoji stays with its letter instead of standing alone
// on a dotted circle. Code points ([...s]) split them apart.
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export const graphemes = (s: string): string[] => Array.from(segmenter.segment(s), (g) => g.segment)
