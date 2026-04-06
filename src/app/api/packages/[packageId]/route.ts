import { NextRequest } from 'next/server';
import * as packageService from "@/lib/services/package-service";
import { ok, failure } from "@/lib/utils/api-response";
import { membershipPackageSchema } from "@/lib/validation/package";

interface RouteParams {
  params: { packageId: string };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { packageId } = params;
    const Package = await packageService.getPackageById(packageId);

    if (!Package) {
      return failure('Package not found', 404);
    }

    return ok(Package);
  } catch (error) {
    return failure('Failed to fetch package', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { packageId } = params;
    const body = await request.json();
    const input = membershipPackageSchema.partial().parse(body);
    const Package = await packageService.updatePackage(packageId, input);
    return ok(Package);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return failure('Invalid JSON request body', 400);
    }
    if (error instanceof Error && error.message.includes('Zod')) {
      return failure('Validation error', 422, {
        error: error.message,
      });
    }
    return failure('Failed to update package', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { packageId } = params;
    await packageService.deletePackage(packageId);
    return ok({ message: 'Package deleted successfully' });
  } catch (error) {
    if (error instanceof Error && error.message.includes('Cannot delete')) {
      return failure(error.message, 409);
    }
    return failure('Failed to delete package', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
