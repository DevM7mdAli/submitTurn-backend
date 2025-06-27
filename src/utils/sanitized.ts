export const sanitizeString = (input: string | undefined): string => {
  if (!input) return '';
  return input
    .toString()
    .trim()
    .replace(/[<>]/g, ''); // removing <>
};