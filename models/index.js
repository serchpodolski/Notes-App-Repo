const Blog = require('./blog')
const User = require('./user')
const ReadingList = require('./readingList')

Blog.belongsTo(User)
User.hasMany(Blog)

User.belongsToMany(Blog, { through: ReadingList, as: 'readBlogs' })
Blog.belongsToMany(User, { through: ReadingList, as: 'usersMarked' })

// const syncModels = async () => {
//   User.sync({ alter: true })
//   Blog.sync({ alter: true })
// }

module.exports = {
  Blog, User, ReadingList
}