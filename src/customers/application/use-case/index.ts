import { RegisterCustomerHandler } from './register-customer/register-customer.handler';
import { DeleteCustomerCommand } from './delete-customer/delete-customer.command';

export const CommandHandlers = [RegisterCustomerHandler, DeleteCustomerCommand];
