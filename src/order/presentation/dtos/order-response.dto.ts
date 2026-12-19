import { OrderItem } from '../../domain/entities/order-item.entity';
import { Order } from '../../domain/entities/order.entity';

export class OrderItemResponseDto {
  id: string;
  productId: string;
  productName: string;
  unitPrice: number;
  currency: string;
  quantity: number;
  discount: number | null;
  subtotal: number;

  static fromDomain(item: OrderItem) {
    const dto = new OrderItemResponseDto();
    dto.id = item.getId().getValue();
    dto.productId = item.productId;
    dto.productName = item.productName;
    dto.unitPrice = item.unitPrice.getAmount();
    dto.currency = item.unitPrice.getCurrency();
    dto.quantity = item.quantity;
    dto.discount = item.discount?.getAmount() ?? null;
    dto.subtotal = item.getSubtotal().getAmount();
    return dto;
  }
}

export class OrderResponseDto {
  id: string;
  customerId: string;
  status: string;
  items: OrderItemResponseDto[];
  totalAmount: number;
  totalCurrency: string;
  itemCount: number;
  trackingNumber: string | null;
  notes: string | null;
  shippingStreet: string;
  shippingCity: string;
  shippingZipCode: string;
  shippingState: string;
  shippingCountry: string;

  static fromDomain(order: Order): OrderResponseDto {
    const dto = new OrderResponseDto();
    const total = order.getTotal();
    dto.customerId = order.customerId;
    dto.status = order.status.getValue();
    dto.items = order.items.map(OrderItemResponseDto.fromDomain);
    dto.totalAmount = total.getAmount();
    dto.totalCurrency = total.getCurrency();
    dto.itemCount = order.getItemCount();
    dto.trackingNumber = order.trackingNumber;
    dto.notes = order.notes;
    dto.shippingStreet = order.shippingAddress.street;
    dto.shippingCity = order.shippingAddress.city;
    dto.shippingZipCode = order.shippingAddress.zipCode;
    dto.shippingState = order.shippingAddress.state;
    dto.shippingCountry = order.shippingAddress.country;

    return dto;
  }
}
