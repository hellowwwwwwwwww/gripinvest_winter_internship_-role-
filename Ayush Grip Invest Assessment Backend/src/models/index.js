
/**
 * Register models and export convenient helpers
 * Using short clear names and a small helper for password hashing.
 */
const { DataTypes } = require('sequelize');
let _sequelize = null;
const models = {};

function attach(sequelize) {
  _sequelize = sequelize;

  models.User = sequelize.define('User', {
    id: { type: DataTypes.STRING, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    name: { type: DataTypes.STRING },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING, allowNull: false, defaultValue: 'USER' },
    riskAppetite: { type: DataTypes.STRING, allowNull: false, defaultValue: 'MEDIUM' },
    balanceCents: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
  }, {});

  models.Product = sequelize.define('Product', {
    id: { type: DataTypes.STRING, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    name: { type: DataTypes.STRING, allowNull: false },
    category: { type: DataTypes.STRING },
    riskLevel: { type: DataTypes.STRING, allowNull: false, defaultValue: 'MEDIUM' },
    baseApyBps: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 500 },
    termMonths: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 12 },
    minAmountCents: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1000 },
    description: { type: DataTypes.TEXT }
  }, {});

  models.Investment = sequelize.define('Investment', {
    id: { type: DataTypes.STRING, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    amountCents: { type: DataTypes.INTEGER, allowNull: false },
    productApyBps: { type: DataTypes.INTEGER, allowNull: false },
    productTermMonths: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'ACTIVE' }
  }, {});

  models.TransactionLog = sequelize.define('TransactionLog', {
    id: { type: DataTypes.STRING, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    userId: { type: DataTypes.STRING },
    userEmail: { type: DataTypes.STRING },
    endpoint: { type: DataTypes.STRING },
    method: { type: DataTypes.STRING },
    statusCode: { type: DataTypes.INTEGER },
    errorMessage: { type: DataTypes.TEXT },
    meta: { type: DataTypes.JSON }
  }, {});

  // associations
  models.User.hasMany(models.Investment, { foreignKey: 'userId' });
  models.Investment.belongsTo(models.User, { foreignKey: 'userId' });
  models.Product.hasMany(models.Investment, { foreignKey: 'productId' });
  models.Investment.belongsTo(models.Product, { foreignKey: 'productId' });

  models.User.hasMany(models.TransactionLog, { foreignKey: 'userId' });

  // attach hash utility
  models.hashPassword = async function (plain) {
    const bcrypt = require('bcrypt');
    return await bcrypt.hash(plain, 10);
  };
  models.verifyPassword = async function (plain, hash) {
    const bcrypt = require('bcrypt');
    return await bcrypt.compare(plain, hash);
  };

  return models;
}

module.exports = { attach, ...models };
