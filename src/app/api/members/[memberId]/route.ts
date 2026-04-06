import { NextRequest } from 'next/server';
import * as memberService from "@/lib/services/member-service";
import { ok, failure } from "@/lib/utils/api-response";
import { memberSchema } from "@/lib/validation/member";

interface RouteParams {
  params: { memberId: string };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { memberId } = params;
    const member = await memberService.getMemberById(memberId);

    if (!member) {
      return failure('Member not found', 404);
    }

    return ok(member);
  } catch (error) {
    return failure('Failed to fetch member', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { memberId } = params;
    const body = await request.json();
    const input = memberSchema.partial().parse(body);
    const member = await memberService.updateMember(memberId, input);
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
    return failure('Failed to update member', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { memberId } = params;
    await memberService.deleteMember(memberId);
    return ok({ message: 'Member deleted successfully' });
  } catch (error) {
    return failure('Failed to delete member', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
