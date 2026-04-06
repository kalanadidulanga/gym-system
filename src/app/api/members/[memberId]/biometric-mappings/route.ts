import { NextRequest } from 'next/server';
import * as biometricService from "@/lib/services/biometric-mapping-service";
import { ok, failure } from "@/lib/utils/api-response";
import { z } from 'zod';

const createMappingSchema = z.object({
  deviceId: z.string().min(1),
  deviceUserId: z.string().min(1),
});

interface RouteParams {
  params: { memberId: string };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { memberId } = params;
    const mappings = await biometricService.getMemberBiometricMappings(memberId);
    return ok(mappings);
  } catch (error) {
    return failure('Failed to fetch biometric mappings', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { memberId } = params;
    const body = await request.json();
    const input = createMappingSchema.parse(body);

    const mapping = await biometricService.createBiometricMapping(
      memberId,
      input.deviceId,
      input.deviceUserId
    );

    return ok(mapping, { status: 201 });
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
    return failure('Failed to create biometric mapping', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
