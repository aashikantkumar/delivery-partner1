# 📱 Dock Component - Quick Reference & Visual Guide

## ⚡ Quick Start

### 1. Import the Dock
```tsx
import { DeliveryPartnerDock } from '@/components/layout/DeliveryPartnerDock';
```

### 2. Add to Your Layout
```tsx
<div className="relative min-h-screen pb-20">
  {/* Your content */}
  <DeliveryPartnerDock />
</div>
```

### 3. Done! 🎉

---

## 📊 Configuration Comparison

### Mobile vs Desktop Settings

| Feature | Mobile (< 768px) | Desktop (≥ 768px) |
|---------|-----------------|-------------------|
| **Magnification** | 50-60px | 80px |
| **Panel Height** | 48-56px | 64px |
| **Distance** | 100-120px | 150px |
| **Bottom Margin** | 8px (0.5rem) | 16px (1rem) |
| **Icon Gap** | 8-12px (gap-2/3) | 16px (gap-4) |
| **Items Shown** | 5-7 | All (6-8) |
| **Z-Index** | 50 | 50 |

### Three Dock Variants

#### 1. **DeliveryPartnerDock** (Unified - Recommended ✅)
```tsx
<DeliveryPartnerDock />
```
- ✅ Single component
- ✅ Auto-adapts to screen size
- ✅ Same API for mobile and desktop
- ✅ Easier to maintain

**Settings:**
```tsx
magnification={60}  // Mobile-optimized
distance={120}
panelHeight={56}
```

#### 2. **MobileDeliveryPartnerDock** (Mobile-Only)
```tsx
<MobileDeliveryPartnerDock />
```
- ✅ Shows only on screens < 768px
- ✅ Ultra-compact (48px height)
- ✅ 5 essential items only
- ✅ Hidden on desktop (`md:hidden`)

**Settings:**
```tsx
magnification={50}  // Smallest
distance={100}
panelHeight={48}
```

#### 3. **DesktopDeliveryPartnerDock** (Desktop-Only)
```tsx
<DesktopDeliveryPartnerDock />
```
- ✅ Shows only on screens ≥ 768px
- ✅ Full-size (64px height)
- ✅ All items + logout
- ✅ Hidden on mobile (`hidden md:block`)

**Settings:**
```tsx
magnification={80}  // Largest
distance={150}
panelHeight={64}
```

---

## 🎨 Visual Size Comparison

### Icon Sizes at Different States

```
Mobile (base → hover):
●●●●● → ●●●●●●●
40px     50-60px

Desktop (base → hover):
●●●● → ●●●●●●●●●●
40px     80px
```

### Panel Heights

```
Mobile:   |--------| 48px
          |--------|

Tablet:   |--------| 56px
          |--------|

Desktop:  |----------| 64px
          |----------|
```

---

## 🎯 Which Variant to Use?

### Use **DeliveryPartnerDock** (Unified) when:
- ✅ You want a single component
- ✅ Settings work well for both mobile and desktop
- ✅ You prefer simplicity
- ✅ You don't need drastically different layouts

### Use **Separate Mobile/Desktop Docks** when:
- ✅ You need very different item counts
- ✅ You want different layouts (e.g., vertical on mobile)
- ✅ You need platform-specific features
- ✅ You want maximum control over each experience

### Example: Separate Docks
```tsx
<div>
  {/* Mobile: 5 items, compact */}
  <MobileDeliveryPartnerDock />
  
  {/* Desktop: All items, spacious */}
  <DesktopDeliveryPartnerDock />
</div>
```

---

## 📏 Responsive Breakpoints

```tsx
// Tailwind breakpoints
sm: 640px   // Small phone → Large phone
md: 768px   // Tablet → Desktop (DOCK SWITCHES HERE)
lg: 1024px  // Desktop
xl: 1280px  // Large desktop
```

