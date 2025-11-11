# WebSocket Multi-Pincode Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Delivery Partner Frontend                         │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                          User Profile (JWT)                          │  │
│  │                                                                      │  │
│  │  {                                                                   │  │
│  │    "deliveryLocationsPincodes": [800030, 800020, 800040]            │  │
│  │  }                                                                   │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ▼                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                         AuthContext                                  │  │
│  │  - Stores user with deliveryLocationsPincodes array                 │  │
│  │  - Refreshes profile after pincode updates                          │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ▼                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                      useWebSocket Hook                               │  │
│  │                                                                      │  │
│  │  State:                                                              │  │
│  │  - orders: Order[]                                                   │  │
│  │  - pincodeStatuses: Map<number, boolean>                            │  │
│  │  - connected: boolean                                                │  │
│  │                                                                      │  │
│  │  Logic:                                                              │  │
│  │  - Calls connectWebSocketMultiPincode(pincodes)                     │  │
│  │  - Detects pincode changes via useEffect                            │  │
│  │  - Merges orders from all pincodes                                  │  │
│  │  - Deduplicates by orderId                                          │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ▼                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │              connectWebSocketMultiPincode()                          │  │
│  │              (webSocket.ts service)                                  │  │
│  │                                                                      │  │
│  │  ┌─────────────────────────────────────────────────────────────┐   │  │
│  │  │  Create SockJS + STOMP Client                               │   │  │
│  │  │  URL: https://api.rozomeal.com/ws                           │   │  │
│  │  └─────────────────────────────────────────────────────────────┘   │  │
│  │                         │                                            │  │
│  │                         ▼                                            │  │
│  │  ┌─────────────────────────────────────────────────────────────┐   │  │
│  │  │  For each pincode in [800030, 800020, 800040]:            │   │  │
│  │  │  - Subscribe to /topic/delivery-orders/{pincode}               │   │  │
│  │  │  - Request initial orders via /app/getOrders               │   │  │
│  │  └─────────────────────────────────────────────────────────────┘   │  │
│  │                         │                                            │  │
│  │                         ▼                                            │  │
│  │  ┌─────────────────────────────────────────────────────────────┐   │  │
│  │  │  Subscriptions Created:                                     │   │  │
│  │  │  ✓ /topic/delivery-orders/800030                                │   │  │
│  │  │  ✓ /topic/delivery-orders/800020                                │   │  │
│  │  │  ✓ /topic/delivery-orders/800040                                │   │  │
│  │  │  ✓ /user/queue/orders (status updates)                      │   │  │
│  │  └─────────────────────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ▼                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                       OrderContext                                   │  │
│  │  - Receives merged orders from all pincodes                          │  │
│  │  - Provides orders[] to UI components                                │  │
│  │  - Exports pincodeStatuses for connection tracking                   │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ▼                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                      UI Components                                   │  │
│  │  - OrderList: Display all orders                                    │  │
│  │  - ConnectionStatus: Show pincode connection states                 │  │
│  │  - OrderCard: Render individual orders                              │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ▲
                                    │ WebSocket Connection
                                    │ (SockJS + STOMP)
                                    │
┌─────────────────────────────────────────────────────────────────────────────┐
│                          Spring Boot Backend                                │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                  WebSocket Message Broker                            │  │
│  │  - Enabled brokers: /topic, /queue                                   │  │
│  │  - Application prefix: /app                                          │  │
│  │  - STOMP endpoint: /ws                                               │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ▼                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                     Order Controller                                 │  │
│  │                                                                      │  │
│  │  @MessageMapping("/getOrders")                                       │  │
│  │  @SendToUser("/queue/orders")                                        │  │
│  │  public List<Order> getOrdersByPincode(String pincode) {            │  │
│  │      return orderRepo.findByPincode(pincode);                        │  │
│  │  }                                                                   │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ▼                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                     Order Service                                    │  │
│  │                                                                      │  │
│  │  public void publishOrderToPincode(Order order, int pincode) {      │  │
│  │      String topic = "/topic/delivery-orders/" + pincode;                 │  │
│  │      messagingTemplate.convertAndSend(topic, order);                 │  │
│  │  }                                                                   │  │
│  │                                                                      │  │
│  │  When new order created:                                             │  │
│  │  1. Determine order delivery pincode (e.g., 800030)                 │  │
│  │  2. Publish to /topic/delivery-orders/800030                            │  │
│  │  3. All clients subscribed to 800030 receive order                  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Message Flow

### 1. New Order Created (Backend)

```
┌──────────────┐
│  New Order   │
│  Created     │
│  PIN: 800030 │
└──────┬───────┘
       │
       ▼
┌──────────────────────────────┐
│  OrderService.publishOrder   │
│  messagingTemplate.send(     │
│    "/topic/delivery-orders/800030"│
│    order                     │
│  )                           │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│  WebSocket Message Broker    │
│  Broadcasts to all           │
│  subscribers of              │
│  /topic/delivery-orders/800030   │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│  Delivery Partner Frontend   │
│  (Subscribed to 800030)      │
│                              │
│  onOrderReceived(order, 800030)│
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│  useWebSocket Hook           │
│  - Check if orderId exists   │
│  - Add to orders array       │
│  - Update UI                 │
└──────────────────────────────┘
```

### 2. Pincode Change Flow

