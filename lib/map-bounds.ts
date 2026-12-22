// Crop the unused northwestern margin without reprojecting any existing road
// coordinate or changing saved map label positions.
export const boardBounds = {x:100,y:90,width:820,height:1020} as const;
export const boardViewBox = `${boardBounds.x} ${boardBounds.y} ${boardBounds.width} ${boardBounds.height}`;
