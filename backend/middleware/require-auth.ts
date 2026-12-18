import { auth } from "../lib/auth";
import type { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";

/**
 * Middleware that sends 401 is user isn't signed in, otherwise attaches them
 * to req.authUser for routes to use. Stack permission checks after it.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  // Get current session
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session?.user) {
    res.status(401).json({
      code: 401,
      message: "You must be signed in.",
    });
    return;
  }

  // Make available to every route after this
  req.authUser = session.user;
  req.authSession = session.session;
  next();
}
