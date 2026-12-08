import { Module } from '@nestjs/common';
import { CUSTOMER_REPOSITORY } from './application/ports/customer.repository.port';
import { DrizzleCustomerRepository } from './infrastructure/adapters/drizzle-customer.repository';
import { CommandHandlers } from './application/use-case';
import { QueryHandlers } from './application/queries/handlers';

@Module({
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    { provide: CUSTOMER_REPOSITORY, useClass: DrizzleCustomerRepository },
  ],
})
export class CustomerModule {}
