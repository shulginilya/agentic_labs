import { defineAgent } from "eve";

export default defineAgent({
  description: "Starter assistant for agentic_labs.",
  // Routed through the Vercel AI Gateway: needs AI_GATEWAY_API_KEY, or a project
  // linked with `eve link` (Vercel OIDC). Switch models here.
  model: "nvidia/nemotron-3.5-lightning-free",
});
