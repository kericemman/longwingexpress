/** Limit transformations to our versioned public image delivery URLs. */
export function imageSrcSet(url: string) {
  if (!url.startsWith('https://res.cloudinary.com/') || !url.includes('w_1600/')) return undefined;
  return [400, 800, 1200, 1600]
    .map((width) => `${url.replace('w_1600/', `w_${width}/`)} ${width}w`)
    .join(', ');
}
