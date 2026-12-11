const router = require('express').Router()
const { response } = require('express')
const { tokenExtractor } = require('../util/middleware')
const { NOEXPAND } = require('sequelize/lib/table-hints')

router.delete('/', tokenExtractor, async (request, response, next) => {
  try {
    request.session.active = false
    await request.session.save()
    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

module.exports = router