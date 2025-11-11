import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWebSocket } from '../../hooks/useWebSocket';

/**
 * WebSocket Test Component
 * Add this to your dashboard to see real-time WebSocket status
 */
export const WebSocketStatus = () => {
  const { user } = useAuth();
  const { wsConnected, wsError, orders, pincodeStatuses, reconnectAttempts } = useWebSocket();

  useEffect(() => {
    console.log('=== WEBSOCKET STATUS DEBUG ===');
    console.log('User:', user);
    console.log('User Pincodes:', user?.deliveryLocationsPincodes);
    console.log('WS Connected:', wsConnected);
    console.log('WS Error:', wsError);
    console.log('Orders Count:', orders.length);
    console.log('Pincode Statuses:', Object.fromEntries(pincodeStatuses));
    console.log('Reconnect Attempts:', reconnectAttempts);
    console.log('=============================');
  }, [user, wsConnected, wsError, orders, pincodeStatuses, reconnectAttempts]);

  return (
    <div style={{
      position: 'fixed',
      bottom: 20,
      right: 20,
      background: wsConnected ? '#10b981' : '#ef4444',
      color: 'white',
      padding: '16px',
      borderRadius: '8px',
      fontSize: '14px',
      zIndex: 9999,
      maxWidth: '300px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
        🔌 WebSocket Status
      </div>
      
      <div style={{ fontSize: '12px', opacity: 0.9 }}>
        <div>Status: {wsConnected ? '✅ Connected' : '❌ Disconnected'}</div>
        <div>Orders: {orders.length}</div>
        <div>Pincodes: {user?.deliveryLocationsPincodes?.length || 0}</div>
        {wsError && <div style={{ color: '#fee2e2', marginTop: '4px' }}>Error: {wsError}</div>}
        
        {user?.deliveryLocationsPincodes && user.deliveryLocationsPincodes.length > 0 && (
          <div style={{ marginTop: '8px', fontSize: '11px' }}>
            <div style={{ fontWeight: 'bold' }}>Subscriptions:</div>
            {user.deliveryLocationsPincodes.map((pin: number) => (
              <div key={pin}>
                {pin}: {pincodeStatuses.get(pin) ? '✅' : '❌'}
              </div>
            ))}
          </div>
        )}
        
        {reconnectAttempts > 0 && (
          <div style={{ marginTop: '4px', opacity: 0.8 }}>
            Reconnects: {reconnectAttempts}
          </div>
        )}
      </div>
    </div>
  );
};
