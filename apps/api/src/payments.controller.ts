import { Body, Controller, Headers, Post } from "@nestjs/common";
import { PaymentService } from "./payment.service";

@Controller("payments")
export class PaymentsController {
  constructor(private payments: PaymentService) {}

  @Post("webhook/cmi")
  async cmiWebhook(@Body() body: any, @Headers() headers: Record<string, string | string[]>) {
    const ok = this.payments.verifyCmiWebhook(body, headers);
    return { ok };
  }

  @Post("webhook/paypal")
  async paypalWebhook(@Body() body: any, @Headers() headers: Record<string, string | string[]>) {
    const ok = this.payments.verifyPaypalWebhook(body, headers);
    return { ok };
  }
}
