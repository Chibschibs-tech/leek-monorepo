import { Controller, Get, NotFoundException, Param } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Controller("pages")
export class PagesController {
  constructor(private prisma: PrismaService) {}

  @Get(":slug")
  async bySlug(@Param("slug") slug: string) {
    const page = await this.prisma.landingPage.findUnique({
      where: { slug },
    });
    if (!page || page.status !== "published") {
      throw new NotFoundException("Page not found");
    }
    return page;
  }
}
