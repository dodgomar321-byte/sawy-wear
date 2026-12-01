// Grey drawings shown when a product has no photo yet.
// To replace them: upload real photos in Admin > Products (photos always win).
const BG = "#f1f1f1", F = "#d6d9d9", D = "#c3c7c7";
const SHAPES = {
  tanks: `<path d="M230 150 L270 150 Q300 230 330 150 L370 150 L400 330 L395 620 L205 620 L200 330 Z" fill="${F}"/>`,
  compression: `<path d="M205 190 L125 270 L110 470 L165 480 L205 330 L210 600 L390 600 L395 330 L435 480 L490 470 L475 270 L395 190 Q300 235 205 190Z" fill="${F}"/><path d="M300 215 L300 600" stroke="${D}" stroke-width="6"/>`,
  shorts: `<path d="M210 220 L390 220 L420 520 L330 520 L300 330 L270 520 L180 520 Z" fill="${F}"/><path d="M210 220 L390 220" stroke="${D}" stroke-width="14"/>`,
  tops: `<path d="M200 180 L260 150 Q300 195 340 150 L400 180 L480 270 L425 320 L390 285 L390 620 L210 620 L210 285 L175 320 L120 270 Z" fill="${F}"/><path d="M260 150 Q300 195 340 150" fill="none" stroke="${D}" stroke-width="8"/>`,
  hoodies: `<path d="M205 190 L125 300 L108 580 L170 590 L205 410 L210 640 L390 640 L395 410 L430 590 L492 580 L475 300 L395 190 Q300 235 205 190Z" fill="${F}"/><ellipse cx="300" cy="190" rx="72" ry="48" fill="${D}"/><rect x="235" y="470" width="130" height="80" rx="10" fill="${D}"/>`,
  jackets: `<path d="M205 190 L125 300 L108 600 L170 610 L205 420 L210 660 L390 660 L395 420 L430 610 L492 600 L475 300 L395 190 L340 165 L300 200 L260 165Z" fill="${F}"/><path d="M300 200 L300 660" stroke="${D}" stroke-width="8"/><path d="M260 165 L300 200 L340 165" fill="none" stroke="${D}" stroke-width="10"/>`,
  bottoms: `<path d="M210 150 L390 150 L430 680 L330 680 L300 340 L270 680 L170 680 Z" fill="${F}"/><path d="M210 150 L390 150" stroke="${D}" stroke-width="14"/><path d="M300 150 L300 340" stroke="${D}" stroke-width="5"/>`,
};
export const ph = (cat) => {
  const body = SHAPES[cat] || SHAPES.tops;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 800'><rect width='600' height='800' fill='${BG}'/>${body}</svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg).replace(/'/g, "%27");
};
