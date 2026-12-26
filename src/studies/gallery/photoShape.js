/*
  A gallery photo's shape, which every gallery design lays its photos by: the photo's width over
  its height, from the size the content gives it (GalleryPhoto, pages/program/programContent.js).
  A photo sent without a size is taken as a landscape.
*/

/** The shape a photo without a size is taken as: a landscape, 3:2. */
export const LANDSCAPE = 3 / 2;

/** A photo's shape, its width over its height. */
export const shapeOf = (photo) => (photo.width && photo.height ? photo.width / photo.height : LANDSCAPE);

/** The shape a row of one height is fitted to: its widest photo's, but never wider than a
    landscape (a photo wider still is held to that width and stands lower). */
export const widestOf = (shapes) => Math.min(Math.max(...shapes), LANDSCAPE);
