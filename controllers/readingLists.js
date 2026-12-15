const router = require('express').Router()
const { tokenExtractor } = require('../util/middleware')
const { ReadingList, Blog, User } = require('../models')

// Updating the post route to use the updated tokenExtractor
router.post('/', async (request, response, next) => {
  const { blogId, userId } = request.body
  if (!blogId || !userId) {
    return response.status(400).json({ error: 'blogId and userId are required' })
  }
  try {
    const blog = await Blog.findByPk(blogId)
    if (!blog) {
      return response.status(404).json({ error: 'blog not found' })
    }

    const user = await User.findByPk(userId)
    if (!user) {
      return response.status(404).json({ error: 'user not found' })
    }

    const existingEntry = await ReadingList.findOne({
      where: {
        blogId: blogId,
        userId: userId
      }
    })
    if (existingEntry) {
      return response.status(400).json({ error: 'reading list entry already exists' })
    }
    
    const readingList = await ReadingList.create({ 
      userId: userId, 
      blogId: blogId 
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