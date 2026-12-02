const http2 = require('http2')
const { debuglog } = require('util')

// NODE_DEBUG=apn 으로 활성화. 외부 debug 패키지 없이 .enabled 를 지원하는 코어 로거 사용
const logger = debuglog('apn')

const credentials = require('./lib/credentials')({
  logger,
})

const config = require('./lib/config')({
  logger,
  prepareCertificate: credentials.certificate,
  prepareToken: credentials.token,
  prepareCA: credentials.ca,
})

const Client = require('./lib/client')({
  logger,
  config,
  http2,
})

const MultiClient = require('./lib/multiclient')({
  Client,
})

const Provider = require('./lib/provider')({
  logger,
  Client,
})

const MultiProvider = require('./lib/provider')({
  logger,
  Client: MultiClient,
})

const Notification = require('./lib/notification')

const token = require('./lib/token')

module.exports = {
  Provider,
  MultiProvider,
  Notification,
  token,
}
