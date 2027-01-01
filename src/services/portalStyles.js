export const portalStyles = [
  '/assets/website-assets/css/style.css',
  '/assets/css/style.css',
  '/assets/css/skin_color.css',
  '/assets/icons/themify-icons/themify-icons.css',
  '/assets/icons/glyphicons/glyphicon.css',
  '/assets/icons/Ionicons/css/ionicons.css',
  '/assets/icons/iconsmind/style.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://fonts.googleapis.com/css?family=IBM+Plex+Sans:100,100i,200,200i,300,300i,400,400i,500,500i,600,600i,700,700i|Rubik:300,300i,400,400i,500,500i,700,700i,900,900i&display=swap'
];

const publicRoutes=new Set(['/','/pricing','/login','/register','/onboarding','/forgot-password','/reset-password','/payment-status','/admin/login','/admin/onboarding']);
export function needsPortalStyles(pathname) {
  return !publicRoutes.has(pathname.replace(/\/+$/,'')||'/');
}

// Fetched quietly while the student is still signing in, so the classroom opens at once.
export function prefetchPortalStyles(doc) {
  for(const href of portalStyles.filter(item=>item.startsWith('/'))){
    const link=doc.createElement('link');link.rel='prefetch';link.as='style';link.href=href;doc.head.appendChild(link);
  }
}

export function createPortalStyleLoader(doc) {
  let links=[],pending;
  return pathname=>{
    const needed=needsPortalStyles(pathname);
    for(const link of links)link.media=needed?'all':'not all';
    if(!needed)return Promise.resolve();
    if(!pending)pending=Promise.all(portalStyles.map(href=>new Promise(resolve=>{
      const link=doc.createElement('link');link.rel='stylesheet';link.href=href;
      const timeout=setTimeout(resolve,4000);
      const finish=()=>{clearTimeout(timeout);resolve();};
      link.onload=finish;link.onerror=finish;
      // Icons and fonts from other websites may arrive later; the page never waits for them.
      if(/^https:/.test(href))finish();
      links.push(link);
      const marker=doc.querySelector('meta[name="portal-style-slot"]');
      if(marker)marker.before(link);else doc.head.appendChild(link);
    })));
    return pending;
  };
}
