/**
 * The catalogue size, separate from the catalogue, so page metadata does not
 * pull 178 offers into every route. `src/lib/dataHealth.ts` fails the build
 * when this number and `benefits.length` disagree.
 */
export const OFFER_COUNT = 178;
