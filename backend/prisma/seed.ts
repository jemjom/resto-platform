import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@bistro.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@bistro.com',
      password: adminPassword,
      role: Role.ADMIN,
      phone: '+33100000000',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create test client
  const clientPassword = await bcrypt.hash('Client123!', 12);
  const client = await prisma.user.upsert({
    where: { email: 'client@test.com' },
    update: {},
    create: {
      name: 'Jean Dupont',
      email: 'client@test.com',
      password: clientPassword,
      role: Role.CLIENT,
      phone: '+33612345678',
    },
  });
  console.log('✅ Client user created:', client.email);

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'entrees' },
      update: {},
      create: { name: 'Entrées', slug: 'entrees', description: 'Pour bien commencer votre repas', sortOrder: 1 },
    }),
    prisma.category.upsert({
      where: { slug: 'plats' },
      update: {},
      create: { name: 'Plats principaux', slug: 'plats', description: 'Nos plats signatures', sortOrder: 2 },
    }),
    prisma.category.upsert({
      where: { slug: 'burgers' },
      update: {},
      create: { name: 'Burgers', slug: 'burgers', description: 'Burgers artisanaux', sortOrder: 3 },
    }),
    prisma.category.upsert({
      where: { slug: 'pizzas' },
      update: {},
      create: { name: 'Pizzas', slug: 'pizzas', description: 'Pizzas artisanales au feu de bois', sortOrder: 4 },
    }),
    prisma.category.upsert({
      where: { slug: 'desserts' },
      update: {},
      create: { name: 'Desserts', slug: 'desserts', description: 'Finissez en beauté', sortOrder: 5 },
    }),
    prisma.category.upsert({
      where: { slug: 'boissons' },
      update: {},
      create: { name: 'Boissons', slug: 'boissons', description: 'Fraîches et savoureuses', sortOrder: 6 },
    }),
  ]);
  console.log('✅ Categories created:', categories.length);

  // Create products
  const products = [
    // Entrées
    { name: 'Salade Caesar', slug: 'salade-caesar', description: 'Laitue romaine, croûtons, parmesan, sauce Caesar maison', price: 9.90, categoryId: categories[0].id, popular: true, preparationTime: 10, allergens: ['gluten', 'lactose', 'oeufs'] },
    { name: 'Soupe à l\'oignon', slug: 'soupe-oignon', description: 'Soupe gratinée traditionnelle avec croûtons et gruyère', price: 8.50, categoryId: categories[0].id, preparationTime: 5 },
    { name: 'Bruschetta', slug: 'bruschetta', description: 'Pain grillé, tomates fraîches, basilic, huile d\'olive', price: 7.90, categoryId: categories[0].id, preparationTime: 8, allergens: ['gluten'] },
    
    // Plats principaux
    { name: 'Steak Frites', slug: 'steak-frites', description: 'Entrecôte 300g, frites maison, sauce au poivre', price: 22.90, categoryId: categories[1].id, popular: true, preparationTime: 25 },
    { name: 'Saumon Grillé', slug: 'saumon-grille', description: 'Pavé de saumon, légumes de saison, riz basmati', price: 19.90, categoryId: categories[1].id, preparationTime: 20, allergens: ['poisson'] },
    { name: 'Risotto aux Champignons', slug: 'risotto-champignons', description: 'Risotto crémeux aux champignons forestiers et parmesan', price: 16.90, categoryId: categories[1].id, popular: true, preparationTime: 20, allergens: ['lactose'] },
    { name: 'Poulet Rôti', slug: 'poulet-roti', description: 'Demi-poulet rôti aux herbes, pommes de terre grenaille', price: 17.50, categoryId: categories[1].id, preparationTime: 15 },

    // Burgers
    { name: 'Classic Burger', slug: 'classic-burger', description: 'Steak haché 180g, cheddar, salade, tomate, oignons, frites', price: 14.90, categoryId: categories[2].id, popular: true, preparationTime: 15, allergens: ['gluten', 'lactose'] },
    { name: 'Cheese Bacon Burger', slug: 'cheese-bacon-burger', description: 'Double steak, bacon croustillant, cheddar fondant, sauce BBQ', price: 17.90, categoryId: categories[2].id, preparationTime: 18, allergens: ['gluten', 'lactose'] },
    { name: 'Veggie Burger', slug: 'veggie-burger', description: 'Galette de légumes, avocat, roquette, sauce tahini', price: 13.90, categoryId: categories[2].id, preparationTime: 15, allergens: ['gluten', 'sesame'] },

    // Pizzas
    { name: 'Margherita', slug: 'pizza-margherita', description: 'Sauce tomate, mozzarella, basilic frais', price: 12.90, categoryId: categories[3].id, popular: true, preparationTime: 12, allergens: ['gluten', 'lactose'] },
    { name: 'Quatre Fromages', slug: 'pizza-quatre-fromages', description: 'Mozzarella, gorgonzola, chèvre, parmesan', price: 15.90, categoryId: categories[3].id, preparationTime: 12, allergens: ['gluten', 'lactose'] },
    { name: 'Diavola', slug: 'pizza-diavola', description: 'Sauce tomate, mozzarella, salami piquant, olives', price: 14.90, categoryId: categories[3].id, preparationTime: 12, allergens: ['gluten', 'lactose'] },

    // Desserts
    { name: 'Tiramisu', slug: 'tiramisu', description: 'Le classique italien au café et mascarpone', price: 8.90, categoryId: categories[4].id, popular: true, preparationTime: 5, allergens: ['lactose', 'oeufs', 'gluten'] },
    { name: 'Crème Brûlée', slug: 'creme-brulee', description: 'Crème à la vanille, caramel croustillant', price: 7.90, categoryId: categories[4].id, preparationTime: 5, allergens: ['lactose', 'oeufs'] },
    { name: 'Fondant au Chocolat', slug: 'fondant-chocolat', description: 'Moelleux au chocolat noir intense, cœur coulant', price: 9.50, categoryId: categories[4].id, popular: true, preparationTime: 8, allergens: ['gluten', 'lactose', 'oeufs'] },
    { name: 'Tarte aux Pommes', slug: 'tarte-pommes', description: 'Tarte fine aux pommes, boule de glace vanille', price: 8.50, categoryId: categories[4].id, preparationTime: 5, allergens: ['gluten', 'lactose'] },

    // Boissons
    { name: 'Coca-Cola', slug: 'coca-cola', description: 'Coca-Cola 33cl', price: 3.50, categoryId: categories[5].id, preparationTime: 1 },
    { name: 'Limonade Artisanale', slug: 'limonade-artisanale', description: 'Limonade fraîche au citron et menthe', price: 4.90, categoryId: categories[5].id, popular: true, preparationTime: 3 },
    { name: 'Jus d\'Orange Pressé', slug: 'jus-orange', description: 'Oranges pressées minute', price: 5.50, categoryId: categories[5].id, preparationTime: 3 },
    { name: 'Café Espresso', slug: 'cafe-espresso', description: 'Expresso corsé, grains torréfiés maison', price: 2.50, categoryId: categories[5].id, preparationTime: 2 },
    { name: 'Bière Artisanale', slug: 'biere-artisanale', description: 'IPA locale 33cl', price: 6.90, categoryId: categories[5].id, preparationTime: 1 },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product as any,
    });
  }
  console.log('✅ Products created:', products.length);

  // Create promo codes
  await prisma.promoCode.upsert({
    where: { code: 'BIENVENUE' },
    update: {},
    create: {
      code: 'BIENVENUE',
      discountType: 'percentage',
      discountValue: 10,
      minOrder: 20,
      maxUses: 100,
      active: true,
    },
  });
  await prisma.promoCode.upsert({
    where: { code: 'LIVRAISON' },
    update: {},
    create: {
      code: 'LIVRAISON',
      discountType: 'fixed',
      discountValue: 3.90,
      minOrder: 15,
      active: true,
    },
  });
  console.log('✅ Promo codes created');

  // Create address for test client
  await prisma.address.upsert({
    where: { id: 'seed-address-1' },
    update: {},
    create: {
      id: 'seed-address-1',
      userId: client.id,
      street: '123 Rue de la Gastronomie',
      city: 'Paris',
      postalCode: '75001',
      country: 'France',
      isDefault: true,
      latitude: 48.8566,
      longitude: 2.3522,
    },
  });
  console.log('✅ Test address created');

  console.log('\n🎉 Database seeded successfully!');
  console.log('📧 Admin login: admin@bistro.com / Admin123!');
  console.log('📧 Client login: client@test.com / Client123!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
