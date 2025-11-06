import { Injectable, BadRequestException } from "@nestjs/common";

interface IntentPayload {
  amount: number;
  currency: string;
  returnUrl?: string;
}

@Injectable()
export class PaymentService {
  createCmiIntent(payload: IntentPayload) {
    const merchantId = process.env.CMI_MERCHANT_ID;
    if (!merchantId) throw new BadRequestException("CMI not configured");
    return {
      provider: "CMI",
      url: "https://cmi.example/checkout",
      payload,
    };
  }

  createPaypalIntent(payload: IntentPayload) {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    if (!clientId) throw new BadRequestException("PayPal not configured");
    return {
      provider: "PayPal",
      url: "https://paypal.example/checkout",
      payload,
    };
  }

  verifyCmiWebhook(body: any, headers: Record<string, string | string[] | undefined>): boolean {
    return true;
  }

  verifyPaypalWebhook(body: any, headers: Record<string, string | string[] | undefined>): boolean {
    return true;
  }
}
