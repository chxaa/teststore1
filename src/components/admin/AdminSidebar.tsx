import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  Home,
  Layers,
  Filter,
  Menu as MenuIcon,
  Palette,
  MessageSquare,
  Search,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface NavItem {
  title: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: NavItem[];
}

const navigation: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
  },
  {
    title: 'Content Management',
    icon: Home,
    children: [
      { title: 'Homepage', href: '/admin/homepage', icon: Home },
      { title: 'Gender Sections', href: '/admin/gender-sections', icon: Layers },
    ],
  },
  {
    title: 'Catalog',
    icon: Package,
    children: [
      { title: 'Products', href: '/admin/products', icon: Package },
      { title: 'Categories', href: '/admin/categories', icon: Layers },
      { title: 'Filters & Attributes', href: '/admin/filters', icon: Filter },
    ],
  },
  {
    title: 'Sales',
    icon: ShoppingCart,
    children: [
      { title: 'Orders', href: '/admin/orders', icon: ShoppingCart },
      { title: 'Customers', href: '/admin/customers', icon: Users },
    ],
  },
  {
    title: 'Settings',
    icon: Settings,
    children: [
      { title: 'Navigation', href: '/admin/navigation', icon: MenuIcon },
      { title: 'Branding', href: '/admin/branding', icon: Palette },
      { title: 'SEO', href: '/admin/seo', icon: Search },
      { title: 'WhatsApp', href: '/admin/whatsapp', icon: MessageSquare },
      { title: 'Site Settings', href: '/admin/site-settings', icon: Settings },
    ],
  },
];

export default function AdminSidebar() {
  const location = useLocation();
  const [expandedSections, setExpandedSections] = useState<string[]>([
    'Content Management',
    'Catalog',
    'Sales',
    'Settings',
  ]);

  const toggleSection = (title: string) => {
    setExpandedSections((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const isActive = (href?: string) => {
    if (!href) return false;
    return location.pathname === href;
  };

  const renderNavItem = (item: NavItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedSections.includes(item.title);
    const Icon = item.icon;

    if (hasChildren) {
      return (
        <div key={item.title} className="mb-1">
          <button
            onClick={() => toggleSection(item.title)}
            className={cn(
              'w-full flex items-center justify-between px-4 py-2 text-sm font-medium rounded-lg',
              'text-gray-300 hover:bg-gray-800 hover:text-white transition-colors',
              level > 0 && 'pl-8'
            )}
          >
            <div className="flex items-center">
              <Icon className="h-5 w-5 mr-3" />
              <span>{item.title}</span>
            </div>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
          {isExpanded && (
            <div className="ml-4 mt-1 space-y-1">
              {item.children.map((child) => renderNavItem(child, level + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={item.href}
        to={item.href!}
        className={cn(
          'flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors mb-1',
          isActive(item.href)
            ? 'bg-blue-600 text-white'
            : 'text-gray-300 hover:bg-gray-800 hover:text-white',
          level > 0 && 'pl-8'
        )}
      >
        <Icon className="h-5 w-5 mr-3" />
        <span>{item.title}</span>
      </Link>
    );
  };

  return (
    <aside className="w-64 bg-gray-900 text-white h-screen fixed left-0 top-0 overflow-y-auto z-50">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <Link to="/" className="flex items-center space-x-2">
          <div className="text-2xl font-bold">MyStore.mu</div>
        </Link>
        <p className="text-xs text-gray-400 mt-1">Admin Panel</p>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-1 pb-24">
        {navigation.map((item) => renderNavItem(item))}
      </nav>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800 bg-gray-900">
        <Link to="/">
          <Button variant="outline" className="w-full" size="sm">
            View Store
          </Button>
        </Link>
      </div>
    </aside>
  );
}