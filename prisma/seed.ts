import { PrismaClient, CategoryType, IconType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding categories...');

    const categories = [
        {
            name: 'Vegetables',
            type: CategoryType.PERSONAL,
            iconType: IconType.IMAGE,
            iconImageUrl: 'https://cdn-icons-png.flaticon.com/512/2329/2329865.png',
            isCustom: false,
        },
        {
            name: 'Electricity',
            type: CategoryType.PERSONAL,
            iconType: IconType.IMAGE,
            iconImageUrl: 'https://cdn-icons-png.flaticon.com/512/2736/2736140.png',
            isCustom: false,
        },
        {
            name: 'Rent',
            type: CategoryType.SHARED,
            iconType: IconType.IMAGE,
            iconImageUrl: 'https://cdn-icons-png.flaticon.com/512/602/602175.png',
            isCustom: false,
        },
        {
            name: 'Groceries',
            type: CategoryType.SHARED,
            iconType: IconType.IMAGE,
            iconImageUrl: 'https://cdn-icons-png.flaticon.com/512/3724/3724720.png',
            isCustom: false,
        },
    ];

    for (const cat of categories) {
        await prisma.category.upsert({
            where: { id: cat.name.toLowerCase() }, // Using name lower as ID for built-ins if they don't exist
            update: {},
            create: {
                id: cat.name.toLowerCase().substring(0, 10),
                ...cat,
            },
        });
    }

    console.log('Seed completed.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
