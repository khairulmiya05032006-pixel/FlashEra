export const getContrastText = (hexcolor) => {
  if (!hexcolor) return '#181920';
  // Remove hash
  hexcolor = hexcolor.replace('#', '');
  
  // Convert 3-char hex to 6-char
  if (hexcolor.length === 3) {
    hexcolor = hexcolor.split('').map(c => c + c).join('');
  }
  
  const r = parseInt(hexcolor.substr(0, 2), 16);
  const g = parseInt(hexcolor.substr(2, 2), 16);
  const b = parseInt(hexcolor.substr(4, 2), 16);
  
  // YIQ luminance
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  
  // Return dark text for light backgrounds, light text for dark backgrounds
  return (yiq >= 128) ? '#181920' : '#F7F8FA';
};

