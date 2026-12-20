import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ListOrderQuery } from '../list-orders.query';
import { Order } from '../../../domain/entities/order.entity';
import { Inject } from '@nestjs/common';
import {
  ORDER_REPOSITORY,
  OrderRepositoryPort,
} from '../../ports/order.repository.port';

@QueryHandler(ListOrderQuery)
export class ListOrderQueryHandler implements IQueryHandler<
  ListOrderQuery,
  Order[]
> {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepositoryPort,
  ) {}

  async execute(query: ListOrderQuery): Promise<Order[]> {
    if (query.customerId) {
      return this.orderRepository.findByCustomerId(query.customerId);
    }

    return this.orderRepository.findAll();
  }
}
