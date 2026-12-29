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
  const { owner, participants, entry_names, desk, ...rest } = tournament.toObject()
  const mine = Boolean(userId && owner && owner.equals(userId))
  return {
    ...rest,
    ...(mine ? { desk } : {}),
    entries: [...(rest.guest_entries || []), ...(entry_names || []).map((e) => e.name)],
    participants: {
      total: participants?.total || 0,
      registered_count: participants?.registered?.length || 0,
    },
    mine,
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

// Only plain names and scores are stored, whatever else is sent
const cleanDraw = (draw) => {
  if (draw === null) return null
  const name = (v) => (v == null ? null : String(v).slice(0, 60))
  const score = (v) => (Number.isInteger(v) && v >= 0 && v < 1000 ? v : null)
  if (!Array.isArray(draw) || !draw.length || draw.length > 10 || !draw.every((r) => Array.isArray(r) && r.length <= 512)) {
    throw Object.assign(new Error('That draw is not valid'), { status: 400 })
  }
  return draw.map((round) =>
    round.map((m) => ({ a: name(m?.a), b: name(m?.b), sa: score(m?.sa), sb: score(m?.sb), ...(m?.bye ? { bye: true } : {}) }))
  )
}

const cleanNames = (names) => {
  if (!Array.isArray(names) || names.length > 1024) {
    throw Object.assign(new Error('That entry list is not valid'), { status: 400 })
  }
  return names.map((n) => String(n).trim().slice(0, 60)).filter(Boolean)
}

const cleanList = (list, max, toItem) => {
  if (!Array.isArray(list) || list.length > max) {
    throw Object.assign(new Error('That list is not valid'), { status: 400 })
  }
  return list.map(toItem)
}

const taken = {
  $add: [{ $size: { $ifNull: ['$participants.registered', []] } }, { $size: { $ifNull: ['$guest_entries', []] } }],
}

const updateTournament = handle(async (req, res) => {
  const changes = pick(req.body)
  const filter = { _id: req.params.id, owner: req.user._id }
  if (req.body.draw !== undefined) changes.draw = cleanDraw(req.body.draw)
  if (req.body.desk !== undefined) {
    changes.desk = cleanList(req.body.desk, 1024, (d) => ({ name: String(d?.name).slice(0, 60), paid: d?.paid === true, here: d?.here === true }))
  }
  if (req.body.news !== undefined) {
    changes.news = cleanList(req.body.news, 50, (n) => ({
      at: Number.isNaN(Date.parse(n?.at)) ? new Date() : new Date(n.at),
      text: String(n?.text || '').slice(0, 400),
    }))
  }
  if (req.body.guest_entries !== undefined) {
    changes.guest_entries = cleanNames(req.body.guest_entries)
    const tournament = await Tournament.findOne(filter)
    const registered = tournament?.participants.registered.length || 0
    if (tournament && registered + changes.guest_entries.length > tournament.participants.total) {
      return res.status(409).json({ error: 'That is more entries than the tournament allows' })
    }
  }
  const tournament = await Tournament.findOneAndUpdate(
    filter,
    { $set: changes },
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
  const user = await User.findById(req.user._id).select('name')
  const name = String(req.body.name || user.name || 'Player').trim().slice(0, 60)
  const kit = /^#[0-9a-f]{6}$/i.test(req.body.kit) ? req.body.kit : undefined
  const squad = Array.isArray(req.body.squad) ? req.body.squad.slice(0, 30).map((n) => String(n).slice(0, 60)) : []
  const tournament = await Tournament.findOneAndUpdate(
    {
      _id: req.params.id,
      draw: null,
      'entry_names.name': { $ne: name },
      guest_entries: { $ne: name },
      'participants.registered': { $ne: req.user._id },
      $expr: { $lt: [taken, '$participants.total'] },
    },
    { $push: { 'participants.registered': req.user._id, entry_names: { user: req.user._id, name, kit, squad } } },
    { new: true }
  )
  if (!tournament) {
    return res.status(409).json({ error: 'Entries are closed or full, or that name is already entered' })
  }
  await User.updateOne({ _id: req.user._id }, { $addToSet: { current_tournament_id: tournament._id } })
  res.json(present(tournament, req.user._id))
})

const cancelRegistration = handle(async (req, res) => {
  const { matchedCount } = await Tournament.updateOne(
    { _id: req.params.id, draw: null },
    { $pull: { 'participants.registered': req.user._id, entry_names: { user: req.user._id } } }
  )
  if (!matchedCount) return res.status(409).json({ error: 'The draw has been made, so entries are closed' })
  await User.updateOne({ _id: req.user._id }, { $pull: { current_tournament_id: req.params.id } })
  res.json({ msg: 'Registration cancelled' })
})

const getMyEntries = handle(async (req, res) => {
  const tournaments = await Tournament.find({ 'participants.registered': req.user._id }).select('entry_names')
  res.json({
    entries: Object.fromEntries(
      tournaments.map((t) => {
        const entry = t.entry_names.find((e) => e.user.equals(req.user._id))
        return [t.id, { name: entry?.name || 'You', kit: entry?.kit, squad: entry?.squad || [] }]
      })
    ),
  })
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
