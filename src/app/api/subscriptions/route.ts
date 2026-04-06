import { NextRequest } from 'next/server';
import * as subscriptionService from "@/lib/services/subscription-service";
import { ok, failure } from "@/lib/utils/api-response";
import { subscriptionSchema } from "@/lib/validation/subscription";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');
    const filter = searchParams.get('filter'); // 'active', 'expired', 'expiring'

    if (memberId) {
      const subscriptions = await subscriptionService.getMemberSubscriptions(memberId);
      return ok(subscriptions);
    }

    if (filter === 'active') {
      const subscriptions = await subscriptionService.getActiveSubscriptions();
      return ok(subscriptions);
    }

    if (filter === 'expired') {
      const subscriptions = await subscriptionService.getExpiredSubscriptions();
      return ok(subscriptions);
    }

    if (filter === 'expiring') {
      const daysParam = searchParams.get('days');
      const days = daysParam ? parseInt(daysParam, 10) : 7;
      const subscriptions = await subscriptionService.getExpiringSubscriptions(days);
      return ok(subscriptions);
    }

    return failure('Please provide memberId or filter parameter', 400);
  } catch (error) {
    return failure('Failed to fetch subscriptions', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = subscriptionSchema.parse(body);
    const subscription = await subscriptionService.createSubscription(input);
    return ok(subscription, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return failure('Invalid JSON request body', 400);
    }
    if (error instanceof Error && error.message.includes('Zod')) {
      return failure('Validation error', 422, {
        error: error.message,
      });
    }
    if (error instanceof Error && (error.message.includes('not found'))) {
      return failure(error.message, 404);
    }
    return failure('Failed to create subscription', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
