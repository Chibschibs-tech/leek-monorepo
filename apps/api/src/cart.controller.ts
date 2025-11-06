import { Body, Controller, Post } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Controller("cart")
export class CartController {
  constructor(private prisma: PrismaService) {}

  @Post("price")
  async price(
    @Body()
    body: {
      items: { productId: string; quantity: number }[];
    },
  ) {
    const ids = body.items?.map((i) => i.productId) || [];
    if (!ids.length) return { items: [], subtotalMAD: 0 };

    const products = await this.prisma.product.findMany({
      where: { id: { in: ids }, active: true },
    });

    let subtotalMAD = 0;
    const lines = body.items
      .map((item) => {
        const p = products.find((pr) => pr.id === item.productId);
        if (!p) return null;
        const qty = Math.max(1, item.quantity || 1);
        const unitPriceMAD = p.priceMAD;
        const lineTotalMAD = unitPriceMAD * qty;
        subtotalMAD += lineTotalMAD;
        return {
          productId: p.id,
          title: p.title,
          quantity: qty,
          unitPriceMAD,
          totalMAD: lineTotalMAD,
        };
      })
      .filter(Boolean);

    return {
      items: lines,
      subtotalMAD,
      currency: "MAD",
    };
  }
}
