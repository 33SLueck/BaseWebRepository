export interface NavItem {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: NavItem[];
}

export const navigationConfig = {
  business: {
    navItems: [
      { label: 'Home', href: '/' },
      { label: 'Services', href: '/services' },
      { label: 'About', href: '/about' },
      { label: 'Blog', href: '/blog' },
      { label: 'Contact', href: '/contact' },
    ],
    footerColumns: [
      {
        title: 'Services',
        links: [
          { label: 'Consulting', href: '/services' },
          { label: 'Development', href: '/services' },
          { label: 'Design', href: '/services' },
        ],
      },
      {
        title: 'Company',
        links: [
          { label: 'About Us', href: '/about' },
          { label: 'Blog', href: '/blog' },
          { label: 'Contact', href: '/contact' },
        ],
      },
    ],
  },
  shop: {
    navItems: [
      { label: 'Catalog', href: '#catalog' },
      { label: 'Checkout', href: '/checkout' },
    ],
    footerColumns: [
      {
        title: 'Products',
        links: [
          { label: 'All Starters', href: '#catalog' },
          { label: 'Checkout', href: '/checkout' },
        ],
      },
      {
        title: 'Monorepo',
        links: [
          { label: 'Business App', href: 'http://localhost:3001' },
          { label: 'Portfolio App', href: 'http://localhost:3003' },
        ],
      },
    ],
  },
  portfolio: {
    navItems: [
      { label: 'Works', href: '#work' },
      { label: 'About', href: '#about' },
      { label: 'Contact', href: '#contact' },
    ],
    footerColumns: [
      {
        title: 'Navigation',
        links: [
          { label: 'Works', href: '#work' },
          { label: 'About', href: '#about' },
          { label: 'Contact', href: '#contact' },
        ],
      },
      {
        title: 'Socials',
        links: [
          { label: 'GitHub', href: 'https://github.com' },
          { label: 'LinkedIn', href: 'https://linkedin.com' },
          { label: 'Twitter', href: 'https://twitter.com' },
        ],
      },
    ],
  },
};
