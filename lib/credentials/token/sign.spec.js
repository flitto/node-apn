const { generateKeyPairSync, verify } = require('crypto')
const { describe, expect, test, jest: j, afterEach } = require('@jest/globals')
const createSigner = require('./sign')

const decodePart = (part) => JSON.parse(Buffer.from(part, 'base64url').toString())

describe('createSigner', () => {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
  const pem = privateKey.export({ type: 'pkcs8', format: 'pem' })
  const identifiers = { keyId: '123KeyId', teamId: 'abcTeamId' }

  afterEach(() => {
    j.useRealTimers()
  })

  test('produces an ES256 JWT with kid, iss and iat', () => {
    j.useFakeTimers({ now: 1700000000000 })
    const { token, iat } = createSigner(pem, identifiers)()
    const [header, payload] = token.split('.')

    expect(decodePart(header)).toEqual({ alg: 'ES256', typ: 'JWT', kid: '123KeyId' })
    expect(decodePart(payload)).toEqual({ iss: 'abcTeamId', iat: 1700000000 })
    expect(iat).toBe(1700000000)
  })

  test('signature is a 64 byte r||s value that verifies with the public key', () => {
    const { token } = createSigner(pem, identifiers)()
    const [header, payload, signature] = token.split('.')
    const raw = Buffer.from(signature, 'base64url')

    expect(raw).toHaveLength(64)
    expect(
      verify('sha256', Buffer.from(`${header}.${payload}`), { key: publicKey, dsaEncoding: 'ieee-p1363' }, raw),
    ).toBe(true)
  })

  test('accepts the key as a Buffer', () => {
    expect(createSigner(Buffer.from(pem), identifiers)().token.split('.')).toHaveLength(3)
  })

  test('rejects a key that is not EC P-256', () => {
    const rsa = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' })
    const p384 = generateKeyPairSync('ec', { namedCurve: 'secp384r1' }).privateKey.export({
      type: 'pkcs8',
      format: 'pem',
    })

    expect(() => createSigner(rsa, identifiers)).toThrow(/EC P-256/)
    expect(() => createSigner(p384, identifiers)).toThrow(/EC P-256/)
  })

  test('throws for unparseable key data', () => {
    expect(() => createSigner('not a key', identifiers)).toThrow()
  })
})
