// Fonts come from Google Fonts at page load (not downloaded during the build), so a slow or
// blocked fonts.googleapis.com can't fail a deploy.
const FONTS_CSS =
  'https://fonts.googleapis.com/css2' +
  '?family=Space+Grotesk:wght@400;500;600;700' +
  '&family=Manrope:wght@400;500;600;700' +
  '&family=JetBrains+Mono:wght@400;500' +
  '&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700' +
  '&display=swap';

const FONT_VARS =
  ".site-fonts{--f-display:'Space Grotesk';--f-body:'Manrope';--f-mono:'JetBrains Mono';--f-arabic:'IBM Plex Sans Arabic'}";

export const fontVars = 'site-fonts';

export function FontLinks() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href={FONTS_CSS} />
      <style>{FONT_VARS}</style>
    </>
  );
}
