import { defineAgent } from "eve";

export default defineAgent({
  description: "Starter assistant for agentic_labs.",
  // Routed through the Vercel AI Gateway: needs AI_GATEWAY_API_KEY, or a project
  // linked with `eve link` (Vercel OIDC). Switch models here.
  model: "anthropic/claude-opus-5.5",
});
