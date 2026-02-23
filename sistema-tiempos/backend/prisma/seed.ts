import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const ROLES = ['ADMINISTRADOR', 'PROFESIONAL', 'DIRECTOR', 'CONTABILIDAD'] as const;
const PASSWORD = 'elico123';

const USERS: { email: string; firstName: string; lastName: string; roles: (typeof ROLES)[number][] }[] = [
  { email: 'admin@sistema-tiempos.com', firstName: 'Admin', lastName: 'Sistema', roles: ['ADMINISTRADOR'] },
  { email: 'juan.perez@elico.com', firstName: 'Juan', lastName: 'Pérez', roles: ['PROFESIONAL'] },
  { email: 'director@sistema-tiempos.com', firstName: 'Director', lastName: 'Aprobador', roles: ['DIRECTOR'] },
  { email: 'contabilidad@sistema-tiempos.com', firstName: 'Contabilidad', lastName: 'Nómina', roles: ['CONTABILIDAD'] },
];

async function main() {
  for (const name of ROLES) {
    await prisma.roles.upsert({
      where: { name },
      create: { name, description: name },
      update: {},
    });
  }

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  for (const { email, firstName, lastName, roles } of USERS) {
    const existing = await prisma.users.findUnique({ where: { email } });
    if (!existing) {
      const roleIds = await Promise.all(
        roles.map((name) => prisma.roles.findUnique({ where: { name } }).then((r) => r?.id))
      );
      const missing = roleIds.findIndex((id) => !id);
      if (missing >= 0) throw new Error(`Rol ${roles[missing]} no encontrado`);
      await prisma.users.create({
        data: {
          email,
          password_hash: passwordHash,
          first_name: firstName,
          last_name: lastName,
          user_roles: {
            create: roleIds.map((role_id) => ({ role_id: role_id! })),
          },
        },
      });
      console.log('Usuario creado:', email, '→', roles.join(', '));
    } else {
      console.log('Usuario ya existe:', email);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
