import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const data = await req.json()

  const userId = session.user.role === 'ADMIN' && data.userId ? data.userId : session.user.id

  const record = await prisma.progress.create({
    data: {
      userId,
      weight: data.weight ? Number(data.weight) : null,
      bodyFat: data.bodyFat ? Number(data.bodyFat) : null,
      chest: data.chest ? Number(data.chest) : null,
      waist: data.waist ? Number(data.waist) : null,
      hip: data.hip ? Number(data.hip) : null,
      arm: data.arm ? Number(data.arm) : null,
      thigh: data.thigh ? Number(data.thigh) : null,
      notes: data.notes || null,
    },
  })

  return NextResponse.json(record, { status: 201 })
}
