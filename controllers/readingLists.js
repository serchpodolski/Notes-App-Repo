const router = require('express').Router()
const { ReadingList } = require('../models')

router.post('/', async (request, response, next) => {
  const { userId, blogId } = request.body
  try {
    const readingList = await ReadingList.create({ userId, blogId })
    response.json(readingList)
  } catch (error) {
    next(error)
  }
})

module.exports = router