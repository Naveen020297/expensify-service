import { Prisma, Group, GroupMember, GroupMemberOverride } from '@prisma/client';
import prisma from '../database/prisma';

export class GroupRepository {
    async create(data: Prisma.GroupCreateInput): Promise<Group & { members: GroupMember[] }> {
        return prisma.group.create({
            data,
            include: { members: true },
        });
    }

    async findMany(where: Prisma.GroupWhereInput): Promise<(Group & { members: GroupMember[] })[]> {
        return prisma.group.findMany({
            where,
            include: { members: true },
        });
    }

    async findById(id: string): Promise<(Group & { members: (GroupMember & { user: any })[] }) | null> {
        return prisma.group.findUnique({
            where: { id },
            include: {
                members: {
                    include: {
                        user: true
                    }
                }
            },
        });
    }

    async updateMembers(groupId: string, members: { userId: string; isActive: boolean }[]) {
        // This is a simple implementation, ideally use a transaction or upsert
        for (const member of members) {
            await prisma.groupMember.upsert({
                where: { groupId_userId: { groupId, userId: member.userId } },
                update: { isActive: member.isActive },
                create: { groupId, userId: member.userId, isActive: member.isActive },
            });
        }
        return this.findById(groupId);
    }

    async addOverride(data: Prisma.GroupMemberOverrideUncheckedCreateInput) {
        return prisma.groupMemberOverride.upsert({
            where: {
                groupId_userId_month: {
                    groupId: data.groupId,
                    userId: data.userId,
                    month: data.month
                }
            },
            update: { isActive: data.isActive },
            create: data,
        });
    }
}

export default new GroupRepository();
