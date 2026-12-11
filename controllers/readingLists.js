const router = require('express').Router()
const { tokenExtractor } = require('../util/middleware')
const { ReadingList } = require('../models')

// Updating the post route to use the updated tokenExtractor
router.post('/', tokenExtractor, async (request, response, next) => {
  const { blogId } = request.body
  try {
    const readingList = await ReadingList.create({ 
      user: request.decodedToken.id, 
      blogId 
    })
    response.json(readingList)
  } catch (error) {
    next(error)
  }
})

router.put('/:id', tokenExtractor, async (request, response, next) => {
  const { read } = request.body
  try {
    const readingList = await ReadingList.findByPk(request.params.id)
    if (!readingList) {
      return response.status(404).json({ error: 'reading list entry not found' })
    }
    if (readingList.userId !== request.decodedToken.id) {
      return response.status(401).json({ error: 'unauthorized' })
    }
    if (read !== undefined) {
      readingList.read = read
    }
    
    await readingList.save()
    response.json(readingList)
  } catch (error) {
    next(error)
  }
})

module.exports = router