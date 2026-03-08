const { ethers } = require('hardhat')
const fs = require('fs')
const path = require('path')

async function main() {
  const [deployer] = await ethers.getSigners()
  console.log('Deploying contracts with:', deployer.address)

  const balance = await ethers.provider.getBalance(deployer.address)
  console.log('Deployer balance:', ethers.formatEther(balance), 'AVAX')

  if (balance < ethers.parseEther('0.05')) {
    throw new Error('Insufficient AVAX. Fund wallet from https://faucet.avax.network/')
  }

  // 1. AuthvoidDID
  console.log('\nDeploying AuthvoidDID...')
  const DID = await ethers.getContractFactory('AuthvoidDID')
  const did = await DID.deploy()
  await did.waitForDeployment()
  const didAddress = await did.getAddress()
  console.log('AuthvoidDID:', didAddress)

  // 2. VoidSignAudit
  console.log('\nDeploying VoidSignAudit...')
  const Audit = await ethers.getContractFactory('VoidSignAudit')
  const audit = await Audit.deploy()
  await audit.waitForDeployment()
  const auditAddress = await audit.getAddress()
  console.log('VoidSignAudit:', auditAddress)

  // 3. AuthvoidZKVerifier
  console.log('\nDeploying AuthvoidZKVerifier...')
  const ZK = await ethers.getContractFactory('AuthvoidZKVerifier')
  const zk = await ZK.deploy()
  await zk.waitForDeployment()
  const zkAddress = await zk.getAddress()
  console.log('AuthvoidZKVerifier:', zkAddress)

  // Write addresses to .env.local
  const envPath = path.resolve(__dirname, '../../.env.local')
  if (fs.existsSync(envPath)) {
    let envContent = fs.readFileSync(envPath, 'utf8')
    envContent = envContent
      .replace(/DID_CONTRACT_ADDRESS=.*/, `DID_CONTRACT_ADDRESS=${didAddress}`)
      .replace(/VOIDSIGN_AUDIT_CONTRACT_ADDRESS=.*/, `VOIDSIGN_AUDIT_CONTRACT_ADDRESS=${auditAddress}`)
      .replace(/ZK_VERIFIER_CONTRACT_ADDRESS=.*/, `ZK_VERIFIER_CONTRACT_ADDRESS=${zkAddress}`)
    fs.writeFileSync(envPath, envContent)
    console.log('\nAddresses written to .env.local')
  }

  console.log('\n====== DEPLOYMENT SUMMARY ======')
  console.log('Network: Avalanche Fuji Testnet')
  console.log('AuthvoidDID:          ', didAddress)
  console.log('VoidSignAudit:        ', auditAddress)
  console.log('AuthvoidZKVerifier:   ', zkAddress)
  console.log('\nView on Snowtrace:')
  console.log(`  https://testnet.snowtrace.io/address/${didAddress}`)
  console.log(`  https://testnet.snowtrace.io/address/${auditAddress}`)
  console.log(`  https://testnet.snowtrace.io/address/${zkAddress}`)
  console.log('================================')
}

main()
  .then(() => process.exit(0))
  .catch((err) => { console.error(err); process.exit(1) })
