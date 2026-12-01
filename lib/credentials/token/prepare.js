module.exports = function (dependencies) {
  const { createSigner, resolve } = dependencies

  function prepareToken(options) {
    let keyData
    try {
      keyData = resolve(options.key)
    } catch (err) {
      throw new Error(`${err}, Failed loading token key`, { cause: err })
    }

    try {
      const sign = createSigner(keyData, { keyId: options.keyId, teamId: options.teamId })
      const { token, iat } = sign()

      return {
        generation: 0,
        current: token,
        iat,
        regenerate(generation) {
          if (generation === this.generation) {
            const next = sign()
            this.generation += 1
            this.current = next.token
            this.iat = next.iat
          }
        },
        isExpired(validSeconds) {
          return Math.floor(Date.now() / 1000) - this.iat >= validSeconds
        },
      }
    } catch (err) {
      throw new Error(`${err}, Failed to generate token`, { cause: err })
    }
  }

  return prepareToken
}
