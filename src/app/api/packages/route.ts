import { NextRequest } from 'next/server';
import * as packageService from "@/lib/services/package-service";
import { ok, failure } from "@/lib/utils/api-response";
import { membershipPackageSchema } from "@/lib/validation/package";

export async function GET(request: NextRequest) {
  try {
    const packages = await packageService.getPackages();
    return ok(packages);
  } catch (error) {
    return failure('Failed to fetch packages', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = membershipPackageSchema.parse(body);
    const Package = await packageService.createPackage(input);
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
    return failure('Failed to create package', 500, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
