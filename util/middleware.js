const jwt = require('jsonwebtoken')
const { User, Session } = require('../models')
const { SECRET } = require('../util/config')

const errorHandler = (error, request, response, next) => {
  console.error(error.message)
  console.error(error.name)

  if(error.fields){
    console.error('Fields:', error.fields)
  }
  if(error.parent?.detail){
    console.error('pg Detail:', error.parent.detail)
  }

  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } else if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  } else if (error.name === 'SequelizeValidationError') {
    const messages = error.errors.map(err => err.message)
    return response.status(400).json({ error: messages })
  } else if (error.name === 'SequelizeDatabaseError') {
    return response.status(400).json({ error: 'database error' })
  } else if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return response.status(401).json({ error: 'invalid or expired token' })
  } else if (error.sql) {
    return response.status(400).json({ SQLerror: error.sql, message: error.message })
  } else if (error.original) {
    return response.status(400).json({ PG: error.original.message })
  }
  next(error)
}

// Updated tokenExtractor to perform full-user validation, see previous release for initial implementation
const tokenExtractor = async (request, response, next) => {
  const authorization = request.get('authorization')
  
  if(!authorization || !authorization.toLowerCase().startsWith('bearer ')){
    return response.status(401).json({ error: 'token missing' })
  }

  const rawToken = authorization.substring(7)

  try {
    const decodedToken = jwt.verify(rawToken, SECRET)

    if(!decodedToken.id) {
      return response.status(401).json({ error: 'token invalid'})
    }

    const session = await Session.findOne({
      where: {
        token: rawToken,
        userId: decodedToken.id,
        active: true
      }
    })

    if(!session){
      return response.status(401).json({ error: 'session invalid or expired' })
    }

    const user = await User.findByPk(decodedToken.id)
    if(!user || user.disabled) {
      session.active = false
      await session.save()
      return response.status(401).json({ error: 'user disabled'})
    }

    request.decodedToken = decodedToken
    request.session = session
    next()
  } catch(error) {
    next(error)
  }
}

module.exports = {
  errorHandler, tokenExtractor
}