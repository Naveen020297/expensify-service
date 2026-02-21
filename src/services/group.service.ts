import groupRepository from '../repositories/group.repository';
import { CreateGroupDto, UpdateGroupMembersDto } from '../validators/group.validator';

export class GroupService {
    async createGroup(ownerId: string, data: CreateGroupDto) {
        // Current user is always a member
        const memberIds = Array.from(new Set([...data.memberIds, ownerId]));

        return groupRepository.create({
            name: data.name,
            owner: { connect: { id: ownerId } },
            members: {
                create: memberIds.map(userId => ({ userId, isActive: true })),
            },
        });
    }

    async getGroups(userId?: string) {
        const where: any = {};
        if (userId) {
            where.members = {
                some: { userId }
            };
        }

        const items = await groupRepository.findMany(where);
        return { items };
    }

    async getGroupById(id: string) {
        return groupRepository.findById(id);
    }

    async updateMembers(groupId: string, data: UpdateGroupMembersDto) {
        if (data.members) {
            return groupRepository.updateMembers(groupId, data.members);
        }

        if (data.overrides) {
            for (const override of data.overrides) {
                await groupRepository.addOverride({
                    groupId,
                    userId: override.userId,
                    month: override.month,
                    isActive: override.isActive,
                });
            }
            return groupRepository.findById(groupId);
        }
    }
}

export default new GroupService();
