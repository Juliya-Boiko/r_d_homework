import 'dotenv/config';
import { In } from 'typeorm';
import { AppDataSource } from '../../data-source';
import { User } from '../users/user.entity';
import { Product } from '../products/product.entity';
import { Order } from '../orders/order.entity';
import { OrderItem } from '../orders/order-item.entity';
import { UserRole } from '../common/enums/user-role.enum';
import * as bcrypt from 'bcryptjs';

type SeedOrderItem = {
  id: string;
  productTitle: string;
  quantity: number;
};

type SeedOrder = {
  id: string;
  userEmail: string;
  items: SeedOrderItem[];
};

const usersSeed = [
  {
    email: 'alice@example.com',
    roles: [UserRole.USER],
    scopes: ['orders:read', 'orders:write', 'files:write'],
  },
  {
    email: 'bob@example.com',
    roles: [UserRole.SUPPORT],
    scopes: ['orders:read', 'payments:read', 'payments:write', 'products:images:write'],
  },
  {
    email: 'admin@example.com',
    roles: [UserRole.ADMIN],
    scopes: [
      'orders:read',
      'orders:write',
      'payments:read',
      'payments:write',
      'refunds:write',
      'products:images:write',
      'products:images:assign:any',
      'files:read:any',
    ],
  },
];

const productsSeed = [
  { title: 'Coffee Mug', price: '12.90', isActive: true },
  { title: 'Notebook', price: '6.50', isActive: true },
  { title: 'Desk Lamp', price: '38.00', isActive: true },
  { title: 'Mechanical Keyboard', price: '129.00', isActive: true },
  { title: 'Wireless Mouse', price: '45.00', isActive: true },
];

const ordersSeed: SeedOrder[] = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    userEmail: 'alice@example.com',
    items: [
      {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
        productTitle: 'Coffee Mug',
        quantity: 2,
      },
      {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
        productTitle: 'Mechanical Keyboard',
        quantity: 1,
      },
    ],
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    userEmail: 'bob@example.com',
    items: [
      {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
        productTitle: 'Notebook',
        quantity: 3,
      },
      {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
        productTitle: 'Wireless Mouse',
        quantity: 1,
      },
    ],
  },
];

export async function runSeed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seeding is disabled in production');
  }

  await AppDataSource.initialize();

  try {
    const usersRepository = AppDataSource.getRepository(User);
    const productsRepository = AppDataSource.getRepository(Product);
    const ordersRepository = AppDataSource.getRepository(Order);
    const orderItemsRepository = AppDataSource.getRepository(OrderItem);

    const passwordHash = await bcrypt.hash('password123', 10);
    await usersRepository.upsert(
      usersSeed.map((user) => ({ ...user, passwordHash })),
      ['email'],
    );
    await productsRepository.upsert(productsSeed, ['title']);

    const users = await usersRepository.find({
      where: { email: In(usersSeed.map((user) => user.email)) },
    });
    const usersByEmail = new Map(users.map((user) => [user.email, user]));

    const productTitles = productsSeed.map((product) => product.title);
    const products = await productsRepository.find({
      where: { title: In(productTitles) },
    });
    const productsByTitle = new Map(products.map((product) => [product.title, product]));

    const ordersToUpsert: Array<Partial<Order>> = [];
    const orderItemsToUpsert: Array<Partial<OrderItem>> = [];

    for (const orderSeed of ordersSeed) {
      const user = usersByEmail.get(orderSeed.userEmail);
      if (!user) {
        continue;
      }

      ordersToUpsert.push({
        id: orderSeed.id,
        userId: user.id,
      });

      for (const item of orderSeed.items) {
        const product = productsByTitle.get(item.productTitle);
        if (!product) {
          throw new Error(`Missing product: ${item.productTitle}`);
        }

        orderItemsToUpsert.push({
          id: item.id,
          orderId: orderSeed.id,
          productId: product.id,
          quantity: item.quantity,
          priceSnapshot: product.price,
        });
      }
    }

    if (ordersToUpsert.length > 0) {
      await ordersRepository.upsert(ordersToUpsert, ['id']);
    }

    if (orderItemsToUpsert.length > 0) {
      await orderItemsRepository.upsert(orderItemsToUpsert, ['id']);
    }
  } finally {
    await AppDataSource.destroy();
  }
}

