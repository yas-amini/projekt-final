function getConfig(env = process.env) {
  const production = env.NODE_ENV === "production";
  if (env.PUBLIC_DEMO && !["true", "false"].includes(env.PUBLIC_DEMO)) {
    throw new Error("PUBLIC_DEMO must be true or false.");
  }
  const port = Number(env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }
  return {
    production,
    // Production can never accidentally enable the unauthenticated local admin.
    publicDemo: production || env.PUBLIC_DEMO === "true",
    host: env.HOST || (production ? "0.0.0.0" : "localhost"),
    port,
  };
}

module.exports = { getConfig };
