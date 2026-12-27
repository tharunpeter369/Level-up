import { DashboardResponseSchema } from "@skillforge/shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import type { DashboardService } from "./dashboard.service.ts";

export const dashboardRoutes: FastifyPluginAsyncZod<{ service: DashboardService }> = async (
  app,
  { service },
) => {
  app.get("/me/dashboard", { schema: { response: { 200: DashboardResponseSchema } } }, (request) =>
    service.get(request.userId),
  );
};
