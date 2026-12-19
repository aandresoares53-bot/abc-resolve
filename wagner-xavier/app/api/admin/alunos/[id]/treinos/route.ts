import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const { title, description, objective, level, duration, workouts } = await req.json()

  if (!title) return NextResponse.json({ error: 'Título obrigatório' }, { status: 400 })

  const plan = await prisma.workoutPlan.create({
    data: {
      title,
      description,
      objective,
      level,
      duration,
      userId: params.id,
      workouts: {
        create: workouts.map((w: any, wi: number) => ({
          name: w.name,
          dayOfWeek: w.dayOfWeek,
          order: wi,
          exercises: {
            create: w.exercises.map((ex: any, ei: number) => ({
              name: ex.name,
              sets: ex.sets,
              reps: ex.reps,
              rest: ex.rest,
              notes: ex.notes || null,
              videoUrl: ex.videoUrl || null,
              muscleGroup: ex.muscleGroup || null,
              order: ei,
            })),
          },
        })),
      },
    },
    include: { workouts: { include: { exercises: true } } },
  })

  return NextResponse.json(plan, { status: 201 })
}