**Dock behavior:**
- **< 768px:** Mobile dock (compact)
- **≥ 768px:** Desktop dock (full-size)

---

## 🎨 Customization Examples

### 1. Extra Compact Mobile
```tsx
<Dock 
  magnification={45}
  panelHeight={44}
  distance={90}
  className='gap-1'
/>
```

### 2. Large Desktop
```tsx
<Dock 
  magnification={100}
  panelHeight={72}
  distance={180}
  className='gap-6'
/>
```

### 3. Minimal Animation
```tsx
<Dock 
  spring={{ mass: 0.2, stiffness: 100, damping: 20 }}
  magnification={55}
/>
```

### 4. Bouncy Animation
```tsx
<Dock 
  spring={{ mass: 0.05, stiffness: 250, damping: 8 }}
  magnification={70}
/>
```

---

## 🔧 Common Modifications

### Add Order Count Badge

```tsx
const { state } = useOrderContext();
const count = state.orders.filter(o => o.status === 0).length;

<Link to="/dashboard/order">
  <DockItem className='relative'>
    {count > 0 && (
      <span className='absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold'>
        {count}
      </span>
    )}
    <DockLabel>Live Jobs</DockLabel>
    <DockIcon><Package /></DockIcon>
  </DockItem>
</Link>
```

### Add Active State Highlight

```tsx
const location = useLocation();
const isActive = location.pathname === item.href;

<DockItem className={cn(
  'aspect-square rounded-full',
  isActive 
    ? 'bg-gradient-to-br from-orange-400 to-orange-600'
    : 'bg-gradient-to-br from-gray-100 to-gray-200'
)}>
```

### Add WebSocket Status

```tsx
const { wsConnected } = useOrderWebSocket();

<DockItem className='relative'>
  <div className={cn(
    'absolute top-0 right-0 h-2 w-2 rounded-full',
    wsConnected ? 'bg-green-500' : 'bg-red-500'
  )} />
  <DockLabel>Live Jobs</DockLabel>
  <DockIcon><Package /></DockIcon>
</DockItem>
```

---

## 📱 Mobile-Specific Tips

### 1. Touch Target Size
Minimum: 44x44px (iOS/Android guideline)

```tsx
// Dock maintains this automatically
widthTransform: [40, magnification, 40]
// Base 40px is just below minimum
// Use 44px for better accessibility:
widthTransform: [44, magnification, 44]
```

### 2. Thumb Zones
Place most-used items in center (easiest thumb reach):

```
[Hard] [Medium] [EASY] [EASY] [Medium] [Hard]
  ●       ●       ●      ●       ●       ●
Left                         Right
```

**Recommended order:**
1. Dashboard (center-left)
2. **Live Jobs (center)** ← Most important
3. Assigned (center-right)
4. Profile (right)
5. Settings (far right)

### 3. Horizontal Scroll
If items overflow, dock scrolls horizontally:

```tsx
<motion.div
  className='overflow-x-auto'
  style={{ scrollbarWidth: 'none' }}
>
```

### 4. Bottom Safe Area
For phones with notches/rounded corners:

```tsx
<div className='pb-safe'>
  <DeliveryPartnerDock />
</div>

// Or use env() for precise control:
style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
```

---

## 🎨 Color Schemes

### Default (Neutral)
```tsx
className='bg-gray-50 dark:bg-neutral-900'
// Icons: text-neutral-600 dark:text-neutral-300
```

### Orange Theme (Brand)
```tsx
className='bg-orange-50 dark:bg-orange-950'
// Icons: text-orange-600 dark:text-orange-400
```

### Gradient Background
```tsx
className='bg-gradient-to-r from-orange-100 via-white to-orange-100 dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900'
```

### Glass Morphism
```tsx
className='bg-white/80 dark:bg-neutral-900/80 backdrop-blur-lg border border-white/20'
```

---

## ⚡ Performance Tips

