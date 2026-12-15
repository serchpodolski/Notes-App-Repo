const router = require('express').Router()
const { User } = require('../models')
const { Blog } = require('../models')
const { ReadingList } = require('../models')
const {Op} = require('sequelize')

const userFinder = async (request, response, next) => {
  const throughWhere = {}

  if (request.query.read === 'true') {
    throughWhere.read = true
  } else if (request.query.read === 'false') {
    throughWhere.read = false
  }

  try {
    request.user = await User.findByPk(request.params.id, {
      attributes: ['name', 'username'],
      include: [{
        model: Blog,
        as: 'readBlogs',
        attributes: ['id', 'url', 'title', 'author', 'likes', 'year'],
        through: {
          attributes: ['read', 'id'],
          where: throughWhere
        }
      }],
    })
    if (!request.user) {
      return response.status(404).end()
    }
    next()
  } catch (error) {
    next(error)
  }
}

router.get('/', async (request, response, next) => {
  try {
    const users = await User.findAll(
      {
      attributes: { exclude: []},
      include: [
        // {
        //   model: Blog,
        //   attributes: {
        //     exclude: ['userId']
        //   }
        // },
        {
          model: Blog,
          as: 'readBlogs',
          attributes: ['id', 'url', 'title', 'author', 'likes', 'year'],
          through: {
            attributes: []
          }
        }
      ]
    }
  )

    const formattedUsers = users.map(user => {
      const { id, name, username, readBlogs } = user
      return {
        id,
        name,
        username,
        blogs: readBlogs ?? []
      }
    })
    
    response.json(formattedUsers)
  } catch (error) {
    next(error)
  }
})

router.post('/', async (request, response, next) => {
  try {
    const user = await User.create(request.body)
    response.json(user)
  } catch (error) {
    next(error)
  }
})

router.put('/:username', async (request, response, next) => {
  try {
    const [rowsUpdated, updatedUsers] = await User.update(request.body, 
      { 
        where: { username: request.params.username },
        returning: true,
        individualHooks: true
      })
    
    if (rowsUpdated === 0) {
      return response.status(404).json({ error: 'user not found' })
    }
    
    const user = updatedUsers[0]
    response.json(user)
  } catch (error) {
    next(error)
  }
})

router.get('/:id', userFinder, async (request, response, next) => {
  try {
    // const user = await User.findByPk(request.params.id)
    if (!request.user) {
      return response.status(404).json({ error: 'user not found' })
    } else {
      const { name, username, readBlogs } = request.user
      response.json({name, username, readings: readBlogs ?? []})
    }
  } catch (error) {
    next(error)
  }
})

module.exports = router

