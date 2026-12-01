const resolveSpec = require('./resolve')
const fs = require('fs')
const { describe, expect, test, beforeEach } = require('@jest/globals')

describe('resolve', () => {
  let pfx, cert, key
  beforeEach(() => {
    pfx = fs.readFileSync('test/support/initializeTest.pfx')
    cert = fs.readFileSync('test/support/initializeTest.crt')
    key = fs.readFileSync('test/support/initializeTest.key')
  })

  test('returns PEM string as supplied', () => {
    expect(resolveSpec(cert.toString())).toEqual(cert.toString())
  })

  test('returns Buffer as supplied', () => {
    expect(resolveSpec(pfx)).toBeInstanceOf(Buffer)
    expect(resolveSpec(pfx)).toEqual(pfx)
  })

  describe('with file path', () => {
    test('returns a Buffer for valid path', () => {
      expect(resolveSpec('test/support/initializeTest.key')).toBeInstanceOf(Buffer)
    })

    test('returns contents for valid path', () => {
      expect(resolveSpec('test/support/initializeTest.key').toString()).toEqual(key.toString())
    })

    test('throws for invalid path', () => {
      expect(() => {
        resolveSpec('test/support/fail/initializeTest.key')
      }).toThrow()
    })

    test('does not leak the supplied value when it cannot be read', () => {
      // PEM 헤더가 빠진 키 본문이 경로로 해석되는 경우
      const secret = 'MIGTAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBHkwdwIBAQQgSECRETKEYBODY'
      expect.assertions(4)
      try {
        resolveSpec(secret)
      } catch (e) {
        expect(e.message).not.toContain(secret)
        expect(e.code).toBe('ENOENT')
        expect(e.path).toBeUndefined()
        expect(e.cause).toBeUndefined()
      }
    })
  })

  test('returns null/undefined as supplied', () => {
    expect(resolveSpec(null)).toBeNull()
    expect(resolveSpec()).toBeUndefined()
  })
})
