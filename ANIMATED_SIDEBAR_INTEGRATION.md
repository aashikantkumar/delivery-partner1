# Animated Sidebar Component - Integration Guide

## ✅ Project Status Check

Your project **ALREADY HAS** all required dependencies and configurations:

✅ **shadcn/ui** - Fully configured with components in `/src/components/ui/`  
✅ **Tailwind CSS** - v4.1.14 installed and working  
✅ **TypeScript** - Configured with path aliases (`@/` → `./src/`)  
✅ **framer-motion** - v12.23.24 installed  
✅ **lucide-react** - v0.545.0 installed  
✅ **React Router** - v7.9.4 (for navigation)  
✅ **cn utility** - Available at `/src/lib/utils.ts`

**No additional setup required!** 🎉

---

## 📁 Files Created

### 1. **Animated Sidebar Component**
**Location:** `/src/components/ui/animated-sidebar.tsx`

This is the reusable animated sidebar component adapted from Next.js to React Router.

**Key Changes from Original:**
- ✅ Replaced Next.js `Link` with React Router's `Link` (imported as `RouterLink`)
- ✅ Changed `LinkProps` to `RouterLinkProps`
- ✅ Renamed main export to `AnimatedSidebar` (to avoid conflict with existing `Sidebar`)
- ✅ Removed `"use client"` directive (React Router doesn't use it)

**Exports:**
- `AnimatedSidebar` - Main sidebar wrapper with context
- `SidebarBody` - Container for desktop and mobile sidebars
- `DesktopSidebar` - Desktop version with hover expand/collapse
- `MobileSidebar` - Mobile version with slide-in menu
- `SidebarLink` - Animated navigation link component
- `useSidebar` - Hook to access sidebar state

### 2. **Demo Component**
**Location:** `/src/components/layout/AnimatedSidebarDemo.tsx`

Example implementation customized for your delivery partner dashboard.

**Features:**
- 🎯 RozoMeal Delivery branding
- 📦 Delivery partner navigation links
- 🎨 Orange gradient logo
- 🌙 Dark mode support
- 📱 Responsive design

---

## 🚀 How to Use

### Option A: Quick Demo (Test the Component)

Add a route to test the animated sidebar:

```tsx
// In your router configuration (src/router/AppRouter.tsx)
import { DeliveryPartnerSidebar } from '@/components/layout/AnimatedSidebarDemo';

// Add route:
<Route path="/demo/sidebar" element={<DeliveryPartnerSidebar />} />
```

Then navigate to `/demo/sidebar` to see it in action!

### Option B: Replace Existing Sidebar

To replace your current sidebar (`src/components/layout/Sidebar.tsx`) with the animated version:

1. **Update your dashboard layout:**

```tsx
// Example: src/pages/dashboard/DashboardLayout.tsx or wherever your layout is
import { AnimatedSidebar, SidebarBody, SidebarLink } from '@/components/ui/animated-sidebar';
import { useState } from 'react';
import { 
  Home, 
  Package, 
  ChefHat, 
  BarChart2, 
  User, 
  Settings,
  LogOut 
} from 'lucide-react';

export function DashboardLayout({ children }) {
  const [open, setOpen] = useState(false);
  
  const navigation = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <Home className="h-5 w-5" />
    },
    {
      label: "Live Jobs",
      href: "/dashboard/order",
      icon: <Package className="h-5 w-5" />
    },
    {
      label: "Assigned",
      href: "/dashboard/assigned",
      icon: <ChefHat className="h-5 w-5" />
    },
    {
      label: "Analytics",
      href: "/dashboard/analytics",
      icon: <BarChart2 className="h-5 w-5" />
    },
    {
      label: "Profile",
      href: "/dashboard/profile",
      icon: <User className="h-5 w-5" />
    },
    {
      label: "Settings",
      href: "/dashboard/settings",
      icon: <Settings className="h-5 w-5" />
    },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      <AnimatedSidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {/* Your logo component here */}
            <div className="mt-8 flex flex-col gap-2">
              {navigation.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>
          
          {/* Bottom section - logout button */}
          <div>
            <SidebarLink
              link={{
                label: "Logout",
                href: "/logout",
                icon: <LogOut className="h-5 w-5 text-red-600" />
              }}
            />
          </div>
        </SidebarBody>
      </AnimatedSidebar>
      
      {/* Main content area */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
```

---

## 🎨 Customization Guide

### 1. Change Sidebar Width

```tsx
<DesktopSidebar 
  className="w-[250px]" // Collapsed width stays at 60px
/>
```

Or modify the component directly:
```tsx
// In animated-sidebar.tsx, line ~92
animate={{
  width: animate ? (open ? "250px" : "60px") : "250px",
}}
```

### 2. Change Colors

```tsx
<DesktopSidebar 
  className="bg-orange-50 dark:bg-orange-950" // Custom background
/>
```

### 3. Disable Animation

```tsx
<AnimatedSidebar open={open} setOpen={setOpen} animate={false}>
  {/* Sidebar stays expanded */}
</AnimatedSidebar>
```

### 4. Change Hover Behavior

```tsx
// In animated-sidebar.tsx, modify DesktopSidebar
onMouseEnter={() => setOpen(true)}  // Remove this line to disable auto-expand
onMouseLeave={() => setOpen(false)} // Remove this line to disable auto-collapse
```

### 5. Add User Avatar at Bottom

```tsx
<div>
  <SidebarLink
    link={{
      label: user?.name || "User",
      href: "/dashboard/profile",
      icon: (
        <img
          src={user?.avatar || "https://via.placeholder.com/40"}
          className="h-7 w-7 flex-shrink-0 rounded-full"
          alt="User Avatar"
        />
      ),
    }}
  />
</div>
```

### 6. Add Active Link Highlighting

```tsx
import { useLocation } from 'react-router-dom';

export const SidebarLink = ({ link, className }) => {
  const location = useLocation();
  const isActive = location.pathname === link.href;
  
  return (
    <RouterLink
      to={link.href}
      className={cn(
        "flex items-center justify-start gap-2 group/sidebar py-2",
        isActive && "bg-orange-100 dark:bg-orange-900/30 rounded-md px-2",
        className
      )}
    >
      {/* ... */}
    </RouterLink>
  );
};
```

---

## 📱 Responsive Behavior

### Desktop (md and up)
- Sidebar collapses to 60px width (icons only)
- Expands to 300px on hover
- Smooth animation with framer-motion

### Mobile (below md)
- Hamburger menu button in header
- Full-screen slide-in sidebar
- Closes with X button or by clicking outside

---

## 🎯 Integration with Existing Features

### With WebSocket Connection Status

```tsx
import { useOrderWebSocket } from '@/context/OrderContext';

<SidebarLink
  link={{
    label: wsConnected ? "Connected" : "Disconnected",
    href: "/dashboard/order",
    icon: (
      <div className="relative">
        <Package className="h-5 w-5" />
        <span className={cn(
          "absolute -top-1 -right-1 h-2 w-2 rounded-full",
          wsConnected ? "bg-green-500" : "bg-red-500"
        )} />
      </div>
    ),
  }}
/>
```

### With Order Count Badge

```tsx
const { state } = useOrderContext();
const pendingCount = state.orders.filter(o => o.status === 0).length;

<SidebarLink
  link={{
    label: `Live Jobs ${pendingCount > 0 ? `(${pendingCount})` : ''}`,
    href: "/dashboard/order",
    icon: <Package className="h-5 w-5" />
  }}
/>
```

### With AuthContext Logout

```tsx
import { useAuth } from '@/context/AuthContext';

function SidebarWithAuth() {
  const { logout } = useAuth();
  
  return (
    <SidebarLink
      link={{
        label: "Logout",
        href: "#",
        icon: <LogOut className="h-5 w-5 text-red-600" />
      }}
      onClick={(e) => {
        e.preventDefault();
        logout();
      }}
    />
  );
}
```

---

## 🔧 Component API Reference

### AnimatedSidebar

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | - | Sidebar content |
| `open` | `boolean` | `false` | Control open state externally |
| `setOpen` | `Dispatch<SetStateAction<boolean>>` | - | State setter for external control |
| `animate` | `boolean` | `true` | Enable/disable animations |

### SidebarBody

| Prop | Type | Description |
|------|------|-------------|
| `className` | `string` | Additional CSS classes |
| All motion.div props | - | Supports framer-motion props |

### SidebarLink

| Prop | Type | Description |
|------|------|-------------|
| `link` | `Links` | Link object with label, href, icon |
| `className` | `string` | Additional CSS classes |
| All React Router Link props | - | Supports to, state, etc. |

### Links Interface

```typescript
interface Links {
  label: string;      // Display text
  href: string;       // Route path
  icon: ReactNode;    // Icon component
}
```

---

## 🐛 Troubleshooting

### Issue: Sidebar doesn't animate

**Solution:** Ensure framer-motion is installed:
```bash
npm install framer-motion
```

### Issue: Icons not showing

**Solution:** Ensure lucide-react is installed:
```bash
npm install lucide-react
```

### Issue: Path alias not working

**Solution:** Verify `vite.config.ts`:
```typescript
resolve: {
  alias: {
    "@": path.resolve(__dirname, "./src"),
  },
}
```

### Issue: Sidebar overlaps content on mobile

**Solution:** Adjust z-index in `animated-sidebar.tsx`:
```tsx
className="fixed h-full w-full inset-0 bg-white dark:bg-neutral-900 p-10 z-[100]"
```

### Issue: TypeScript errors with Link component

**Solution:** The component uses React Router v7. Ensure types are installed:
```bash
npm install --save-dev @types/react-router-dom
```

---

## 🎨 Styling Tips

### Custom Gradient Background

```tsx
<DesktopSidebar 
  className="bg-gradient-to-b from-orange-50 to-orange-100 dark:from-neutral-900 dark:to-neutral-800"
/>
```

### Glass Morphism Effect

```tsx
<DesktopSidebar 
  className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-lg border-r border-neutral-200 dark:border-neutral-800"
/>
```

### Shadow and Border

```tsx
<DesktopSidebar 
  className="shadow-xl border-r-2 border-orange-500"
/>
```

---

## 📊 Performance Considerations

1. **Memoization:** Consider wrapping navigation links in `useMemo`:
```tsx
const links = useMemo(() => [
  { label: "Dashboard", href: "/dashboard", icon: <Home /> },
  // ...
], []);
```

2. **Lazy Loading:** Icons load on-demand from lucide-react (tree-shakeable)

3. **Animation Performance:** framer-motion uses GPU acceleration for smooth 60fps animations

---

## 🔄 Migration Path from Old Sidebar

1. **Keep both sidebars** initially for comparison
2. **Test animated sidebar** on a demo route
3. **Update one route at a time** to use new sidebar
4. **Remove old sidebar** once fully migrated

---

## 📚 Related Documentation

- [LIVE_JOBS_DASHBOARD_ANALYSIS.md](./LIVE_JOBS_DASHBOARD_ANALYSIS.md) - Dashboard feature overview
- [WEBSOCKET_DISCONNECT_FIX.md](./WEBSOCKET_DISCONNECT_FIX.md) - WebSocket integration
- [framer-motion docs](https://www.framer.com/motion/) - Animation library
- [shadcn/ui](https://ui.shadcn.com/) - Component library

---

## ✅ Testing Checklist

- [ ] Sidebar expands on hover (desktop)
- [ ] Sidebar collapses when mouse leaves (desktop)
- [ ] Mobile menu opens with hamburger button
- [ ] Mobile menu closes with X button
- [ ] Navigation links work correctly
- [ ] Active link highlighting works (if implemented)
- [ ] Dark mode works properly
- [ ] Responsive breakpoints work (md: 768px)
- [ ] Animations are smooth (60fps)
- [ ] Icons display correctly
- [ ] Logo displays correctly (expanded and collapsed)

---

## 🚀 Next Steps

1. **Run the dev server:**
   ```bash
   npm run dev
   ```

2. **Test the demo component:**
   - Navigate to `/demo/sidebar` (if route added)
   - Or view `AnimatedSidebarDemo.tsx` directly

3. **Integrate into your dashboard:**
   - Replace existing sidebar imports
   - Update layout components
   - Test all navigation flows

4. **Customize to match your brand:**
   - Update colors to RozoMeal orange
   - Add company logo
   - Adjust spacing and sizing

5. **Add advanced features:**
   - Active link highlighting
   - Badge counts for orders
   - WebSocket connection status
   - User profile section

---

**Status:** ✅ READY TO USE  
**Dependencies:** ✅ ALL INSTALLED  
**Configuration:** ✅ COMPLETE  
**Compatibility:** ✅ React Router v7 + Vite + TypeScript

Enjoy your new animated sidebar! 🎉
