import { auth } from "@/lib/auth";

function resolveCorsOrigin(requestOrigin: string | null) {
  const configured = process.env.ALLOWED_MOBILE_ORIGINS?.split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (!configured || configured.length === 0) {
    return "*";
  }

  if (requestOrigin && configured.includes(requestOrigin)) {
    return requestOrigin;
  }

  return configured[0];
}

export default auth((req) => {
  if (req.nextUrl.pathname.startsWith("/api/mobile/") && req.method === "OPTIONS") {
    const origin = resolveCorsOrigin(req.headers.get("origin"));
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        ...(origin !== "*" ? { Vary: "Origin" } : {}),
      },
    });
  }

  const isDoctorRoute = req.nextUrl.pathname.startsWith("/doctor/dashboard");
  const isLoggedIn = Boolean(req.auth?.user?.doctorId);

  if (isDoctorRoute && !isLoggedIn) {
    const loginUrl = new URL("/doctor/login", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return Response.redirect(loginUrl);
  }
});

export const config = {
  matcher: ["/doctor/dashboard/:path*", "/api/mobile/:path*"],
};
