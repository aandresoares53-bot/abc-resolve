import { PrismaClient, Role } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const hashedAdmin = await bcrypt.hash('admin123', 10)
  const hashedStudent = await bcrypt.hash('aluno123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'wagner@wagnerxavier.com.br' },
    update: {},
    create: {
      email: 'wagner@wagnerxavier.com.br',
      name: 'Wagner Xavier',
      password: hashedAdmin,
      role: Role.ADMIN,
      phone: '(11) 99999-9999',
    },
  })

  const student = await prisma.user.upsert({
    where: { email: 'aluno@email.com' },
    update: {},
    create: {
      email: 'aluno@email.com',
      name: 'Aluno Demo',
      password: hashedStudent,
      role: Role.STUDENT,
      goal: 'Hipertrofia',
    },
  })

  console.log({ admin, student })
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
