import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Controller("addresses")
export class AddressesController {
  constructor(private prisma: PrismaService) {}

  private async resolveUserId(req: any): Promise<string> {
    const header = (req.headers["x-user-id"] || req.headers["x-user"]) as string | undefined;
    if (header) return header;
    const first = await this.prisma.user.findFirst();
    if (first) return first.id;
    const created = await this.prisma.user.create({
      data: { phone: "+212600000001", name: "Leek Demo", roles: ["customer"] },
    });
    return created.id;
  }

  @Get()
  async list(@Req() req: any) {
    const userId = await this.resolveUserId(req);
    const items = await this.prisma.address.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return { items };
  }

  @Post()
  async create(
    @Req() req: any,
    @Body()
    body: {
      label?: string;
      line1: string;
      line2?: string;
      city: string;
      notes?: string;
    },
  ) {
    const userId = await this.resolveUserId(req);
    const address = await this.prisma.address.create({
      data: {
        userId,
        label: body.label,
        line1: body.line1,
        line2: body.line2,
        city: body.city,
        notes: body.notes,
      },
    });
    return address;
  }

  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body()
    body: {
      label?: string;
      line1?: string;
      line2?: string;
      city?: string;
      notes?: string;
    },
  ) {
    const address = await this.prisma.address.update({
      where: { id },
      data: {
        label: body.label ?? undefined,
        line1: body.line1 ?? undefined,
        line2: body.line2 ?? undefined,
        city: body.city ?? undefined,
        notes: body.notes ?? undefined,
      },
    });
    return address;
  }

  @Delete(":id")
  async remove(@Param("id") id: string) {
    await this.prisma.address.delete({ where: { id } });
    return { ok: true };
  }
}
