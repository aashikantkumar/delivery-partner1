# Order Acceptance Flow Documentation

## Overview
This document explains how the order acceptance system works in the delivery partner application.

---

## Order Status Values

### Status Codes
```typescript
0 = Order Placed (Customer just placed order)
1 = Preparing (Food is being prepared)
2 = Ready for Delivery (Food ready, waiting for delivery partner) ← CAN BE ACCEPTED
3 = On the Way (Delivery partner accepted, delivering to customer)
4 = Delivered (Successfully delivered to customer)
5 = Cancelled (Order cancelled)
```

### Can Accept Order?
**Only orders with `status === 2` (Ready for Delivery) can be accepted by delivery partners.**

This is enforced by:
```typescript
// src/utils/orderUtils.ts
export const canAcceptOrder = (status: number): boolean => {
  return status === 2; // Only ready-for-delivery orders can be accepted
};
```

**Order Flow:**
1. Customer places order → status = 0
2. Food partner accepts and prepares → status = 1
3. Food is ready, needs delivery → status = 2 (DELIVERY PARTNER CAN ACCEPT HERE)
4. Delivery partner accepts → status = 3 (on the way)
5. Delivery partner delivers → status = 4 (delivered)

---

## Order Acceptance Flow

### 1. **Fetching Orders**
Orders are fetched in two ways:

#### A. HTTP Polling (Initial Load)
```typescript
// src/services/orderService.ts
async getAllOrders(deliveryPartnerId: string, status: number): Promise<Order[]>
```
- **Endpoint**: `GET /delivery/get-orders?id={deliveryPartnerId}&status={status}`
- **Purpose**: Get all orders for a specific delivery partner
- **Status Filter**: Can filter by status (0=pending, 1=accepted, etc.)

#### B. WebSocket (Real-time Updates)
```typescript
// src/hooks/useWebSocket.ts
- Subscribes to: /topic/orders/{pincode}
- Receives new orders in real-time when customers place orders
```

---

### 2. **Displaying Orders**
Orders are shown in the OrderPage component:

```typescript
// src/pages/dashboard/OrderPage.tsx
- Uses useOrderContext() to get orders
- Filters orders by status and search term
- Shows "Accept Order" button only for pending orders (status === 0)
```

**Order Categories:**
- **Ready for Delivery**: `status === 2` - Show "Accept" button ✅
- **On the Way**: `status === 3` - Show "Mark as Delivered" button
- **Delivered**: `status === 4` - Show delivery details only
- **Cancelled**: `status === 5` - Show cancellation details

---

### 3. **Accepting an Order**

#### User Action
1. Delivery partner clicks "Accept Order" button on a pending order
2. Button is shown only if `canAcceptOrder(order.status)` returns true
3. Button is disabled during processing

#### Backend Flow
```typescript
// src/hooks/useOrderAccept.ts
const acceptOrder = async (orderId: string, deliveryPartnerId: string)
```

**Step-by-step:**
1. **Call API**
   ```typescript
   // src/services/orderService.ts
   POST /food-partner/accept?orderId={orderId}&fid={deliveryPartnerId}
   ```

2. **Backend Response**
   ```typescript
   interface AcceptOrderResponse {
     message: string;
     orderId: string;
     deliveryPartnerId: string;
   }
   ```

3. **UI Update**
   - On success: Order is removed from pending list (via WebSocket)
   - Order status changes from 0 → 1
   - Order moves to "Assigned Orders" section
   - Toast notification: "Order accepted successfully"

4. **State Management**
   ```typescript
   // src/context/OrderContext.tsx
   removeOrder(orderId) // Removes from pending orders list
   ```

---

### 4. **Order Assignment**

After acceptance, the order becomes "assigned":

```typescript
// src/services/orderService.ts
async getAssignedOrders(deliveryPartnerId: string): Promise<AssignedOrder[]>
```
- **Endpoint**: `GET /delivery/get-assigned-delivery?id={deliveryPartnerId}`
- **Purpose**: Get all orders assigned to this delivery partner
- **Returns**: List of orders with `assigned: true`

---

## Code Locations

### Services
- **Order Service**: `src/services/orderService.ts`
  - `getAllOrders()` - Fetch orders
  - `acceptOrder()` - Accept an order
  - `getAssignedOrders()` - Get assigned orders
  - `updateOrderStatus()` - Update order status

### Hooks
- **useOrderAccept**: `src/hooks/useOrderAccept.ts`
  - Handles accept order logic
  - Loading and error states
  
- **useOrders**: `src/hooks/useOrders.ts`
  - Fetches all orders
  - Polling mechanism
  
- **useWebSocket**: `src/hooks/useWebSocket.ts`
  - Real-time order updates
  - WebSocket connection management

