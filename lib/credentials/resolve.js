const fs = require('fs')

function resolveCredential(value) {
  if (!value) {
    return value
  }
  if (/-----BEGIN ([A-Z\s*]+)-----/.test(value)) {
    return value
  } else if (Buffer.isBuffer(value)) {
    return value
  } else {
    try {
      return fs.readFileSync(value)
    } catch (err) {
      // PEM 헤더가 빠진 키 본문이 경로로 해석될 수 있어, 입력값(path)과 원본 에러는 싣지 않고 code 만 남긴다
      const error = new Error(`Unable to read credential file (${err.code ?? 'UNKNOWN'})`)
      error.code = err.code
      throw error
    }
  }
}

module.exports = resolveCredential
