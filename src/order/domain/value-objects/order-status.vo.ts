import { DomainException } from '../../../shared/domain/exception/domain.exception';

export type OrderStatusValue =
  'pending' | 'confirmed' | 'shipped' | 'delivered' | 'canceled';

export class OrderStatus {
  private static readonly VALID_TRANSITIONS: Record<
    OrderStatusValue,
    OrderStatusValue[]
  > = {
    pending: ['confirmed', 'canceled'],
    confirmed: ['shipped', 'canceled'],
    shipped: ['delivered'],
    delivered: [],
    canceled: [],
  };

  private constructor(private readonly value: OrderStatusValue) {}

  static pending(): OrderStatus {
    return new OrderStatus('pending');
  }

  static confirmed(): OrderStatus {
    return new OrderStatus('confirmed');
  }

  static shipped(): OrderStatus {
    return new OrderStatus('shipped');
  }

  static delivered(): OrderStatus {
    return new OrderStatus('delivered');
  }

  static canceled(): OrderStatus {
    return new OrderStatus('canceled');
  }

  static fromString(value: string): OrderStatus {
    const valid: OrderStatusValue[] = [
      'pending',
      'confirmed',
      'shipped',
      'delivered',
      'canceled',
    ];

    if (!valid.includes(value as OrderStatusValue)) {
      throw new DomainException(`Invalid order status: ${value}`);
    }

    return new OrderStatus(value as OrderStatusValue);
  }

  canConfirm(): boolean {
    return this.canTransitionTo('confirmed');
  }

  canShip(): boolean {
    return this.canTransitionTo('shipped');
  }

  canDeliver(): boolean {
    return this.canTransitionTo('delivered');
  }

  canCancel(): boolean {
    return this.canTransitionTo('canceled');
  }

  confirm(): OrderStatus {
    return this.transitionTo('confirmed');
  }

  ship(): OrderStatus {
    return this.transitionTo('shipped');
  }
  deliver(): OrderStatus {
    return this.transitionTo('delivered');
  }
  cancel(): OrderStatus {
    return this.transitionTo('canceled');
  }

  getValue(): OrderStatusValue {
    return this.value;
  }

  equals(value: OrderStatusValue): boolean {
    return value === this.value;
  }

  toString(): string {
    return this.value;
  }

  private canTransitionTo(target: OrderStatusValue): boolean {
    const allowed = OrderStatus.VALID_TRANSITIONS[this.value];

    return allowed.includes(target);
  }

  private transitionTo(target: OrderStatusValue): OrderStatus {
    if (!this.canTransitionTo(target)) {
      throw new DomainException(
        `Invalid order status transition: can not transition from ${this.value} to ${target}`,
      );
    }

    return new OrderStatus(target);
  }
}
