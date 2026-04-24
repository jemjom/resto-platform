import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderStatus, Prisma } from '@prisma/client';
import { OrdersGateway } from './orders.gateway';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private prisma: PrismaService,
    private ordersGateway: OrdersGateway,
  ) {}

  async create(userId: string, dto: CreateOrderDto) {
    // Validate products and calculate totals
    const productIds = dto.items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, available: true },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('One or more products are unavailable');
    }

    // Calculate subtotal
    let subtotal = 0;
    const orderItems = dto.items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) throw new BadRequestException(`Product ${item.productId} not found`);
      const unitPrice = Number(product.price);
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;
      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
        specialInstructions: item.specialInstructions,
      };
    });

    // Calculate delivery fee
    const deliveryFee = dto.type === 'DELIVERY' ? 3.90 : 0;

    // Apply promo code discount
    let discount = 0;
    if (dto.promoCode) {
      const promo = await this.prisma.promoCode.findUnique({
        where: { code: dto.promoCode.toUpperCase() },
      });
      if (promo && promo.active && (!promo.expiresAt || promo.expiresAt > new Date())) {
        if (promo.maxUses && promo.currentUses >= promo.maxUses) {
          throw new BadRequestException('Promo code has reached its maximum usage');
        }
        if (promo.minOrder && subtotal < Number(promo.minOrder)) {
          throw new BadRequestException(`Minimum order amount for this promo is ${promo.minOrder}€`);
        }
        if (promo.discountType === 'percentage') {
          discount = subtotal * (Number(promo.discountValue) / 100);
        } else {
          discount = Number(promo.discountValue);
        }
        // Update promo usage
        await this.prisma.promoCode.update({
          where: { id: promo.id },
          data: { currentUses: { increment: 1 } },
        });
      }
    }

    const total = subtotal + deliveryFee - discount;

    // Generate order number
    const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;

    // Create order with items
    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        userId,
        subtotal,
        deliveryFee,
        discount,
        total,
        status: OrderStatus.PENDING,
        type: dto.type,
        notes: dto.notes,
        promoCode: dto.promoCode?.toUpperCase(),
        items: { create: orderItems },
      },
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    this.logger.log(`Order ${orderNumber} created for user ${userId}`);
    return order;
  }

  async findAll(params: {
    userId?: string;
    status?: OrderStatus;
    page?: number;
    limit?: number;
  }) {
    const { userId, status, page = 1, limit = 20 } = params;
    const where: Prisma.OrderWhereInput = {};
    if (userId) where.userId = userId;
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          items: { include: { product: { select: { id: true, name: true, image: true } } } },
          user: { select: { id: true, name: true, email: true, phone: true } },
          payment: true,
          delivery: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.order.count({ where }),
    ]);

    return { data: orders, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, name: true, email: true, phone: true } },
        payment: true,
        delivery: { include: { address: true } },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto) {
    const order = await this.findOne(id);

    const updated = await this.prisma.order.update({
      where: { id },
      data: { status: dto.status },
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, name: true, email: true } },
        payment: true,
      },
    });

    // Notify via WebSocket
    this.ordersGateway.notifyOrderUpdate(updated);
    this.logger.log(`Order ${order.orderNumber} status → ${dto.status}`);

    return updated;
  }

  // ==================== STATISTICS ====================

  async getStats() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalOrders,
      todayOrders,
      monthlyRevenue,
      todayRevenue,
      pendingOrders,
      popularProducts,
      recentOrders,
    ] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.count({ where: { createdAt: { gte: todayStart } } }),
      this.prisma.order.aggregate({
        where: { createdAt: { gte: monthStart }, status: { not: OrderStatus.CANCELLED } },
        _sum: { total: true },
      }),
      this.prisma.order.aggregate({
        where: { createdAt: { gte: todayStart }, status: { not: OrderStatus.CANCELLED } },
        _sum: { total: true },
      }),
      this.prisma.order.count({ where: { status: OrderStatus.PENDING } }),
      this.prisma.orderItem.groupBy({
        by: ['productId'],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
      this.prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true } },
          items: { include: { product: { select: { name: true } } } },
        },
      }),
    ]);

    // Get product names for popular products
    const popularProductIds = popularProducts.map((p) => p.productId);
    const productNames = await this.prisma.product.findMany({
      where: { id: { in: popularProductIds } },
      select: { id: true, name: true },
    });

    return {
      totalOrders,
      todayOrders,
      monthlyRevenue: Number(monthlyRevenue._sum.total || 0),
      todayRevenue: Number(todayRevenue._sum.total || 0),
      pendingOrders,
      popularProducts: popularProducts.map((p) => ({
        productId: p.productId,
        name: productNames.find((pn) => pn.id === p.productId)?.name || 'Unknown',
        totalSold: p._sum.quantity,
      })),
      recentOrders,
    };
  }

  // Daily revenue for the last 30 days
  async getRevenueChart() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: { gte: thirtyDaysAgo },
        status: { not: OrderStatus.CANCELLED },
      },
      select: { createdAt: true, total: true },
    });

    // Group by day
    const dailyRevenue: Record<string, number> = {};
    orders.forEach((order) => {
      const day = order.createdAt.toISOString().split('T')[0];
      dailyRevenue[day] = (dailyRevenue[day] || 0) + Number(order.total);
    });

    return Object.entries(dailyRevenue)
      .map(([date, revenue]) => ({ date, revenue: Math.round(revenue * 100) / 100 }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
}
