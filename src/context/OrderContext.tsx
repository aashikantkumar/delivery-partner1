import React, { createContext, useContext, useReducer, type ReactNode, useEffect, useCallback } from 'react';
import type { Order } from '../types/order';
import { useWebSocket } from '../hooks/useWebSocket';

interface OrderContextType {
  state: OrderState;
  dispatch: React.Dispatch<OrderAction>;
  addOrder: (order: Order) => void;
  updateOrder: (order: Order) => void;
  removeOrder: (orderId: string) => void;
  loadInitialOrders: (orders: Order[]) => void;
  setFilters: (filters: Partial<OrderState['filters']>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  refreshWebSocket: () => void;
  wsConnected: boolean;
  wsError: string | null;
  reconnectAttempts: number;
  pincodeStatuses: Map<number, boolean>;
  // ✅ Accept order via: orderService.acceptOrder() or useOrderAccept() hook
  // ✅ Update status via: orderService.updateOrderStatus() or useOrders() hook
}

interface OrderState {
  orders: Order[];
  selectedOrder: Order | null;
  loading: boolean;
  error: string | null;
  filters: {
    status: number | null;
    dateFrom: string | null;
    dateTo: string | null;
    searchTerm: string;
  };
}

type OrderAction =
  | { type: 'SET_ORDERS'; payload: Order[] }
  | { type: 'ADD_ORDER'; payload: Order }
  | { type: 'SET_SELECTED_ORDER'; payload: Order | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_FILTERS'; payload: Partial<OrderState['filters']> }
  | { type: 'UPDATE_ORDER'; payload: Order}
  | { type: 'REMOVE_ORDER'; payload: string }
  | { type: 'LOAD_INITIAL_ORDERS'; payload: Order[] };

const initialState: OrderState = {
  orders: [],
  selectedOrder: null,
  loading: false,
  error: null,
  filters: {
    status: null,
    dateFrom: null,
    dateTo: null,
    searchTerm: ''
  }
};

const orderReducer = (state: OrderState, action: OrderAction): OrderState => {
  switch (action.type) {
    case 'SET_ORDERS':
      // ✅ Merge WebSocket orders with existing HTTP orders, deduplicating by orderId
      const existingIds = new Set(state.orders.map(o => o.orderId));
      const wsNewOrders = action.payload.filter(order => !existingIds.has(order.orderId));
      
      console.log('🔧 Reducer SET_ORDERS:', {
        currentCount: state.orders.length,
        websocketCount: action.payload.length,
        newOrdersToAdd: wsNewOrders.length,
        totalAfterMerge: state.orders.length + wsNewOrders.length
      });
      
      return { 
        ...state, 
        orders: [...state.orders, ...wsNewOrders], 
        loading: false 
      };
    
    case 'ADD_ORDER':
      const orderExists = state.orders.some(order => order.orderId === action.payload.orderId);
      if (orderExists) {
        console.log('ℹ️ Reducer ADD_ORDER: Order already exists:', action.payload.orderId);
        return state;
      }
      console.log('✅ Reducer ADD_ORDER: Adding new order:', action.payload.orderId);
      return { 
        ...state, 
        orders: [action.payload, ...state.orders]
      };
    
    case 'SET_SELECTED_ORDER':
      return { ...state, selectedOrder: action.payload };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    
    case 'UPDATE_ORDER':
      return {
        ...state,
        orders: state.orders.map(order =>
          order.orderId === action.payload.orderId ? action.payload : order
        )
      };
    
    case 'REMOVE_ORDER':
      return {
        ...state,
        orders: state.orders.filter(order => order.orderId !== action.payload)
      };
    
    case 'LOAD_INITIAL_ORDERS':
      // Merge HTTP orders with existing WebSocket orders, deduplicating by orderId
      const existingOrderIds = new Set(state.orders.map(o => o.orderId));
      const newOrders = action.payload.filter(order => !existingOrderIds.has(order.orderId));
      
      console.log('📥 Reducer LOAD_INITIAL_ORDERS:', {
        httpOrders: action.payload.length,
        existingOrders: state.orders.length,
        newOrders: newOrders.length,
        totalAfterMerge: state.orders.length + newOrders.length
      });
      
      return {
        ...state,
        orders: [...state.orders, ...newOrders],
        loading: false
      };
    
    default:
      return state;
  }
};

interface OrderContextType {
  state: OrderState;
  dispatch: React.Dispatch<OrderAction>;
  addOrder: (order: Order) => void;
  updateOrder: (order: Order) => void;
  removeOrder: (orderId: string) => void;  // ✅ Removes from both WebSocket and local state
  setFilters: (filters: Partial<OrderState['filters']>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  refreshWebSocket: () => void;
  wsConnected: boolean;
  wsError: string | null;
  reconnectAttempts: number;
  // ✅ Accept order via: orderService.acceptOrder() or useOrderAccept() hook
  // ✅ Update status via: orderService.updateOrderStatus() or useOrders() hook
}

const OrderContext = createContext<OrderContextType | null>(null);

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(orderReducer, initialState);

  const {
    wsConnected,
    wsError,
    reconnectAttempts,
    orders: receivedOrders,
    refreshWebSocket,
    removeOrder: removeFromWebSocket,
    pincodeStatuses
  } = useWebSocket();

  useEffect(() => {
    console.log('🔄 OrderContext: receivedOrders changed:', {
      isNull: receivedOrders === null,
      isArray: Array.isArray(receivedOrders),
      length: receivedOrders?.length,
      currentStateOrders: state.orders.length,
      data: receivedOrders
    });
    
    // Only dispatch SET_ORDERS if WebSocket has orders
    // Don't overwrite existing orders with empty WebSocket array
    if (receivedOrders && Array.isArray(receivedOrders) && receivedOrders.length > 0) {
      console.log('✅ OrderContext: Dispatching SET_ORDERS with', receivedOrders.length, 'WebSocket orders');
      dispatch({ type: 'SET_ORDERS', payload: receivedOrders });
      dispatch({ type: 'SET_ERROR', payload: null });
    } else if (receivedOrders && Array.isArray(receivedOrders) && receivedOrders.length === 0) {
      console.log('ℹ️ OrderContext: Received empty WebSocket orders array - keeping existing orders');
      // Don't dispatch SET_ORDERS with empty array - keep existing HTTP orders
    }
  }, [receivedOrders, state.orders.length]);

  useEffect(() => {
    if (wsError) {
      console.error('🚨 WebSocket error in OrderContext:', wsError);
      dispatch({ type: 'SET_ERROR', payload: 'WebSocket Error: ' + wsError });
    }
  }, [wsError]);

  const addOrder = useCallback((order: Order) => {
    dispatch({ type: 'ADD_ORDER', payload: order });
  }, []);

  const updateOrder = useCallback((order: Order) => {
    dispatch({ type: 'UPDATE_ORDER', payload: order });
  }, []);

  const removeOrder = useCallback((orderId: string) => {
    console.log('🎯 OrderContext removeOrder called for:', orderId);
    // Remove from WebSocket state (primary source)
    removeFromWebSocket(orderId);
    // Also remove from local context state
    dispatch({ type: 'REMOVE_ORDER', payload: orderId });
  }, [removeFromWebSocket]);

  const loadInitialOrders = useCallback((orders: Order[]) => {
    console.log('📥 OrderContext loadInitialOrders called with', orders.length, 'orders');
    dispatch({ type: 'LOAD_INITIAL_ORDERS', payload: orders });
  }, []);

  const setFilters = useCallback((filters: Partial<OrderState['filters']>) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setError = useCallback((error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const contextValue: OrderContextType = {
    state,
    dispatch,
    addOrder,
    updateOrder,
    removeOrder,
    loadInitialOrders,
    setFilters,
    setLoading,
    setError,
    refreshWebSocket,
    wsConnected,
    wsError,
    reconnectAttempts,
    pincodeStatuses,
  };

  return (
    <OrderContext.Provider value={contextValue}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrderContext = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrderContext must be used within an OrderProvider');
  }
  return context;
};

export const useOrderFilters = () => {
  const { state, setFilters } = useOrderContext();
  return {
    filters: state.filters,
    setFilters,
  };
};

export const useOrderWebSocket = () => {
  const { 
    wsConnected, 
    wsError, 
    reconnectAttempts, 
    refreshWebSocket,
    removeOrder,
    pincodeStatuses
  } = useOrderContext();
  
  return {
    wsConnected,
    wsError,
    reconnectAttempts,
    refreshWebSocket,
    removeOrder,  // ✅ Export removeOrder for direct WebSocket order removal
    pincodeStatuses  // ✅ Export connection status per pincode
  };
  // ✅ For accepting orders, use: orderService.acceptOrder() or useOrderAccept() hook
  // ✅ For updating status, use: orderService.updateOrderStatus() or useOrders() hook
};
