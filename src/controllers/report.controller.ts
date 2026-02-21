import { Response, NextFunction } from 'express';
import reportService from '../services/report.service';
import { StatusCodes } from 'http-status-codes';
import { AuthRequest } from '../middleware/auth.middleware';

export class ReportController {
    async getPersonalSummary(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const summary = await reportService.getPersonalSummary(req.user!.id, req.query);
            res.status(StatusCodes.OK).json({ success: true, data: summary });
        } catch (error) {
            next(error);
        }
    }

    async getSharedSummary(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { groupId } = req.query;
            if (!groupId) {
                return res.status(StatusCodes.BAD_REQUEST).json({
                    success: false,
                    error: { code: 'MISSING_GROUP_ID', message: 'groupId is required' }
                });
            }
            const summary = await reportService.getSharedSummary(groupId as string, req.query);
            res.status(StatusCodes.OK).json({ success: true, data: summary });
        } catch (error) {
            next(error);
        }
    }

    async getOverviewSummary(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const summary = await reportService.getOverviewSummary(req.user!.id, req.query);
            res.status(StatusCodes.OK).json({ success: true, data: summary });
        } catch (error) {
            next(error);
        }
    }
}

export default new ReportController();
