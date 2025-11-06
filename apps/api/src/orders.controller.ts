import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "./prisma.service";
import { OrderStateService, OrderStatus } from "./state-machine.service";
import { Roles } from "./roles.decorator";

@Controller("orders")
export class OrdersController {
  constructor(
    private prisma: PrismaService,
    private state: OrderStateService,
  ) {}

  @Get()
  async list() {
    const items = await this.prisma.order.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: { items: true, user: true },
    });
    return { items };
  }

  @Get(":id")
  async get(@Param("id") id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!order) throw new NotFoundException("Order not found");
    return order;
  }

  @Post()
  async create(
    @Body()
    body: {
      userId?: string;
      items: { productId: string; quantity: number }[];
    },
  ) {
    if (!body.items || body.items.length === 0) {
      throw new BadRequestException("No items");
    }

    const user = body.userId
      ? await this.prisma.user.findUnique({ where: { id: body.userId } })
      : await this.prisma.user.findFirst();
    if (!user) {
      throw new BadRequestException("No user available");
    }

    const productIds = body.items.map((i) => i.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, active: true },
    });

    if (products.length === 0) throw new BadRequestException("Invalid products");

    const orderDataItems: any[] = [];
    let totalMAD = 0;

    for (const item of body.items) {
      const p = products.find((pr) => pr.id === item.productId);
      if (!p) continue;
      const qty = Math.max(1, item.quantity || 1);
      const unitPriceMAD = p.priceMAD;
      const lineTotal = unitPriceMAD * qty;
      totalMAD += lineTotal;
      orderDataItems.push({
        productId: p.id,
        quantity: qty,
        unitPriceMAD,
        totalMAD: lineTotal,
      });
    }

    if (orderDataItems.length === 0) throw new BadRequestException("No valid items");

    const order = await this.prisma.order.create({
      data: {
        userId: user.id,
        status: "Pending",
        currency: "MAD",
        totalMAD,
        items: { create: orderDataItems },
      },
      include: { items: true },
    });

    return order;
  }

  @Post(":id/transition")
  @Roles("admin")
  async transition(@Param("id") id: string, @Body() body: { to: OrderStatus }) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException("Order not found");

    const to = body.to;
    if (!this.state.canTransition(order.status as OrderStatus, to)) {
      throw new ConflictException(`Invalid transition ${order.status} -> ${to}`);
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: { status: to },
    });
    return updated;
  }
}
