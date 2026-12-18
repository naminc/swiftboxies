import { Request, Response } from "express";
import {
  cleanupRetainedData,
  getCleanupStats
} from "../services/cleanup.service";
import { ApiResponse } from "../utils/api-response";
import { AsyncHandler } from "../utils/async-handler";
import { ApiError } from "../utils/api-error";

export const getCleanupStatsController = AsyncHandler(
  async (_req: Request, res: Response) => {
    return ApiResponse.ok(
      res,
      "Cleanup stats fetched",
      await getCleanupStats()
    );
  }
);

export const runCleanupController = AsyncHandler(
  async (_req: Request, res: Response) => {
    const result = await cleanupRetainedData();
    if (!result)
      throw ApiError.conflict("Cleanup already ran during this request");
    return ApiResponse.ok(res, "Cleanup completed", result);
  }
);
