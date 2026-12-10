import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminSession } from '@/lib/admin'
import { revalidatePublicData } from '@/lib/public-data'
import { categoryReorderSchema } from '@/schemas/category'
import { validateApiRequest } from '@/lib/validation'

export async function PUT(request: Request) {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const validation = validateApiRequest(categoryReorderSchema, body)
  if (!validation.success) {
    return validation.response
  }

  const { orderedIds } = validation.data
  const existing = await prisma.category.findMany({ select: { id: true } })
  const existingIds = new Set(existing.map((c) => c.id))

  if (orderedIds.length !== existingIds.size || orderedIds.some((id) => !existingIds.has(id))) {
    return NextResponse.json({ error: 'orderedIds must include every category exactly once' }, { status: 400 })
  }

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.category.update({
        where: { id },
        data: { displayOrder: index },
      })
    )
  )

  revalidatePublicData('public-categories')

  return NextResponse.json({ success: true })
}
