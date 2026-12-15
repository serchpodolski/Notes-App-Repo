const router = require('express').Router()
const { Blog } = require('../models')
const { User, ReadingList, Session } = require('../models')
const { sequelize } = require('../util/db')

router.post('/', async (request, response, next) => {
  try {
    if (process.env.TESTING !== 'true') {
      return response.status(401).json({ error: 'Reset endpoint only available in test mode' })
    }
    if (Session) {
      await Session.destroy({ truncate: { cascade: true } })
    }
    await ReadingList.destroy({ truncate: { cascade: true } })
    await Blog.destroy({ truncate: { cascade: true } })
    await User.destroy({ truncate: { cascade: true } })

    // await sequelize.query('DROP TABLE IF EXISTS "migrations" CASCADE;')
    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

module.exports = router