// Base URL of the ResumeBuilder .NET API. Set RESUME_API_URL to point at another environment.
export const RESUME_API_URL = (process.env.RESUME_API_URL || "https://freeresumebuilder.azurewebsites.net").replace(
  /\/+$/,
  "",
)
