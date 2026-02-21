import { Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import groupService from '../services/group.service';
import { createGroupSchema, updateGroupMembersSchema } from '../validators/group.validator';
import { AuthRequest } from '../middleware/auth.middleware';

export class GroupController {
    async createGroup(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const validatedData = createGroupSchema.parse(req.body);
            const ownerId = req.user!.id;

            const result = await groupService.createGroup(ownerId, validatedData);
            res.status(StatusCodes.CREATED).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    async getGroups(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.id;
            const result = await groupService.getGroups(userId); // Filter by the user's membership
            res.status(StatusCodes.OK).json({ success: true, data: result.items });
        } catch (error) {
            next(error);
        }
    }

    async getGroupById(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const group = await groupService.getGroupById(id);
            if (!group) {
                return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Group not found' });
            }
            res.status(StatusCodes.OK).json({ success: true, data: group });
        } catch (error) {
            next(error);
        }
    }

    async updateMembers(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const validatedData = updateGroupMembersSchema.parse(req.body);

            const result = await groupService.updateMembers(id as string, validatedData);
            res.status(StatusCodes.OK).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }
}

export default new GroupController();
