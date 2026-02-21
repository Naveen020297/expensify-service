import { z } from 'zod';

export const createGroupSchema = z.object({
    name: z.string().min(1),
    memberIds: z.array(z.string()),
});

export const updateGroupMembersSchema = z.object({
    members: z.array(z.object({
        userId: z.string(),
        isActive: z.boolean(),
    })).optional(),
    overrides: z.array(z.object({
        userId: z.string(),
        month: z.string().regex(/^\d{4}-\d{2}$/), // YYYY-MM
        isActive: z.boolean(),
    })).optional(),
});

export type CreateGroupDto = z.infer<typeof createGroupSchema>;
export type UpdateGroupMembersDto = z.infer<typeof updateGroupMembersSchema>;
