import { NextRequest, NextResponse } from 'next/server'
import { getIronSession } from 'iron-session'
import { cookies } from 'next/headers'
import { ethers } from 'ethers'
import { sessionOptions, type SessionData } from '@/lib/session'
import dbConnect from '@/lib/mongodb'
import Visitor from '@/models/Visitor'
import { commitAttribute } from '@/services/ZKService'

export async function POST(req: NextRequest) {
  try {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions)

    if (!session.visitor) {
      return NextResponse.json({ error: 'Not identified' }, { status: 401 })
    }

    const { attributeType, attributeValue, secret } = await req.json()

    if (!attributeType || !attributeValue || !secret) {
      return NextResponse.json(
        { error: 'attributeType, attributeValue, and secret required' },
        { status: 400 }
      )
    }

    // Compute commitment exactly as the contract does:
    // keccak256(abi.encodePacked(attributeValue, secret))
    const commitment = ethers.solidityPackedKeccak256(
      ['string', 'bytes32'],
      [attributeValue, secret]
    )

    await dbConnect()

    const visitor = await Visitor.findById(session.visitor.id)
    if (!visitor) {
      return NextResponse.json({ error: 'Visitor not found' }, { status: 404 })
    }

    const result = await commitAttribute(
      visitor.fingerprint,
      attributeType,
      commitment
    )

    visitor.zkCommitments.push({
      attributeType,
      commitment,
      txHash: result.txHash,
      committedAt: new Date(),
    })
    visitor.activities.push({
      action: 'zk-commit',
      itemType: 'attribute',
      itemId: attributeType,
      timestamp: new Date(),
    })
    await visitor.save()

    return NextResponse.json({
      commitment: {
        attributeType,
        commitment,
        txHash: result.txHash,
        snowtraceLink: result.snowtraceLink,
        gasUsed: result.gasUsed,
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Commitment failed'
    console.error('Prove error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
