const jwt = require('jsonwebtoken')
const router = require('express').Router()
const bcrypt = require('bcrypt')
const crypto = require('crypto')

const { SECRET } = require('../util/config')
const User = require('../models/user')
const Session = require('../models/session')

router.post('/', async (request, response) => {
  const { username, password } = request.body
  console.log(username, password)
  const user = await User.findOne({ where: { username: username } })
  console.log(user)
  const passwordCorrect = user === null 
    ? false 
    : await bcrypt.compare(password, user.password)

  if (!(user && passwordCorrect)) {
    return response.status(401).json({
      error: 'invalid username or password'
    })
  }

  if(user.disabled){
    return response.status(401).json({ error: 'account disabled' })
  }

  const userForToken = {
    username: user.username,
    id: user.id,
    jti: crypto.randomUUID().toString() // Generate a unique identifier for the token
  }

  const token = jwt.sign(userForToken, SECRET)

  await Session.create({
    userId: user.id,
    token: token,
    active: true
  })

  return response
          .status(200)
          .send({ token, username: user.username, name: user.name })
})

module.exports = router
