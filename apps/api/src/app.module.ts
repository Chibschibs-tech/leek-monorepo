import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { PrismaService } from "./prisma.service";
import { ConfigController } from "./config.controller";
import { CatalogController } from "./catalog.controller";
import { CheckoutController } from "./checkout.controller";
import { OrdersController } from "./orders.controller";
import { PaymentsController } from "./payments.controller";
import { AdminController } from "./admin.controller";
import { AddressesController } from "./addresses.controller";
import { PagesController } from "./pages.controller";
import { CartController } from "./cart.controller";
import { PaymentService } from "./payment.service";
import { OrderStateService } from "./state-machine.service";
import { RedisLockService } from "./redis-lock.service";
import { RolesGuard } from "./roles.guard";

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [
    ConfigController,
    CatalogController,
    CheckoutController,
    OrdersController,
    PaymentsController,
    AdminController,
    AddressesController,
    PagesController,
    CartController,
  ],
  providers: [
    PrismaService,
    PaymentService,
    OrderStateService,
    RedisLockService,
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
