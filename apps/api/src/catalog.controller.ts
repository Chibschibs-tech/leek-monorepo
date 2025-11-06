import { Controller, Get, NotFoundException, Param, Query } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Controller("catalog")
export class CatalogController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async list(@Query("q") q?: string, @Query("category") categorySlug?: string) {
    const where: any = { active: true };
    if (q) where.title = { contains: q, mode: "insensitive" };
    if (categorySlug) where.category = { slug: categorySlug };
    const items = await this.prisma.product.findMany({
      where,
      take: 50,
      include: { category: true, inventory: true },
    });
    return { items };
  }

  @Get("products/:slug")
  async product(@Param("slug") slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: { category: true, inventory: true },
    });
    if (!product) throw new NotFoundException("Product not found");
    return product;
  }

  @Get("categories")
  async categories() {
    const categories = await this.prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    return { items: categories };
  }
}
