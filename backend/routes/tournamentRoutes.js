const express = require('express')
const { requireAuth, readUser } = require('../middleware/requireAuth')
const {
  checkId,
  getTournaments,
  getTournament,
  createTournament,
  updateTournament,
  deleteTournament,
  register,
  cancelRegistration,
  getMyEntries,
} = require('../controllers/tournamentController')

const router = express.Router()

// anyone can look
router.get('/', readUser, getTournaments)
router.get('/mine/entries', requireAuth, getMyEntries)
router.get('/:id', checkId, readUser, getTournament)

// signed-in users can take part and organise
router.post('/', requireAuth, createTournament)
router.post('/:id/register', checkId, requireAuth, register)
router.delete('/:id/register', checkId, requireAuth, cancelRegistration)

// only the owner can change a tournament
router.patch('/:id', checkId, requireAuth, updateTournament)
router.delete('/:id', checkId, requireAuth, deleteTournament)

module.exports = router
