const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const reviewSchema = new Schema({
  date: { type: Date, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true }
});


const scheduleSchema = new Schema({
  start_date: { type: Date, required: true },
  end_date: { type: Date, required: false },
  duration: { type: String, required: false }
});

const socialMediaSchema = new Schema({
  facebook: { type: String, required: false },
  twitter: { type: String, required: false },
  instagram: { type: String, required: false }
});

const organizerSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: false },
  contact_person: { type: String, required: true },
  social_media: socialMediaSchema
});

const participantsSchema = new Schema({
  total: { type: Number, required: false },
  registered: [{
    type:Schema.Types.ObjectId,
    ref:'User'
  }],
});

const tournamentSchema = new Schema({
  // names shown in the entry list and the draw
  entry_names: [{ _id: false, user: { type: Schema.Types.ObjectId, ref: 'User' }, name: String, kit: String, squad: [String] }],
  // payment and check-in for each entry, only ever sent to the owner
  desk: [{ _id: false, name: String, paid: Boolean, here: Boolean }],
  news: [{ _id: false, at: Date, text: String }],
  guest_entries: { type: [String], default: [] },
  draw: { type: Schema.Types.Mixed, default: null },
  owner: { type: Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  description:{type:String,required: true},
  sport:{type: String, required: true},
  poster: { type: String, required: false },
  district: { type: String, required: false },
  state: { type: String, required: true },
  venue: { type: String, required: false },
  schedule: scheduleSchema,
  organizer: organizerSchema,
  participants: participantsSchema,
  rules: [String],
  eligibility_criteria:{ type: String, required: false },
  participation_fee:{ type: Number, required: true },
  prize_pool: {
    first_place: Number,
    second_place: Number,
    third_place: Number
  },
  audience: {
    no_of_audience: Number,
    fee: { type: Number, required: false }
  }
  
},{timestamps:true});


const participantSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: false },
  rating: { type: Number, required: false },
  reviews: [reviewSchema],
  photo: { type: String, required: false },
  tournament_id:{
    type:Schema.Types.ObjectId,
    ref:'Tournament',
    required:true
  }
});


const Tournament = mongoose.model('Tournament', tournamentSchema);
const Participant=mongoose.model('Participant',participantSchema);

module.exports = {Tournament,Participant};
