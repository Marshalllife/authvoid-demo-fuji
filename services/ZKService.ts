import { ethers } from 'ethers'
import { getZKVerifierContract, getAdminWallet } from '@/lib/blockchain'
import { SNOWTRACE_BASE } from '@/lib/contracts'

export interface CommitResult {
  txHash: string
  snowtraceLink: string
  gasUsed: string
  commitment: string
}

export async function commitAttribute(
  fingerprintHash: string,
  attributeType: string,
  commitment: string
): Promise<CommitResult> {
  const contract = getZKVerifierContract(getAdminWallet())
  const fpBytes = ethers.id(fingerprintHash).slice(0, 66)

  const tx = await contract.commitAttribute(fpBytes, attributeType, commitment)
  const receipt = await tx.wait()
  if (!receipt) throw new Error('Commitment transaction failed to confirm')

  return {
    txHash: receipt.hash,
    snowtraceLink: `${SNOWTRACE_BASE}/tx/${receipt.hash}`,
    gasUsed: receipt.gasUsed.toString(),
    commitment,
  }
}

export async function verifyAttribute(
  fingerprintHash: string,
  attributeType: string,
  attributeValue: string,
  secret: string
): Promise<boolean> {
  const contract = getZKVerifierContract()
  const fpBytes = ethers.id(fingerprintHash).slice(0, 66)

  return await contract.verifyAttribute(fpBytes, attributeType, attributeValue, secret)
}

export async function getTotalCommitments(): Promise<number> {
  const contract = getZKVerifierContract()
  const total = await contract.totalCommitments()
  return Number(total)
}
