const Blog = require('./blog')
const User = require('./user')
const ReadingList = require('./readingList')
const Session = require('./session')

Blog.belongsTo(User)
User.hasMany(Blog)

User.hasMany(Session)
Session.belongsTo(User)

User.belongsToMany(Blog, { through: ReadingList, as: 'readBlogs', foreignKey: 'userId', otherKey: 'blogId' })
Blog.belongsToMany(User, { through: ReadingList, as: 'usersMarked', foreignKey: 'blogId', otherKey: 'userId' })

// const syncModels = async () => {
//   User.sync({ alter: true })
//   Blog.sync({ alter: true })
// }

module.exports = {
  Blog, User, ReadingList, Session
}