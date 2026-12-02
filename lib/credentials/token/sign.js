const { createPrivateKey, sign } = require('crypto')

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')

// APNs provider 토큰(ES256 JWT) 서명기. 키 파싱과 헤더 인코딩은 한 번만 하고 서명만 반복한다
module.exports = function createSigner(keyData, { keyId, teamId }) {
  const key = createPrivateKey(keyData)

  if (key.asymmetricKeyType !== 'ec' || key.asymmetricKeyDetails?.namedCurve !== 'prime256v1') {
    throw new Error('APNs token key must be an EC P-256 private key')
  }

  const header = encode({ alg: 'ES256', typ: 'JWT', kid: keyId })

  return function signToken() {
    const iat = Math.floor(Date.now() / 1000)
    const input = `${header}.${encode({ iss: teamId, iat })}`
    // JWS 는 DER 이 아닌 r||s(IEEE P1363) 형식 서명을 요구
    const signature = sign('sha256', Buffer.from(input), { key, dsaEncoding: 'ieee-p1363' })

    return { token: `${input}.${signature.toString('base64url')}`, iat }
  }
}
