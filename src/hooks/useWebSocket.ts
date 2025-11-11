import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import * as WebSocketService from '../services/webSocket';
import type { Order } from '../types/order';

export const useWebSocket = () => {
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [pincodeStatuses, setPincodeStatuses] = useState<Map<number, boolean>>(new Map());
  const { user } = useAuth();
  const previousPincodesRef = useRef<number[]>([]);
  
  // Get pincodes array from user (deliveryLocationsPincodes)
  // Memoize to prevent unnecessary re-renders
  const pincodes = useMemo(() => user?.deliveryLocationsPincodes || [], [user?.deliveryLocationsPincodes]);
  
  // Initialize WebSocket connection for all pincodes
  const initializeWebSocket = useCallback(() => {
    if (!pincodes || pincodes.length === 0) {
      console.warn('⚠️ Cannot connect to WebSocket: No pincodes available');
      return;
    }
    
    setReconnectAttempts(prev => prev + 1);
    
    console.log('🔌 Connecting WebSocket for pincodes:', pincodes);
    
    // Connect to WebSocket with multiple pincodes
    WebSocketService.connectWebSocketMultiPincode(pincodes, {
      onConnect: () => {
        setConnected(true);
        setError(null);
        // Mark all pincodes as connected
        const statusMap = new Map<number, boolean>();
        pincodes.forEach(pin => statusMap.set(pin, true));
        setPincodeStatuses(statusMap);
      },
      onDisconnect: () => {
        setConnected(false);
        // Mark all pincodes as disconnected
        const statusMap = new Map<number, boolean>();
        pincodes.forEach(pin => statusMap.set(pin, false));
        setPincodeStatuses(statusMap);
      },
      onOrderReceived: (newOrders, pincode) => {
        console.log(`📦 Orders received for pincode ${pincode}:`, newOrders.length, 'order(s)');
        
        if (Array.isArray(newOrders) && newOrders.length > 0) {
          setOrders(prevOrders => {
            // Merge new orders with existing ones, avoiding duplicates by orderId
            const mergedOrders = [...prevOrders];
            let addedCount = 0;
            
            newOrders.forEach(newOrder => {
              const orderExists = mergedOrders.some(order => order.orderId === newOrder.orderId);
              if (!orderExists) {
                mergedOrders.unshift(newOrder); // Add to beginning
                addedCount++;
                console.log(`✅ Added new order from pincode ${pincode}:`, newOrder.orderId);
              } else {
                console.log(`ℹ️ Order already exists (from another pincode), skipping:`, newOrder.orderId);
              }
            });
            
            console.log(`📊 Total orders in state: ${mergedOrders.length} (added ${addedCount} new from pincode ${pincode})`);
            return mergedOrders;
          });
        } else {
          console.warn('⚠️ Invalid orders received for pincode', pincode, ':', newOrders);
        }
      },
      onStatusUpdate: (statusUpdate) => {
        console.log('🔄 Status update received:', statusUpdate);
        // Handle status updates here
      },
      onError: (err, pincode) => {
        console.error(`❌ WebSocket error for pincode ${pincode}:`, err);
        setError(err);
        // Mark specific pincode as disconnected
        setPincodeStatuses(prev => {
          const updated = new Map(prev);
          if (pincode) updated.set(pincode, false);
          return updated;
        });
      }
    })
    .catch(err => {
      console.error('❌ Failed to connect to WebSocket:', err);
      setError(err.message);
    });
  }, [pincodes]);
  
  // Connect to WebSocket when component mounts or pincodes change
  useEffect(() => {
    // Skip if no pincodes available
    if (pincodes.length === 0) {
      console.warn('⚠️ No pincodes available, skipping WebSocket connection');
      return;
    }

    // Check if pincodes have changed
    const pincodesChanged = 
      previousPincodesRef.current.length !== pincodes.length ||
      previousPincodesRef.current.some((pin, idx) => pin !== pincodes[idx]);
    
    // Check if WebSocket is already connected
    const isConnected = WebSocketService.isWebSocketConnected();
    
    if (pincodesChanged) {
      console.log('🔄 Pincodes changed, updating subscriptions');
      console.log('   Old:', previousPincodesRef.current);
      console.log('   New:', pincodes);
      
      if (isConnected) {
        // WebSocket already connected - just update subscriptions (NO DISCONNECT!)
        console.log('✅ WebSocket connected - updating subscriptions only');
        WebSocketService.updatePincodeSubscriptions(pincodes);
        
        // Update UI state to reflect connected status
        setConnected(true);
        
        // Update pincode statuses
        const statusMap = new Map<number, boolean>();
        pincodes.forEach(pin => statusMap.set(pin, true));
        setPincodeStatuses(statusMap);
      } else {
        // Not connected yet - connect with new pincodes
        console.log('🔌 WebSocket not connected - initializing connection');
        initializeWebSocket();
      }
      
      // Update reference
      previousPincodesRef.current = [...pincodes];
    } else if (previousPincodesRef.current.length === 0 && !isConnected) {
      // Initial connection - first time
      console.log('🔌 Initial WebSocket connection for pincodes:', pincodes);
      initializeWebSocket();
      previousPincodesRef.current = [...pincodes];
    } else {
      console.log('ℹ️ Pincodes unchanged and WebSocket already connected - no action needed');
    }
    
    // Cleanup: disconnect when component unmounts
    return () => {
      console.log('🧹 Component unmounting - disconnecting WebSocket');
      WebSocketService.disconnectWebSocket();
    };
  }, [pincodes]); // ✅ ONLY pincodes in dependencies - removed 'connected' to prevent loop
  
    
  // Manually refresh WebSocket connection
  const refreshWebSocket = useCallback(() => {
    WebSocketService.disconnectWebSocket();
    initializeWebSocket();
  }, [initializeWebSocket]);
  
  // Remove order from WebSocket state (after acceptance)
  const removeOrder = useCallback((orderId: string) => {
    console.log('🗑️ Removing order from WebSocket state:', orderId);
    setOrders(prevOrders => {
      const filteredOrders = prevOrders.filter(order => order.orderId !== orderId);
      console.log(`✅ Order removed. Before: ${prevOrders.length}, After: ${filteredOrders.length}`);
      return filteredOrders;
    });
  }, []);
  
  // ✅ WebSocket is for receiving orders from multiple pincodes and managing their state
  // ❌ Accept order via orderService.acceptOrder() (HTTP)
  // ❌ Update status via orderService.updateOrderStatus() (HTTP)
  
  return {
    wsConnected: connected,
    wsError: error,
    reconnectAttempts,
    orders,
    refreshWebSocket,
    removeOrder,  // ✅ Export removeOrder function
    pincodeStatuses  // ✅ Export connection status per pincode
  };
};
