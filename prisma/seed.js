const { PrismaClient } = require('@prisma/client');
const argon2 = require('argon2');

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'exec.office.ca@gmail.com';
  const adminPassword = 'Delete123$';

  const hashedPassword = await argon2.hash(adminPassword, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 2,
  });

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: 'ADMIN',
      password: hashedPassword,
    },
    create: {
      email: adminEmail,
      name: 'Central Bank Admin',
      password: hashedPassword,
      role: 'ADMIN',
      accounts: {
        create: {
          accountNumber: 'ADMIN-001',
          iban: 'US000000000000000000',
          balance: 0,
          availableBalance: 0,
        }
      }
    },
  });

  console.log('Admin created:', admin.email);

  // Create a sample user for testing
  const userEmail = 'client@example.com';
  const userPassword = 'Password123!';
  const hashedUserPassword = await argon2.hash(userPassword, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 2,
  });

  const user = await prisma.user.upsert({
    where: { email: userEmail },
    update: {},
    create: {
      email: userEmail,
      name: 'John Doe',
      password: hashedUserPassword,
      role: 'USER',
      tier: 'ELITE',
      accounts: {
        create: {
          accountNumber: 'SKB-' + Math.floor(Math.random() * 1000000000).toString().padStart(9, '0'),
          iban: 'US' + Math.floor(Math.random() * 1000000000000000000).toString().padStart(18, '0'),
          balance: 1000000.00, // Elite clients start with $1M in this sim? ;)
          availableBalance: 1000000.00,
        }
      }
    },
  });

  console.log('Sample user created:', user.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