### 1. Memoize Navigation Data
```tsx
const navigationData = useMemo(() => [
  { title: 'Dashboard', icon: <Home />, href: '/dashboard' },
  // ...
], []);
```

### 2. Lazy Load Icons
```tsx
import dynamic from 'next/dynamic';

const Package = dynamic(() => import('lucide-react/dist/esm/icons/package'));
```

### 3. Reduce Spring Calculations
```tsx
// Lighter spring = faster calculations
spring={{ mass: 0.05, stiffness: 150, damping: 10 }}
```

### 4. Limit Item Count
- Mobile: Max 7 items
- Desktop: Max 10 items

---

## 🐛 Common Issues & Fixes

### Issue: Dock overlaps content
```tsx
// Add padding to main content
<main className='pb-24 md:pb-28'>
```

### Issue: Icons too small
```tsx
// Increase magnification
<Dock magnification={70} />
```

### Issue: Too bouncy
```tsx
// Increase damping
<Dock spring={{ damping: 20 }} />
```

### Issue: Not responsive
```tsx
// Ensure parent has proper width
<div className='w-full max-w-screen-xl mx-auto'>
  <DeliveryPartnerDock />
</div>
```

---

## 📊 Size Reference Table

| Magnification | Icon Size | Use Case |
|---------------|-----------|----------|
| 40px | Base | Too small (not recommended) |
| 50px | Small | Mobile - compact |
| 60px | Medium | Mobile - comfortable |
| 70px | Large | Tablet |
| 80px | XL | Desktop |
| 100px | XXL | Large screens |

| Panel Height | Use Case |
|--------------|----------|
| 40px | Too small |
| 48px | Mobile - ultra compact |
| 56px | Mobile - comfortable |
| 64px | Desktop - standard |
| 72px | Desktop - spacious |

---

## 🎯 Recommended Configurations

### For Phone Apps
```tsx
<Dock 
  magnification={55}
  panelHeight={52}
  distance={110}
  className='gap-2'
/>
```

### For Tablet Apps
```tsx
<Dock 
  magnification={65}
  panelHeight={60}
  distance={130}
  className='gap-3'
/>
```

### For Desktop Apps
```tsx
<Dock 
  magnification={80}
  panelHeight={64}
  distance={150}
  className='gap-4'
/>
```

### For PWA (All Devices)
```tsx
<Dock 
  magnification={60}
  panelHeight={56}
  distance={120}
  className='gap-3'
/>
```

---

## ✅ Integration Checklist

- [ ] Dock component created in `src/components/ui/dock.tsx`
- [ ] Delivery partner variant created
- [ ] Demo page created and tested
- [ ] Route added to router
- [ ] Tested on mobile device/emulator
- [ ] Tested on desktop browser
- [ ] Icons display correctly
- [ ] Navigation works
- [ ] Magnification effect works
- [ ] Labels appear on hover
- [ ] Dark mode works
- [ ] Touch targets are adequate (44x44px+)
- [ ] No content overlap
- [ ] Responsive at all breakpoints

---

## 🚀 Quick Commands

```bash
# Test demo
npm run dev
# Navigate to: http://localhost:5174/demo/dock

# Check mobile view
# Open DevTools → Toggle device toolbar
# Select "iPhone 12" or "Pixel 5"
```

---

## 📚 Related Files

- **Core Component:** `src/components/ui/dock.tsx`
- **Delivery Variant:** `src/components/layout/DeliveryPartnerDock.tsx`
- **Demo Page:** `src/pages/demo/DockDemoPage.tsx`
- **Integration Guide:** `DOCK_INTEGRATION_GUIDE.md`
- **Similar Component:** `ANIMATED_SIDEBAR_INTEGRATION.md`

---

**Status:** ✅ READY TO USE  
**Mobile-Optimized:** ✅ YES  
**Dependencies:** ✅ ALL INSTALLED  
**Production-Ready:** ✅ YES

**Happy docking! 🎉**
