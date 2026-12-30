import { QRCodeSVG } from 'qrcode.react'
import { useMemo } from 'react'
import { getAddress, isAddress } from 'viem'
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts'
import CopyField from '../components/CopyField'
import CopyInput from '../components/CopyInput'
import Section from '../components/Section'
import { useSettings } from '../settings'
import { useUrlParam } from '../urlState'

/** Derives public key + address from a private key, or takes an address alone, and shows its QR code. */
export default function KeyTool() {
  const { privateKey, setPrivateKey } = useSettings()
  const [typedAddress, setTypedAddress] = useUrlParam('addr')

  const derived = useMemo(() => {
    if (!/^0x[0-9a-fA-F]{64}$/.test(privateKey.trim())) return null
    try {
      const account = privateKeyToAccount(privateKey.trim() as `0x${string}`)
      return { publicKey: account.publicKey, address: account.address }
    } catch {
      return null
    }
  }, [privateKey])

  // A typed address wins over the derived one; changing the key discards it.
  const address = typedAddress || (derived?.address ?? '')
  const validAddress = isAddress(address.trim()) ? getAddress(address.trim()) : null
  const isMismatch = !!validAddress && !!derived && validAddress !== derived.address

  const changePrivateKey = (key: string) => {
    setPrivateKey(key)
    setTypedAddress('')
  }

  return (
    <Section
      title="Private key / public key / address"
      description="Generate a random private key, or paste one to derive its public key and address. No key? Paste an address to get its QR code. Everything runs locally in your browser."
    >
      <button type="button" onClick={() => changePrivateKey(generatePrivateKey())}>
        Generate random private key
      </button>
      <CopyInput
        label="Private key (0x + 64 hex chars)"
        value={privateKey}
        onChange={changePrivateKey}
        placeholder="0x…"
      />
      {privateKey && !derived && <p className="error">Invalid private key.</p>}
      <CopyField label="Public key (uncompressed)" value={derived?.publicKey ?? ''} />
      <CopyInput label="Address" value={address} onChange={setTypedAddress} placeholder="0x…" />
      {address && !validAddress && <p className="error">Invalid address or checksum.</p>}
      {isMismatch && <p className="error">This address does not belong to the private key above.</p>}
      <label>Address QR code</label>
      {/* Placeholder keeps the card height fixed before an address is known. */}
      <div className="qr">
        {validAddress && <QRCodeSVG value={validAddress} size={160} marginSize={2} />}
      </div>
    </Section>
  )
}
