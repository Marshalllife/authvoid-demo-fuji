import { ethers } from 'ethers'
import {
  CONTRACT_ADDRESSES,
  DID_ABI,
  VOIDSIGN_AUDIT_ABI,
  ZK_VERIFIER_ABI,
} from './contracts'

const FUJI_RPC = process.env.FUJI_RPC_URL || 'https://api.avax-test.network/ext/bc/C/rpc'

let _provider: ethers.JsonRpcProvider | null = null
let _adminWallet: ethers.Wallet | null = null

export function getProvider(): ethers.JsonRpcProvider {
  if (!_provider) {
    _provider = new ethers.JsonRpcProvider(FUJI_RPC)
  }
  return _provider
}

export function getAdminWallet(): ethers.Wallet {
  if (!_adminWallet) {
    const key = process.env.ADMIN_WALLET_PRIVATE_KEY
    if (!key) throw new Error('ADMIN_WALLET_PRIVATE_KEY not set')
    _adminWallet = new ethers.Wallet(key, getProvider())
  }
  return _adminWallet
}

export function getDIDContract(signer?: ethers.Signer): ethers.Contract {
  if (!CONTRACT_ADDRESSES.did) throw new Error('DID_CONTRACT_ADDRESS not set')
  return new ethers.Contract(CONTRACT_ADDRESSES.did, DID_ABI, signer || getProvider())
}

export function getVoidSignAuditContract(signer?: ethers.Signer): ethers.Contract {
  if (!CONTRACT_ADDRESSES.voidSignAudit) throw new Error('VOIDSIGN_AUDIT_CONTRACT_ADDRESS not set')
  return new ethers.Contract(CONTRACT_ADDRESSES.voidSignAudit, VOIDSIGN_AUDIT_ABI, signer || getProvider())
}

export function getZKVerifierContract(signer?: ethers.Signer): ethers.Contract {
  if (!CONTRACT_ADDRESSES.zkVerifier) throw new Error('ZK_VERIFIER_CONTRACT_ADDRESS not set')
  return new ethers.Contract(CONTRACT_ADDRESSES.zkVerifier, ZK_VERIFIER_ABI, signer || getProvider())
}
