const mongoose = require('mongoose')
const { Tournament } = require('../models/TournamentModel')
const User = require('../models/UserModel')

const EDITABLE = [
  'name', 'description', 'sport', 'poster', 'district', 'state', 'venue', 'schedule',
  'organizer', 'rules', 'eligibility_criteria', 'participation_fee', 'prize_pool', 'audience',
]

const pick = (body) =>
  Object.fromEntries(EDITABLE.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]))

// Never send the list of registered users to the browser, only how many there are
const present = (tournament, userId) => {
  const { owner, participants, ...rest } = tournament.toObject()
  return {
    ...rest,
    participants: {
      total: participants?.total || 0,
      registered_count: participants?.registered?.length || 0,
    },
    mine: Boolean(userId && owner && owner.equals(userId)),
  }
}

// Express 4 does not catch errors from async handlers
const handle = (fn) => (req, res, next) => fn(req, res).catch(next)

const checkId = (req, res, next) =>
  mongoose.Types.ObjectId.isValid(req.params.id)
    ? next()
    : res.status(404).json({ error: 'No such tournament exists' })

const getTournaments = handle(async (req, res) => {
  const tournaments = await Tournament.find({}).sort({ 'schedule.start_date': 1 })
  res.json(tournaments.map((t) => present(t, req.user?._id)))
})

const getTournament = handle(async (req, res) => {
  const tournament = await Tournament.findById(req.params.id)
  if (!tournament) return res.status(404).json({ error: 'No such tournament exists' })
  res.json(present(tournament, req.user?._id))
})

const createTournament = handle(async (req, res) => {
  const total = Number(req.body.participants?.total)
  if (!Number.isInteger(total) || total < 2) {
    return res.status(400).json({ error: 'Allow at least 2 entries' })
  }
  try {
    const tournament = await Tournament.create({
      ...pick(req.body),
      owner: req.user._id,
      participants: { total, registered: [] },
    })
    res.status(201).json(present(tournament, req.user._id))
  } catch (err) {
    if (err.name !== 'ValidationError') throw err
    res.status(400).json({ error: 'Please fill in all the required fields correctly' })
  }
})

const updateTournament = handle(async (req, res) => {
  const tournament = await Tournament.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { $set: pick(req.body) },
    { new: true, runValidators: true }
  )
  if (!tournament) return res.status(404).json({ error: 'You can only change your own tournaments' })
  res.json(present(tournament, req.user._id))
})

const deleteTournament = handle(async (req, res) => {
  const tournament = await Tournament.findOneAndDelete({ _id: req.params.id, owner: req.user._id })
  if (!tournament) return res.status(404).json({ error: 'You can only delete your own tournaments' })
  await User.updateMany({}, { $pull: { current_tournament_id: tournament._id } })
  res.json({ msg: 'Tournament deleted' })
})

// The capacity check and the update happen in one query, so two people
// can't take the last spot at the same time
const register = handle(async (req, res) => {
  const tournament = await Tournament.findOneAndUpdate(
    {
      _id: req.params.id,
      'participants.registered': { $ne: req.user._id },
      $expr: { $lt: [{ $size: { $ifNull: ['$participants.registered', []] } }, '$participants.total'] },
    },
    { $push: { 'participants.registered': req.user._id } },
    { new: true }
  )
  if (!tournament) {
    return res.status(409).json({ error: 'This tournament is full, or you are already registered' })
  }
  await User.updateOne({ _id: req.user._id }, { $addToSet: { current_tournament_id: tournament._id } })
  res.json(present(tournament, req.user._id))
})

const cancelRegistration = handle(async (req, res) => {
  await Tournament.updateOne({ _id: req.params.id }, { $pull: { 'participants.registered': req.user._id } })
  await User.updateOne({ _id: req.user._id }, { $pull: { current_tournament_id: req.params.id } })
  res.json({ msg: 'Registration cancelled' })
})

const getMyEntries = handle(async (req, res) => {
  const user = await User.findById(req.user._id).select('current_tournament_id')
  res.json({ ids: user.current_tournament_id })
})

module.exports = {
  checkId,
  getTournaments,
  getTournament,
  createTournament,
  updateTournament,
  deleteTournament,
  register,
  cancelRegistration,
  getMyEntries,
}
