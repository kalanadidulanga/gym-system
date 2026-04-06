import { failure, ok } from "@/lib/utils/api-response";
import { listAttendanceSessions } from "@/lib/services/attendance-session-service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get("memberId") ?? undefined;
    const limit = Number(searchParams.get("limit") ?? "20");
    const statusParam = searchParams.get("status");
    const status = statusParam === "open" || statusParam === "closed" ? statusParam : undefined;

    const sessions = await listAttendanceSessions({
      memberId,
      limit: Number.isFinite(limit) ? limit : 20,
      status,
    });

    return ok({ sessions });
  } catch (error) {
    return failure("Failed to fetch attendance sessions", 500, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
