import {
  Home,
  Package,
  ChefHat,
  BarChart2,
  User,
  Settings,
  LogOut,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Dock, DockIcon, DockItem, DockLabel } from '@/components/ui/dock';
import { useAuth } from '@/context/AuthContext';

const navigationData = [
  {
    title: 'Dashboard',
    icon: (
      <Home className='h-full w-full text-neutral-600 dark:text-neutral-300' />
    ),
    href: '/dashboard',
  },
  {
    title: 'Live Jobs',
    icon: (
      <Package className='h-full w-full text-orange-600 dark:text-orange-400' />
    ),
    href: '/dashboard/order',
  },
  {
    title: 'Assigned',
    icon: (
      <ChefHat className='h-full w-full text-neutral-600 dark:text-neutral-300' />
    ),
    href: '/dashboard/assigned',
  },
  {
    title: 'Analytics',
    icon: (
      <BarChart2 className='h-full w-full text-neutral-600 dark:text-neutral-300' />
    ),
    href: '/dashboard/analytics',
  },
  {
    title: 'Profile',
    icon: (
      <User className='h-full w-full text-neutral-600 dark:text-neutral-300' />
    ),
    href: '/dashboard/profile',
  },
  {
    title: 'Settings',
    icon: (
      <Settings className='h-full w-full text-neutral-600 dark:text-neutral-300' />
    ),
    href: '/dashboard/settings',
  },
];

export function DeliveryPartnerDock() {
  const { logout } = useAuth();

  return (
    <div className='fixed bottom-2 left-1/2 max-w-full -translate-x-1/2 z-50'>
      <Dock 
        className='items-end pb-3'
        magnification={60}  // Smaller for mobile
        distance={120}      // Reduced distance for mobile
        panelHeight={56}    // Smaller panel height for mobile
      >
        {navigationData.map((item, idx) => (
          <Link key={idx} to={item.href}>
            <DockItem className='aspect-square rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-neutral-800 dark:to-neutral-900 shadow-md hover:shadow-lg transition-shadow'>
              <DockLabel>{item.title}</DockLabel>
              <DockIcon>{item.icon}</DockIcon>
            </DockItem>
          </Link>
        ))}
        
        {/* Logout button */}
        <button onClick={() => logout()}>
          <DockItem className='aspect-square rounded-full bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900 dark:to-red-950 shadow-md hover:shadow-lg transition-shadow'>
            <DockLabel>Logout</DockLabel>
            <DockIcon>
              <LogOut className='h-full w-full text-red-600 dark:text-red-400' />
            </DockIcon>
          </DockItem>
        </button>
      </Dock>
    </div>
  );
}

// Mobile-only dock (shown only on small screens)
export function MobileDeliveryPartnerDock() {
  const { logout } = useAuth();

  return (
    <div className='md:hidden fixed bottom-2 left-1/2 max-w-full -translate-x-1/2 z-50 px-2'>
      <Dock 
        className='items-end pb-2'
        magnification={50}  // Even smaller for mobile
        distance={100}      // Tighter spacing for mobile
        panelHeight={48}    // Compact panel height
      >
        {navigationData.slice(0, 5).map((item, idx) => (
          <Link key={idx} to={item.href}>
            <DockItem className='aspect-square rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-neutral-800 dark:to-neutral-900 shadow-md'>
              <DockLabel>{item.title}</DockLabel>
              <DockIcon>{item.icon}</DockIcon>
            </DockItem>
          </Link>
        ))}
      </Dock>
    </div>
  );
}

// Desktop dock (hidden on mobile)
export function DesktopDeliveryPartnerDock() {
  const { logout } = useAuth();

  return (
    <div className='hidden md:block fixed bottom-4 left-1/2 max-w-full -translate-x-1/2 z-50'>
      <Dock 
        className='items-end pb-3'
        magnification={80}  // Larger magnification for desktop
        distance={150}      // More distance for desktop
        panelHeight={64}    // Standard height
      >
        {navigationData.map((item, idx) => (
          <Link key={idx} to={item.href}>
            <DockItem className='aspect-square rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-neutral-800 dark:to-neutral-900 shadow-lg hover:shadow-xl transition-shadow'>
              <DockLabel>{item.title}</DockLabel>
              <DockIcon>{item.icon}</DockIcon>
            </DockItem>
          </Link>
        ))}
        
        <button onClick={() => logout()}>
          <DockItem className='aspect-square rounded-full bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900 dark:to-red-950 shadow-lg hover:shadow-xl transition-shadow'>
            <DockLabel>Logout</DockLabel>
            <DockIcon>
              <LogOut className='h-full w-full text-red-600 dark:text-red-400' />
            </DockIcon>
          </DockItem>
        </button>
      </Dock>
    </div>
  );
}
