const jwt = require('jsonwebtoken')
const User = require('../models/UserModel')
require('dotenv').config()

const findUser = async (req) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return null
  try {
    const { id } = jwt.verify(token, process.env.SECRET_JWT_KEY)
    return await User.findById(id).select('_id')
  } catch {
    return null
  }
}

// Adds req.user when someone is signed in, and carries on either way
const readUser = async (req, res, next) => {
  req.user = await findUser(req)
  next()
}

const requireAuth = async (req, res, next) => {
  req.user = await findUser(req)
  if (!req.user) return res.status(401).json({ error: 'Please sign in first' })
  next()
}

module.exports = { requireAuth, readUser }
