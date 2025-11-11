import { DeliveryPartnerDock, MobileDeliveryPartnerDock, DesktopDeliveryPartnerDock } from '@/components/layout/DeliveryPartnerDock';

export function DockDemoPage() {
  return (
    <div className="h-screen w-full bg-gradient-to-br from-gray-50 to-gray-100 dark:from-neutral-900 dark:to-neutral-950 flex items-center justify-center relative">
      {/* Demo content */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Delivery Partner Dock
        </h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
          Apple-style dock navigation optimized for mobile and desktop. 
          Hover over icons to see the magnification effect.
        </p>
        
        <div className="mt-8 space-y-2">
          <div className="inline-block px-4 py-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              📱 Mobile: Compact dock with 5 items
            </p>
          </div>
          <div className="inline-block px-4 py-2 bg-green-100 dark:bg-green-900 rounded-lg ml-2">
            <p className="text-sm text-green-900 dark:text-green-100">
              💻 Desktop: Full dock with all items
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="h-24 rounded-lg bg-white dark:bg-neutral-800 shadow-md animate-pulse"
            />
          ))}
        </div>
      </div>

      {/* Unified Dock - adjusts automatically based on screen size */}
      <DeliveryPartnerDock />

      {/* Alternative: Separate Mobile and Desktop Docks */}
      {/* Uncomment below and comment out DeliveryPartnerDock above to use separate docks */}
      {/* <MobileDeliveryPartnerDock /> */}
      {/* <DesktopDeliveryPartnerDock /> */}
    </div>
  );
}
