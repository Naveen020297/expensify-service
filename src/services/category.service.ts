import { CategoryType, IconType } from '@prisma/client';
import categoryRepository from '../repositories/category.repository';
import { CreateCategoryDto } from '../validators/category.validator';

export class CategoryService {
    async getCategories(type?: CategoryType, parentId?: string) {
        const where: any = {};
        if (type) where.type = type;
        if (parentId) where.parentId = parentId;

        const items = await categoryRepository.findMany(where);
        return { items };
    }

    async createCategory(userId: string, data: CreateCategoryDto) {
        const iconLetter = data.name.charAt(0).toUpperCase();

        const createData: any = {
            name: data.name,
            type: data.type,
            isCustom: true,
            iconType: IconType.LETTER,
            iconLetter: iconLetter,
        };

        if (data.parentId) {
            createData.parent = { connect: { id: data.parentId } };
        }

        if (userId) {
            createData.creator = { connect: { id: userId } };
        }

        return categoryRepository.create(createData);
    }
}

export default new CategoryService();