```
┌──────────────────────────┐
│  User Updates Pincodes   │
│  Old: [800030, 800020]   │
│  New: [800030, 800050]   │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│  PincodeEditor           │
│  updatePincodes([...])   │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│  Backend API             │
│  PUT /update-pincodes    │
│  Returns new JWT         │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│  AuthContext             │
│  refreshProfile()        │
│  Stores new JWT          │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│  useWebSocket Hook       │
│  useEffect detects       │
│  pincode change          │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│  Disconnect WebSocket    │
│  (Unsubscribes from all) │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│  Reconnect WebSocket     │
│  Subscribe to:           │
│  - /topic/delivery-orders/800030 (kept) │
│  - /topic/delivery-orders/800050 (new)  │
└──────────────────────────┘
```

### 3. Order Deduplication

```
Backend publishes Order ORD-123 to:
├─ /topic/delivery-orders/800030
└─ /topic/delivery-orders/800020

Frontend subscribed to both topics receives:

Message 1 from 800030:
┌─────────────────────────┐
│ orderId: "ORD-123"      │
│ deliveryPincode: 800030 │
└─────────┬───────────────┘
          │
          ▼
┌─────────────────────────┐
│ Check if exists?        │
│ No → Add to orders[]    │
│ orders.length: 1        │
└─────────────────────────┘

Message 2 from 800020:
┌─────────────────────────┐
│ orderId: "ORD-123"      │
│ deliveryPincode: 800020 │
└─────────┬───────────────┘
          │
          ▼
┌─────────────────────────┐
│ Check if exists?        │
│ Yes → Skip (duplicate)  │
│ orders.length: 1        │
└─────────────────────────┘

Result: Only ONE order in UI
```

## State Management

```
┌────────────────────────────────────────────────┐
│               useWebSocket Hook                │
│                                                │
│  State:                                        │
│  ┌──────────────────────────────────────────┐ │
│  │ orders: Order[] = [                      │ │
│  │   { orderId: "ORD-1", pincode: 800030 }, │ │
│  │   { orderId: "ORD-2", pincode: 800020 }, │ │
│  │   { orderId: "ORD-3", pincode: 800040 }  │ │
│  │ ]                                        │ │
│  └──────────────────────────────────────────┘ │
│                                                │
│  ┌──────────────────────────────────────────┐ │
│  │ pincodeStatuses: Map {                   │ │
│  │   800030 => true,   // Connected         │ │
│  │   800020 => true,   // Connected         │ │
│  │   800040 => false   // Disconnected      │ │
│  │ }                                        │ │
│  └──────────────────────────────────────────┘ │
│                                                │
│  ┌──────────────────────────────────────────┐ │
│  │ connected: true                          │ │
│  │ error: null                              │ │
│  │ reconnectAttempts: 0                     │ │
│  └──────────────────────────────────────────┘ │
└────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────┐
│               OrderContext                     │
│  - Wraps useWebSocket                          │
│  - Provides state to entire app                │
│  - Exports via useOrderContext()               │
└────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────┐
│               UI Components                    │
│  - Access via useOrderContext()                │
│  - Reactively update when state changes        │
└────────────────────────────────────────────────┘
```

## Connection Lifecycle

```
1. App Loads
   │
   ▼
2. AuthContext initializes
   - Reads JWT from localStorage
   - Decodes deliveryLocationsPincodes: [800030, 800020]
   │
   ▼
3. useWebSocket Hook initializes
   - Reads pincodes from user: [800030, 800020]
   - Calls connectWebSocketMultiPincode([800030, 800020])
   │
   ▼
4. WebSocket Service
   - Creates SockJS socket
   - Creates STOMP client
   - Activates connection
   │
   ▼
5. On STOMP Connect
   - For each pincode:
     ├─ Subscribe to /topic/delivery-orders/800030
     ├─ Subscribe to /topic/delivery-orders/800020
     └─ Request initial orders via /app/getOrders
   - Subscribe to /user/queue/orders (status updates)
   - Set pincodeStatuses = {800030: true, 800020: true}
   │
   ▼
6. Receiving Orders
   - Message arrives on /topic/delivery-orders/800030
   - Parse message.body to Order object
   - Call onOrderReceived(order, 800030)
   - useWebSocket merges into orders array
   - OrderContext updates
   - UI components re-render
   │
   ▼
7. User Updates Pincodes
   - New pincodes: [800030, 800050]
   - useEffect detects change
   - Disconnect WebSocket
   - Go back to step 4 with new pincodes
   │
   ▼
8. App Unloads
   - useEffect cleanup
   - Disconnect WebSocket
   - Close all subscriptions
```

## Comparison: Single vs Multi-Pincode

### OLD (Single Pincode)

```
User:
  pincode: 800030

WebSocket:
  Subscribe: /topic/delivery-orders/800030

Orders Received:
  ✓ From 800030 only

Limitations:
  ✗ Cannot receive from multiple locations
  ✗ Must change pincode to switch areas
  ✗ No multi-location delivery
```

### NEW (Multi-Pincode)

```
User:
  deliveryLocationsPincodes: [800030, 800020, 800040]

WebSocket:
  Subscribe: /topic/delivery-orders/800030
  Subscribe: /topic/delivery-orders/800020
  Subscribe: /topic/delivery-orders/800040

Orders Received:
  ✓ From 800030
  ✓ From 800020
  ✓ From 800040

Benefits:
  ✓ Multi-location delivery
  ✓ Automatic reconnection on pincode changes
  ✓ Connection status per pincode
  ✓ Order deduplication
```

---

**Visual Tools**: Draw.io, Mermaid, PlantUML for detailed diagrams
**Documentation**: See `WEBSOCKET_MULTI_PINCODE.md` for complete reference
