import { Body, Controller, Get, Param, Patch, Post, NotFoundException } from "@nestjs/common";
import { PrismaService } from "./prisma.service";
import { Roles } from "./roles.decorator";

@Controller("admin")
export class AdminController {
  constructor(private prisma: PrismaService) {}

  @Get("products")
  @Roles("admin")
  async products() {
    const items = await this.prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { category: true, inventory: true },
      take: 100,
    });
    return { items };
  }

  @Get("orders")
  @Roles("admin")
  async orders() {
    const items = await this.prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true, user: true },
      take: 100,
    });
    return { items };
  }

  @Get("categories")
  @Roles("admin")
  async categories() {
    const items = await this.prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    return { items };
  }

  @Get("payment-methods")
  @Roles("admin")
  async paymentMethods() {
    const items = await this.prisma.paymentMethod.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return { items };
  }

  @Patch("payment-methods/:id")
  @Roles("admin")
  async updatePaymentMethod(
    @Param("id") id: string,
    @Body() body: { enabled?: boolean; label?: string; sortOrder?: number },
  ) {
    const updated = await this.prisma.paymentMethod.update({
      where: { id },
      data: {
        enabled: body.enabled,
        label: body.label,
        sortOrder: body.sortOrder,
      },
    });
    return updated;
  }

  @Get("landing-templates")
  @Roles("admin")
  async landingTemplates() {
    const items = await this.prisma.landingTemplate.findMany({
      orderBy: { createdAt: "desc" },
    });
    return { items };
  }

  @Get("landing-pages")
  @Roles("admin")
  async landingPages() {
    const items = await this.prisma.landingPage.findMany({
      orderBy: { createdAt: "desc" },
    });
    return { items };
  }

  @Get("landing-pages/:id")
  @Roles("admin")
  async landingPageById(@Param("id") id: string) {
    const page = await this.prisma.landingPage.findUnique({ where: { id } });
    if (!page) throw new NotFoundException("Page not found");
    return page;
  }

  @Post("landing-pages")
  @Roles("admin")
  async createLandingPage(
    @Body()
    body: {
      slug: string;
      title: string;
      seoTitle?: string;
      seoDescription?: string;
      templateId?: string;
      blocks?: any;
    },
  ) {
    const created = await this.prisma.landingPage.create({
      data: {
        slug: body.slug,
        title: body.title,
        seoTitle: body.seoTitle,
        seoDescription: body.seoDescription,
        templateId: body.templateId,
        blocks: body.blocks ?? [],
      },
    });
    return created;
  }

  @Patch("landing-pages/:id")
  @Roles("admin")
  async updateLandingPage(
    @Param("id") id: string,
    @Body()
    body: {
      title?: string;
      slug?: string;
      seoTitle?: string;
      seoDescription?: string;
      blocks?: any;
      status?: string;
    },
  ) {
    const updated = await this.prisma.landingPage.update({
      where: { id },
      data: {
        title: body.title ?? undefined,
        slug: body.slug ?? undefined,
        seoTitle: body.seoTitle ?? undefined,
        seoDescription: body.seoDescription ?? undefined,
        blocks: body.blocks ?? undefined,
        status: body.status ?? undefined,
      },
    });
    return updated;
  }

  @Post("landing-pages/:id/publish")
  @Roles("admin")
  async publishLandingPage(@Param("id") id: string) {
    const updated = await this.prisma.landingPage.update({
      where: { id },
      data: {
        status: "published",
        publishedAt: new Date(),
      },
    });
    return updated;
  }
}
