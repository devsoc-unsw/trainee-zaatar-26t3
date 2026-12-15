import type { auth } from "../lib/auth";

type AuthUser = typeof auth.$Infer.Session.user;
type AuthSession = typeof auth.$Infer.Session.session;

declare global {
    namespace Express {
        interface Request {
            authUser?: AuthSession["user"];
            authSession?: AuthSession["session"];
        }
    }
}

export {};