if (require.main === module) {
  runSeed().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

// const usersSeed = [
//   { email: 'alice@example.com', role: UserRole.ADMIN },
//   { email: 'bob@example.com', role: UserRole.USER },
//   { email: 'charlie@example.com', role: UserRole.USER },
// ];

// const productNames = [
//   'Coffee Mug',
//   'Notebook',
//   'Desk Lamp',
//   'Mechanical Keyboard',
//   'Wireless Mouse',
//   'USB-C Cable',
//   'Webcam',
//   'Laptop Stand',
//   'Monitor 24"',
//   'Monitor 27"',
//   'Headphones',
//   'Microphone',
//   'Backpack',
//   'Water Bottle',
//   'Sticker Pack',
//   'T-Shirt',
//   'Hoodie',
//   'Pen Set',
//   'Mouse Pad',
//   'External SSD',
//   'Power Bank',
//   'Smart Plug',
//   'Smart Bulb',
//   'Router',
//   'Keyboard Wrist Rest',
// ];

// const productsSeed = productNames.map((title, index) => {
//   const basePrice = 5 + index * 3;
//   const lowStock = index % 5 === 0;
//   return {
//     title,
//     price: (basePrice + 0.99).toFixed(2),
//     isActive: true,
//     stock: lowStock ? 2 : 20,
//   };
// });

// const ordersSeed = [
//   {
//     id: '11111111-1111-1111-1111-111111111111',
//     userEmail: 'alice@example.com',
//     items: [
//       { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', productTitle: 'Coffee Mug', quantity: 1 },
//       {
//         id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
//         productTitle: 'Mechanical Keyboard',
//         quantity: 1,
//       },
//     ],
//   },
//   {
//     id: '22222222-2222-2222-2222-222222222222',
//     userEmail: 'bob@example.com',
//     items: [
//       { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', productTitle: 'Notebook', quantity: 2 },
//       { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', productTitle: 'Wireless Mouse', quantity: 1 },
//     ],
//   },
// ];

// async function seed() {
//   if (process.env.NODE_ENV === 'production') {
//     throw new Error('Seeding is disabled in production');
//   }

//   await AppDataSource.initialize();

//   try {
//     const usersRepository = AppDataSource.getRepository(User);
//     const productsRepository = AppDataSource.getRepository(Product);
//     const ordersRepository = AppDataSource.getRepository(Order);
//     const orderItemsRepository = AppDataSource.getRepository(OrderItem);

//     await usersRepository.upsert(usersSeed, ['email']);
//     await productsRepository.upsert(productsSeed, ['title']);

//     const users = await usersRepository.find({
//       where: { email: In(usersSeed.map((user) => user.email)) },
//     });
//     const usersByEmail = new Map(users.map((user) => [user.email, user]));

//     const productTitles = productsSeed.map((product) => product.title);
//     const products = await productsRepository.find({
//       where: { title: In(productTitles) },
//     });
//     const productsByTitle = new Map(products.map((product) => [product.title, product]));

//     const ordersToUpsert: Array<Partial<Order>> = [];
//     const orderItemsToUpsert: Array<Partial<OrderItem>> = [];

//     for (const orderSeed of ordersSeed) {
//       const user = usersByEmail.get(orderSeed.userEmail);
//       if (!user) {
//         continue;
//       }

//       ordersToUpsert.push({
//         id: orderSeed.id,
//         userId: user.id,
//       });

//       for (const item of orderSeed.items) {
//         const product = productsByTitle.get(item.productTitle);
//         if (!product) {
//           throw new Error(`Missing product: ${item.productTitle}`);
//         }

//         orderItemsToUpsert.push({
//           id: item.id,
//           orderId: orderSeed.id,
//           productId: product.id,
//           quantity: item.quantity,
//           priceSnapshot: product.price,
//         });
//       }
//     }

//     if (ordersToUpsert.length > 0) {
//       await ordersRepository.upsert(ordersToUpsert, ['id']);
//     }

//     if (orderItemsToUpsert.length > 0) {
//       await orderItemsRepository.upsert(orderItemsToUpsert, ['id']);
//     }
//   } finally {
//     await AppDataSource.destroy();
//   }
// }

// seed().catch((error) => {
//   console.error(error);
//   process.exit(1);
// });
