const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

/** A count as a word, so a sentence can take its number from the data it talks about. */
export const inWords = (count: number): string => WORDS[count] ?? String(count);

/** The same at the start of a sentence. */
export const InWords = (count: number): string => inWords(count).replace(/^./, first => first.toUpperCase());
