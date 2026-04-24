import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersGateway } from '../orders/orders.gateway';
import { PaymentStatus, OrderStatus } from '@prisma/client';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
    private ordersGateway: OrdersGateway,
  ) {
    this.stripe = new Stripe(this.config.get<string>('STRIPE_SECRET_KEY')!, {
      apiVersion: '2025-03-31.basil',
    });
  }

  async createCheckoutSession(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } }, user: true },
    });

    if (!order) throw new BadRequestException('Order not found');
    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Order already processed');
    }

    // Create line items for Stripe
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = order.items.map((item) => ({
      price_data: {
        currency: 'eur',
        product_data: {
          name: item.product.name,
          description: item.product.description || undefined,
          images: item.product.image ? [`${this.config.get('FRONTEND_URL')}${item.product.image}`] : [],
        },
        unit_amount: Math.round(Number(item.unitPrice) * 100), // Stripe uses cents
      },
      quantity: item.quantity,
    }));

    // Add delivery fee if applicable
    if (Number(order.deliveryFee) > 0) {
      lineItems.push({
        price_data: {
          currency: 'eur',
          product_data: { name: 'Frais de livraison' },
          unit_amount: Math.round(Number(order.deliveryFee) * 100),
        },
        quantity: 1,
      });
    }

    // Create Stripe Checkout Session
    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${this.config.get('FRONTEND_URL')}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order_id=${orderId}`,
      cancel_url: `${this.config.get('FRONTEND_URL')}/checkout/cancel?order_id=${orderId}`,
      customer_email: order.user.email,
      metadata: { orderId },
      ...(Number(order.discount) > 0
        ? {
            discounts: [
              {
                coupon: await this.createStripeCoupon(Number(order.discount)),
              },
            ],
          }
        : {}),
    });

    // Save payment record
    await this.prisma.payment.create({
      data: {
        orderId,
        stripeSessionId: session.id,
        amount: Number(order.total),
        currency: 'eur',
        status: PaymentStatus.PENDING,
      },
    });

    this.logger.log(`Checkout session created for order ${order.orderNumber}: ${session.id}`);

    return { sessionId: session.id, url: session.url };
  }

  async handleWebhook(payload: Buffer, signature: string) {
    const webhookSecret = this.config.get<string>('STRIPE_WEBHOOK_SECRET')!;

    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch (err) {
      this.logger.error(`Webhook signature verification failed: ${err}`);
      throw new BadRequestException('Invalid webhook signature');
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await this.handlePaymentSuccess(session);
        break;
      }
      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        await this.handlePaymentFailed(session);
        break;
      }
    }

    return { received: true };
  }

  async verifySession(sessionId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { stripeSessionId: sessionId },
      include: { order: true },
    });
    return payment;
  }

  private async handlePaymentSuccess(session: Stripe.Checkout.Session) {
    const orderId = session.metadata?.orderId;
    if (!orderId) return;

    // Update payment status
    await this.prisma.payment.update({
      where: { stripeSessionId: session.id },
      data: {
        status: PaymentStatus.SUCCEEDED,
        stripePaymentIntentId: session.payment_intent as string,
      },
    });

    // Update order status
    const order = await this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.CONFIRMED },
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    // Notify via WebSocket
    this.ordersGateway.notifyOrderUpdate(order);
    this.ordersGateway.notifyNewOrder(order);

    this.logger.log(`Payment succeeded for order ${order.orderNumber}`);
  }

  private async handlePaymentFailed(session: Stripe.Checkout.Session) {
    const orderId = session.metadata?.orderId;
    if (!orderId) return;

    await this.prisma.payment.update({
      where: { stripeSessionId: session.id },
      data: { status: PaymentStatus.FAILED },
    });

    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.CANCELLED },
    });

    this.logger.log(`Payment failed for order ${orderId}`);
  }

  private async createStripeCoupon(amount: number): Promise<string> {
    const coupon = await this.stripe.coupons.create({
      amount_off: Math.round(amount * 100),
      currency: 'eur',
      duration: 'once',
    });
    return coupon.id;
  }
}