### Components
- **OrderPage**: `src/pages/dashboard/OrderPage.tsx`
  - Main order listing page
  - Handles accept order UI
  
- **OrderCard**: `src/components/order/OrderCard.tsx`
  - Individual order display
  - Accept button rendering

### Context
- **OrderContext**: `src/context/OrderContext.tsx`
  - Global order state management
  - WebSocket integration

### Utils
- **orderUtils**: `src/utils/orderUtils.ts`
  - `canAcceptOrder()` - Check if order can be accepted
  - Status text and color helpers

### Types
- **order.ts**: `src/types/order.ts`
  - Order interfaces
  - OrderStatus enum
  - AcceptOrderResponse interface

---

## API Endpoints Summary

| Method | Endpoint | Purpose | Parameters |
|--------|----------|---------|------------|
| GET | `/delivery/get-orders` | Get all orders | `id={deliveryPartnerId}&status={status}` |
| POST | `/food-partner/accept` | Accept an order | `orderId={orderId}&fid={deliveryPartnerId}` |
| GET | `/delivery/get-assigned-delivery` | Get assigned orders | `id={deliveryPartnerId}` |
| PUT | `/food-partner/update-order` | Update order status | `orderId={orderId}&status={status}` |

---

## Order Status Transitions

```
Customer Places Order
    ↓
Status: 0 (Order Placed)
    ↓
Food Partner Accepts
    ↓
Status: 1 (Preparing)
    ↓
Food is Ready
    ↓
Status: 2 (Ready for Delivery)
    ↓
[Delivery Partner Accepts Order] ← YOU ARE HERE (Accept button visible)
    ↓
Status: 3 (On the Way) ← Automatic after accept
    ↓
[Delivery Partner Delivers]
    ↓
Status: 4 (Delivered)
```

---

## Key Business Rules

1. **Only ready-for-delivery orders (status=2) can be accepted**
   - Enforced in UI: Accept button only shown for status=2
   - Enforced in backend: API validates status before acceptance
   - Orders move from 0→1→2 before delivery partner can accept
   - After acceptance, status automatically changes to 3 (On the Way)

2. **Automatic status change after acceptance**
   - When delivery partner accepts (status=2)
   - Order automatically becomes status=3 (On the Way)
   - Delivery partner then delivers and updates to status=4 (Delivered)

3. **One order, one delivery partner**
   - Once accepted, order is assigned to that delivery partner
   - Other delivery partners cannot see or accept the order

4. **Real-time updates**
   - New orders appear immediately via WebSocket
   - Accepted orders disappear from available list in real-time

5. **Pincode-based subscription**
   - Delivery partners only see orders for their assigned pincodes
   - WebSocket subscribes to `/topic/orders/{pincode}`

---

## Testing Order Acceptance

### Manual Test Steps:
1. Login as delivery partner
2. Navigate to Orders page
3. Wait for ready-for-delivery orders (status=2) to appear
4. Verify "Accept Order" button is visible (only for status=2)
5. Click "Accept Order" button
6. Verify:
   - Button shows loading state
   - Toast success message appears
   - Order status changes to 3 (On the Way)
   - Order moves to "Active Orders" section
   - Order appears in assigned orders section

### Console Logs:
```
🎯 handleAcceptOrder called for orderId: xxx
📤 Accepting order via orderService...
🔍 Making API call to accept order...
🔗 Request URL: /food-partner/accept?orderId=xxx&fid=yyy
✅ Order accepted successfully
✅ Order accepted successfully - removing from pending orders
🎉 Order acceptance complete!
```

---

## Common Issues

### Issue 1: Accept button not showing
- **Cause**: Order status is not 2
- **Fix**: Check `order.status` value, must be 2 (Ready for Delivery)

### Issue 2: Accept fails with error
- **Cause**: Delivery partner ID not found
- **Fix**: Ensure user is logged in and `user.id` is available

### Issue 3: Order still visible after acceptance
- **Cause**: WebSocket not removing order from state
- **Fix**: Check `removeOrder()` is called in OrderContext

### Issue 4: Multiple deliverers see same order
- **Cause**: Backend not filtering by pincode
- **Fix**: Ensure WebSocket subscribes to correct pincode topics

---

## Summary

**Order acceptance in this project works by:**

1. ✅ Fetching orders with `status=0` (Pending) from backend
2. ✅ Showing "Accept Order" button only for pending orders
3. ✅ Calling `POST /food-partner/accept` API when button clicked
4. ✅ Backend assigns order to delivery partner
5. ✅ Order status changes from 0 → 1
6. ✅ Order removed from pending list (via WebSocket)
7. ✅ Order appears in assigned orders section

**The key status check:** `canAcceptOrder(order.status)` returns `true` only when `status === 0`
