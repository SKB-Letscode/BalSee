import { listOrders } from "@/lib/orders";
import { studioGuard } from "@/lib/studio-auth";

export async function GET(request: Request) {
  const denied = await studioGuard(request);
  if (denied) return denied;
  const orders = await listOrders();
  return Response.json({ orders });
}
