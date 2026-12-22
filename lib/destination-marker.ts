// Visual radius only. Marker spacing never adds or removes a game space.
export const destinationStarRadius = 8;
export const destinationStarColor = '#7737b6';

export const educationDestinationStarColor = '#2478cc';
export const destinationStarColorForType = (type?:string) => type==='education'?educationDestinationStarColor:destinationStarColor;
