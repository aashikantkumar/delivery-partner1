import { httpClient } from './httpClient';
import { Order, AcceptOrderResponse, AssignedOrder, UpdateOrderResponse } from '../types/order';

export const orderService = {
  // Get all orders
  async getAllOrders(deliveryPartnerId: string, status: number): Promise<Order[]> {
    try {
      console.log('🔍 Making API call to get orders for food partner:', deliveryPartnerId);
      console.log('🔗 Request URL: /food-partner/get-orders?userId=' + deliveryPartnerId);
      
      const response = await httpClient.get<Order[]>(`/delivery/get-orders?id=${deliveryPartnerId}&status=${status}`);
      
      console.log('✅ API Response received:', response);
      console.log('📊 Orders count:', Array.isArray(response) ? response.length : 'Not an array');
      
      return response;
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      throw new Error('Failed to fetch orders');
    }
  },

  // Accept order
  async acceptOrder(orderId: string, deliveryPartnerId: string): Promise<AcceptOrderResponse> {
    try {
      console.log('🎯 Accepting order:', { orderId, deliveryPartnerId });
      console.log('🔗 Request URL: /food-partner/accept?orderId=' + orderId + '&fid=' + deliveryPartnerId);

      const response = await httpClient.post<AcceptOrderResponse>(`/delivery/accept?orderId=${orderId}&deliveryPartnerId=${deliveryPartnerId}`);

      console.log('✅ Order accepted successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error accepting order:', error);
      throw new Error('Failed to accept order');
    }
  },

  //🎯 FIXED: Handle direct order structure from backend with proper TypeScript types
  async getAssignedOrders(deliveryPartnerId: string): Promise<AssignedOrder[]> {
    try {
      console.log('🔍 Fetching assigned orders for food partner:', deliveryPartnerId);
      console.log('🔗 Request URL: /food-partner/get-assigned-order?id=' + deliveryPartnerId );

      const response = await httpClient.get<any>(`/delivery/get-assigned-delivery?id=${deliveryPartnerId}`);

      console.log('✅ Raw assigned orders response:', response);
      console.log('📊 Response type:', typeof response);
      console.log('📊 Is array:', Array.isArray(response));
      
      if (!Array.isArray(response)) {
        console.warn('⚠️ Expected array but received:', typeof response);
        return [];
      }
      
      // 🎯 Transform backend response to AssignedOrder format
      // Backend structure: { id, dp, order, foodPartner, costumer, deliveryLocationManual, deliveryLocationURL, acceptedAt }
      const transformedOrders: AssignedOrder[] = response
        .map((item: any, index: number): AssignedOrder | null => {
          console.log(`🔄 Transforming assigned order ${index + 1}:`, item);
          
          // Validate that the order exists
          if (!item || !item.order || !item.order.orderId) {
            console.error(`❌ Invalid order structure at index ${index}:`, item);
            return null;
          }
          
          // Extract data from nested structure
          const orderData = item.order;
          const foodPartnerData = item.foodPartner || {};
          const dpData = item.dp || {}; // Delivery partner data
          const costumerData = item.costumer || {}; // Customer delivery location
          
          // Create AssignedOrder structure matching the Order interface
          const assignedOrder: AssignedOrder = {
            id: index + 1,
            order: {
              orderId: orderData.orderId,
              user: orderData.user,
              foodIds: orderData.foodIds || [],
              thaliIds: orderData.thaliIds || [],
              quantity: orderData.quantity || [],
              price: orderData.price,
              status: orderData.status,
              date: orderData.date,
              pincode: orderData.pincode,
              assigned: orderData.assigned,
              deliveryAddress: orderData.deliveryAddress || null,
              latitude: orderData.latitude || 0,
              longitude: orderData.longitude || 0,
              createdAt: orderData.createdAt || null,
              Location: {
                latitude: orderData.latitude || 0,
                longitude: orderData.longitude || 0
              },
              FoodPartnerDetails: {
                id: foodPartnerData.userId || '',
                phone: '',
                name: foodPartnerData.name || '',
                email: '',
                password: '',
                role: 'FOOD_PARTNER',
                username: foodPartnerData.name || '',
                authorities: [],
                accountNonExpired: true,
                accountNonLocked: true,
                credentialsNonExpired: true,
                enabled: true
              },
              foodpartner: {
                user1d: foodPartnerData.userId || '',
                name: foodPartnerData.name || '',
                state: foodPartnerData.state || '',
                city: foodPartnerData.city || '',
                address: foodPartnerData.address || '',
                licenseNumber: foodPartnerData.licenseNumber || '',
                certifications: foodPartnerData.certifications || '',
                chartId: foodPartnerData.chartId || '',
                imageUrl: foodPartnerData.imageUrl,
                pincodes: foodPartnerData.pincode
              }
            },
            foodPartner: {
              userId: foodPartnerData.userId || '',
              name: foodPartnerData.name || 'Food Partner',
              state: foodPartnerData.state || '',
              city: foodPartnerData.city || '',
              address: foodPartnerData.address || '',
              licenseNumber: foodPartnerData.licenseNumber || '',
              certifications: foodPartnerData.certifications || '',
              chartId: foodPartnerData.chartId || '',
            }
          };
          
          console.log(`✅ Transformed order ${index + 1}:`, {
            id: assignedOrder.id,
            orderId: assignedOrder.order.orderId,
            status: assignedOrder.order.status,
            foodIds: assignedOrder.order.foodIds.length,
            thaliIds: assignedOrder.order.thaliIds?.length || 0,
            deliveryPartner: dpData.name,
            foodPartner: foodPartnerData.name,
            customer: costumerData.name
          });
          
          return assignedOrder;
        })
        .filter((order): order is AssignedOrder => order !== null);
      
      console.log(`✅ Successfully transformed ${transformedOrders.length}/${response.length} orders`);
      console.log('🔍 Final transformed orders:', transformedOrders);
      
      return transformedOrders;
    } catch (error) {
      console.error('❌ Error fetching assigned orders:', error);
      throw new Error('Failed to fetch assigned orders');
    }
  },

  // Update order status
  async updateOrderStatus(orderId: string, status: number): Promise<UpdateOrderResponse> {
    try {
      console.log('🔄 Updating order status:', { orderId, status });
      console.log('🔗 Request URL: /food-partner/update-order?orderId=' + orderId + '&status=' + status);
      
      const response = await httpClient.put<UpdateOrderResponse>(`/delivery/update-order?orderId=${orderId}&status=${status}`);
      
      console.log('✅ Order status updated successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Error updating order status:', error);
      throw new Error('Failed to update order status');
    }
  }
};