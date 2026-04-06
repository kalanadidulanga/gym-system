import { NextRequest } from 'next/server';
import * as onboardingService from "@/lib/services/member-onboarding-service";
import { ok, failure } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await onboardingService.onboardMember(body);
    return ok(result, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return failure('Invalid JSON request body', 400);
    }
    if (error instanceof Error && error.message.includes('Zod')) {
      return failure('Validation error', 422, {
        error: error.message,
      });
    }
    if (error instanceof Error && error.message.includes('not found')) {
      return failure(error.message, 404);
    }
    if (error instanceof Error && error.message.includes('already')) {
      return failure(error.message, 409);
    }
    return failure('Failed to onboard member', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');

    if (!memberId) {
      return failure('memberId query parameter is required', 400);
    }

    const summary = await onboardingService.getOnboardingSummary(memberId);
    return ok(summary);
  } catch (error) {
    if (error instanceof Error && error.message.includes('not found')) {
      return failure(error.message, 404);
    }
    return failure('Failed to fetch onboarding summary', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
