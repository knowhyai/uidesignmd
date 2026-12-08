export const SITE_URL = 'https://uidesignmd.com';
export const SITE_NAME = 'UIDesignMD';
export const SUPPORT_EMAIL = 'support@uidesignmd.com';
export const PRO_PRICE = '$12';
export const SUPPORT_SLA = 'two business days';

export const systemsLink = { label: 'Systems', href: '/design-md/' };
export const proLink = { label: 'Pro', href: '/pro/' };
const guides = { label: '156 Guides', href: '/guides/' };
const icons = { label: '22,461 Icons', href: '/icons/' };
const motion = { label: 'Motion Lab', href: '/motion-lab/' };
const scroll = { label: 'Scroll Lab', href: '/scroll-lab/' };
const vfx = { label: 'VFX Controls', href: '/vfx-controls/' };
const antiSlop = { label: 'Anti-Slop', href: '/anti-slop/' };
const skills = { label: 'Agent Skills', href: '/skills/' };
const mcp = { label: 'MCP Server v4.0', href: '/mcp/' };
const resources = { label: 'Resources', href: '/resources/' };
const themeStudio = { label: 'Theme Studio', href: '/theme-studio/' };

export const navigationGroups = [
  { id: 'labs', label: 'Labs', links: [motion, scroll, vfx, themeStudio] },
  { id: 'library', label: 'Library', links: [guides, icons, antiSlop, resources] },
  { id: 'ai-tools', label: 'AI Tools', links: [mcp, skills] },
];

export const navigation = [systemsLink, guides, icons, motion, scroll, vfx, antiSlop, skills, mcp, proLink];

export const legalNavigation = [
  resources,
  { label: 'Pricing', href: '/pricing/' },
  { label: 'About', href: '/about/' },
  { label: 'Terms', href: '/terms/' },
  { label: 'Privacy', href: '/privacy/' },
  { label: 'Refunds', href: '/refund/' },
  { label: 'Contact', href: '/contact/' },
];
