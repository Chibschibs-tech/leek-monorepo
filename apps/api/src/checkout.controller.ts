import { Body, Controller, Post } from "@nestjs/common";
import { PrismaService } from "./prisma.service";
import { PaymentService } from "./payment.service";

@Controller("checkout")
export class CheckoutController {
  constructor(
    private prisma: PrismaService,
    private payments: PaymentService,
  ) {}

  @Post("intent")
  async createIntent(
    @Body()
    body: {
      amount: number;
      currency?: string;
      returnUrl?: string;
      provider?: "cod" | "CMI" | "PayPal";
    },
  ) {
    const currency = body.currency || "MAD";
    const provider = body.provider || "cod";

    if (!body.amount || body.amount <= 0) {
      throw new Error("Invalid amount");
    }

    if (provider === "cod") {
      return {
        provider: "cod",
        status: "ok",
      };
    }

    const paymentMethod = await this.prisma.paymentMethod.findUnique({
      where: { code: provider.toLowerCase() },
    });
    if (!paymentMethod || !paymentMethod.enabled) {
      throw new Error("Payment method disabled");
    }

    const intent = await this.prisma.paymentIntent.create({
      data: {
        provider,
        status: "requires_payment",
        amountMAD: body.amount,
        returnUrl: body.returnUrl || "",
        webhookState: {},
      },
    });

    const payload = { amount: body.amount, currency, returnUrl: body.returnUrl };
    const providerPayload =
      provider === "CMI"
        ? this.payments.createCmiIntent(payload)
        : this.payments.createPaypalIntent(payload);

    return { intentId: intent.id, ...providerPayload };
  }
}
