const { DataTypes } = require('sequelize')

module.exports = {
  up: async ({ context: queryInterface }) => {
    const tableDefinition = await queryInterface.describeTable('blogs')

    if (!tableDefinition.year) {
      await queryInterface.addColumn('blogs', 'year', {
        type: DataTypes.INTEGER,
        allowNull: false
      })
      
      await queryInterface.addConstraint('blogs', {
        fields: ['year'],
        type: 'check',
        name: 'year_check',
        where: queryInterface.sequelize.literal(
          'year >= 1991 AND year <= EXTRACT(YEAR FROM CURRENT_DATE)'
        )
      })
    }
  },
  
  down: async ({ context: queryInterface }) => {
    await queryInterface.removeConstraint('blogs', 'year_check')
    await queryInterface.removeColumn('blogs', 'year')
  }
}