import { NextRequest } from 'next/server';
import * as memberService from "@/lib/services/member-service";
import { ok, failure } from "@/lib/utils/api-response";
import { memberSchema } from "@/lib/validation/member";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    if (page < 1 || limit < 1 || limit > 500) {
      return failure('Invalid pagination parameters', 400);
    }

    const result = await memberService.getMembers(page, limit);
    return ok(result);
  } catch (error) {
    return failure('Failed to fetch members', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = memberSchema.parse(body);
    const member = await memberService.createMember(input);
    return ok(member);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return failure('Invalid JSON request body', 400);
    }
    if (error instanceof Error && error.message.includes('Zod')) {
      return failure('Validation error', 422, {
        error: error.message,
      });
    }
    return failure('Failed to create member', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
