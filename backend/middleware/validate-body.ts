import type { Request, Response, NextFunction } from "express";
import { z } from "zod";

/**
 * Middleware that validates the body of a request against a specified Zod schema.
 * @param schema The schema to validate the body against.
 */
export const validateBody =
  (schema: z.ZodType) => (req: Request, res: Response, next: NextFunction) => {
    // Validate request body against zod schema.
    const result = schema.safeParse(req.body);

    // Check if the result failed.
    if (!result.success) {
      return res.status(422).json({
        code: 422,
        error: "Invalid request body provided.",
        details: z.flattenError(result.error),
      });
    }

    // Otherwise, replace the request body with the parsed data
    req.body = result.data;
    next();
  };
