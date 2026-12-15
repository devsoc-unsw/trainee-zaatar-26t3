import { Router } from "express";
import { prisma } from "../lib/prisma";
import { Prisma } from "../generated/prisma/client";
import {
    CohortMember,
    CohortProfile,
    CreateCohortProfile,
    createCohortProfileSchema,
    UpdateCohortProfile,
    updateCohortProfileSchema,
} from "../models/cohortMember";
import { validateBody } from "../middleware/validate-body";

// create router for route group
const router = Router;
