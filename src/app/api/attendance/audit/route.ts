import { failure, ok } from "@/lib/utils/api-response";
import { getAuditTrail } from "@/lib/services/access-audit-service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Number(searchParams.get("limit") ?? "20");
    const onlyDenied = searchParams.get("onlyDenied") === "true";
    const onlyUnknown = searchParams.get("onlyUnknown") === "true";

    const events = await getAuditTrail({
      limit: Number.isFinite(limit) ? limit : 20,
      onlyDenied,
      onlyUnknown,
    });

    return ok({ events });
  } catch (error) {
    return failure("Failed to fetch attendance audit", 500, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
