import { Injectable } from "@nestjs/common";

export type OrderStatus =
  | "Pending"
  | "Reserved"
  | "Paid"
  | "Picking"
  | "Dispatched"
  | "Delivered"
  | "Completed"
  | "Canceled";

const transitions: Record<OrderStatus, OrderStatus[]> = {
  Pending: ["Reserved", "Canceled"],
  Reserved: ["Paid", "Canceled"],
  Paid: ["Picking", "Canceled"],
  Picking: ["Dispatched", "Canceled"],
  Dispatched: ["Delivered", "Canceled"],
  Delivered: ["Completed"],
  Completed: [],
  Canceled: [],
};

@Injectable()
export class OrderStateService {
  canTransition(from: OrderStatus, to: OrderStatus): boolean {
    return transitions[from]?.includes(to) ?? false;
  }
}
