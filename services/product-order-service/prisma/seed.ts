import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.product.count();
  if (count > 0) {
    console.log('Products already seeded');
    return;
  }

  await prisma.product.createMany({
    data: [
      { name: 'Laptop', description: 'Simple laptop', price: 799.99 },
      { name: 'Headphones', description: 'Noise cancelling', price: 199.99 },
      { name: 'Mouse', description: 'Wireless mouse', price: 39.99 },
    ],
  });

  console.log('Seeded products');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
