import { failure, ok } from "@/lib/utils/api-response";
import { renewSubscription } from "@/lib/services/subscription-service";

interface RouteParams {
  params: { subscriptionId: string };
}

export async function POST(_request: Request, { params }: RouteParams) {
  try {
    const result = await renewSubscription(params.subscriptionId);
    return ok(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("not found")) {
      return failure(error.message, 404);
    }

    return failure("Failed to renew subscription", 500, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
