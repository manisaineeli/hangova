/**
 * HANGOVA Community & Engagement Microservice (Node + Real MongoDB).
 * Database: hangova_community (mongodb://127.0.0.1:27017/hangova_community)
 * Port: 8085
 *
 * Persists Communities (posts, polls, memberships), Subscriptions & Admin Approvals,
 * Journey Journal entries, and Quests progress in real MongoDB so data syncs across
 * every browser, phone, laptop, and user account.
 */
const http = require('http')
const { URL } = require('url')
const { MongoClient } = require('mongodb')

const PORT = Number(process.env.COMMUNITY_PORT || 8085)
const MONGO_URI = process.env.HANGOVA_COMMUNITY_MONGO_URI || 'mongodb://127.0.0.1:27017'
const DB_NAME = 'hangova_community'

const SEED_COMMUNITIES = [
  {
    id: 'unseen-south',
    name: 'South India Hidden Trails',
    category: 'Unseen Explorers',
    city: 'Chennai / Tirupati',
    privacy: 'Public',
    targetPlace: 'Tiruttani',
    membersCount: 148,
    memberEmails: ['demo@hangova.ai'],
    desc: 'Discover quiet hill shrines, lesser-known waterfalls and weekend railway escapes beyond tourist crowds.',
    posts: [
      { id: 'p1', author: 'Karthik R.', at: 'Today, 09:20 am', text: 'Planning a Sunday morning train group to Tiruttani from Chennai Central — easy return by evening!' },
      { id: 'p2', author: 'Ananya S.', at: 'Yesterday', text: 'Tip: Use the Live Unseen-Place Guide below to check nearby ATMs & medical shops before rural rides.' },
    ],
    poll: {
      question: 'Next Sunday unseen group trip?',
      options: [
        { id: 'o1', label: 'Tiruttani Hill & Shrines', votes: 19 },
        { id: 'o2', label: 'Talakona Waterfalls', votes: 14 },
        { id: 'o3', label: 'Pulicat Bird Lagoon', votes: 11 },
      ],
      votesByEmail: {},
    },
  },
  {
    id: 'backpackers',
    name: 'Backpackers Club',
    category: 'Backpackers Club',
    city: 'Pan-India',
    privacy: 'Public',
    targetPlace: 'Hampi',
    membersCount: 312,
    memberEmails: [],
    desc: 'Budget rail/bus routes, safe hostels and spontaneous multi-stop backpacking plans.',
    posts: [{ id: 'p3', author: 'Rohan M.', at: '2 days ago', text: 'Overnight train to Hospet + local bus works cleanly for a ₹4,500 weekend in Hampi.' }],
    poll: {
      question: 'Next budget backpacking loop?',
      options: [
        { id: 'o1', label: 'Hampi + Badami', votes: 24 },
        { id: 'o2', label: 'Gokarna + Honnavar', votes: 18 },
      ],
      votesByEmail: {},
    },
  },
  {
    id: 'weekend',
    name: 'Weekend Explorers',
    category: 'Weekend Explorers',
    city: 'Hyderabad / Bengaluru',
    privacy: 'Public',
    targetPlace: 'Araku Valley',
    membersCount: 224,
    memberEmails: [],
    desc: 'Short 2–3 day escapes from busy tech cities with realistic drive times and calm homestays.',
    posts: [{ id: 'p4', author: 'Meera K.', at: 'Yesterday', text: 'Vistadome train to Araku Valley books fast — reserve 3 weeks ahead for window seats!' }],
    poll: {
      question: 'Preferred weekend format?',
      options: [
        { id: 'o1', label: 'Sat–Sun road trip', votes: 21 },
        { id: 'o2', label: 'Fri night train escape', votes: 16 },
      ],
      votesByEmail: {},
    },
  },
  {
    id: 'temple',
    name: 'Temple Travellers',
    category: 'Temple Travellers',
    city: 'Pan-India',
    privacy: 'Public',
    targetPlace: 'Varanasi',
    membersCount: 196,
    memberEmails: [],
    desc: 'Sacred circuits, official shrine portal links, respectful pacing and senior-friendly planning.',
    posts: [],
    poll: {
      question: 'Next sacred circuit?',
      options: [
        { id: 'o1', label: 'Kashi + Ayodhya + Prayagraj', votes: 27 },
        { id: 'o2', label: 'Madurai + Rameshwaram', votes: 19 },
      ],
      votesByEmail: {},
    },
  },
  {
    id: 'photo',
    name: 'Photography Lovers',
    category: 'Photography Lovers',
    city: 'Pan-India',
    privacy: 'Public',
    targetPlace: 'Dzukou Valley',
    membersCount: 132,
    memberEmails: [],
    desc: 'Golden-hour heritage walks, sunrise/sunset checks and quiet landscape shoots across unseen India.',
    posts: [],
    poll: {
      question: 'Sunrise shoot spot?',
      options: [
        { id: 'o1', label: 'Dzukou Valley Mist', votes: 15 },
        { id: 'o2', label: 'Spiti Milky Way', votes: 22 },
      ],
      votesByEmail: {},
    },
  },
  {
    id: 'family',
    name: 'Family Travel Circle',
    category: 'Family Travel Circle',
    city: 'Pan-India',
    privacy: 'Public',
    targetPlace: 'Munnar',
    membersCount: 164,
    memberEmails: [],
    desc: 'Comfort-first itineraries, clean stays, medical access checks and multi-generational tips.',
    posts: [],
    poll: null,
  },
  {
    id: 'senior',
    name: 'Senior Pilgrimage Groups',
    category: 'Senior Pilgrimage Groups',
    city: 'Pan-India',
    privacy: 'Public',
    targetPlace: 'Tirupati',
    membersCount: 91,
    memberEmails: [],
    desc: 'Gentle-paced yatras with rest breaks, accessibility notes and trusted companions.',
    posts: [],
    poll: null,
  },
  {
    id: 'heritage',
    name: 'Heritage Explorers',
    category: 'Heritage Explorers',
    city: 'Rajasthan / Karnataka',
    privacy: 'Public',
    targetPlace: 'Jaipur',
    membersCount: 118,
    memberEmails: [],
    desc: 'Forts, UNESCO sites, living history museums and stepwell architecture trails.',
    posts: [],
    poll: null,
  },
  {
    id: 'adventure',
    name: 'Adventure Communities',
    category: 'Adventure Communities',
    city: 'Himalayas / NE India',
    privacy: 'Public',
    targetPlace: 'Spiti',
    membersCount: 175,
    memberEmails: [],
    desc: 'High-altitude road trips, treks, safety-first group prep and offbeat valleys.',
    posts: [],
    poll: null,
  },
]

let db

function send(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  })
  res.end(JSON.stringify(payload))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 2_000_000) req.destroy()
    })
    req.on('end', () => {
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch (e) {
        reject(e)
      }
    })
    req.on('error', reject)
  })
}

async function initDb() {
  const client = new MongoClient(MONGO_URI)
  await client.connect()
  db = client.db(DB_NAME)

  const comms = db.collection('communities')
  if ((await comms.countDocuments()) === 0) {
    await comms.insertMany(SEED_COMMUNITIES.map((c) => ({ ...c, createdAt: new Date().toISOString() })))
    console.log('Seeded 9 default communities into MongoDB hangova_community.communities')
  }
  await comms.createIndex({ id: 1 }, { unique: true })
  await db.collection('subscriptions').createIndex({ id: 1 }, { unique: true })
  await db.collection('journal_entries').createIndex({ userEmail: 1, createdAt: -1 })
  await db.collection('quests_progress').createIndex({ userEmail: 1 }, { unique: true })
}

async function handle(req, res) {
  if (req.method === 'OPTIONS') return send(res, 204, {})
  const u = new URL(req.url, `http://localhost:${PORT}`)
  const p = u.pathname

  try {
    if (p === '/actuator/health' || p === '/health') {
      return send(res, 200, { status: 'UP', service: 'community-service', db: DB_NAME })
    }

    // ---- COMMUNITIES ----
    if (p === '/api/community/circles' && req.method === 'GET') {
      const email = (u.searchParams.get('email') || '').toLowerCase()
      const list = await db.collection('communities').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray()
      const joinedIds = email
        ? list.filter((c) => (c.memberEmails || []).includes(email)).map((c) => c.id)
        : []
      const voted = {}
      if (email) {
        for (const c of list) {
          if (c.poll?.votesByEmail?.[email]) voted[c.id] = c.poll.votesByEmail[email]
        }
      }
      return send(res, 200, { communities: list, joinedIds, voted, source: 'mongodb' })
    }

    if (p === '/api/community/circles' && req.method === 'POST') {
      const b = await readBody(req)
      if (!b.name?.trim()) return send(res, 400, { message: 'Community name is required' })
      const email = (b.email || 'explorer@hangova.ai').toLowerCase()
      const doc = {
        id: `comm-${Date.now()}`,
        name: b.name.trim(),
        category: b.category || 'Unseen Explorers',
        city: (b.city || 'India').trim(),
        privacy: b.privacy || 'Public',
        targetPlace: (b.targetPlace || 'Tiruttani').trim(),
        membersCount: 1,
        memberEmails: [email],
        desc: (b.desc || `Explore ${b.targetPlace || 'unseen places'} together as a group.`).trim(),
        posts: [
          {
            id: `p-${Date.now()}`,
            author: b.author || 'Community Host',
            at: new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
            text: `Welcome to ${b.name.trim()}! Share route ideas and tips for exploring ${b.targetPlace || 'hidden gems'} together.`,
          },
        ],
        poll: {
          question: 'When should we plan our first group trip?',
          options: [
            { id: 'o1', label: 'This Weekend', votes: 1 },
            { id: 'o2', label: 'Next Weekend', votes: 0 },
            { id: 'o3', label: 'Next Month', votes: 0 },
          ],
          votesByEmail: { [email]: 'o1' },
        },
        createdAt: new Date().toISOString(),
      }
      await db.collection('communities').insertOne(doc)
      return send(res, 201, doc)
    }

    const joinMatch = p.match(/^\/api\/community\/circles\/([^/]+)\/join$/)
    if (joinMatch && req.method === 'POST') {
      const id = decodeURIComponent(joinMatch[1])
      const b = await readBody(req)
      const email = (b.email || '').toLowerCase()
      if (!email) return send(res, 400, { message: 'email required' })
      const c = await db.collection('communities').findOne({ id })
      if (!c) return send(res, 404, { message: 'Community not found' })
      const already = (c.memberEmails || []).includes(email)
      if (already) {
        await db.collection('communities').updateOne(
          { id },
          { $pull: { memberEmails: email }, $inc: { membersCount: -1 } },
        )
      } else {
        await db.collection('communities').updateOne(
          { id },
          { $addToSet: { memberEmails: email }, $inc: { membersCount: 1 } },
        )
      }
      return send(res, 200, { id, joined: !already })
    }

    const postMatch = p.match(/^\/api\/community\/circles\/([^/]+)\/posts$/)
    if (postMatch && req.method === 'POST') {
      const id = decodeURIComponent(postMatch[1])
      const b = await readBody(req)
      if (!b.text?.trim()) return send(res, 400, { message: 'Post text required' })
      const post = {
        id: `p-${Date.now()}`,
        author: b.author || 'Explorer',
        at: new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
        text: b.text.trim(),
      }
      await db.collection('communities').updateOne(
        { id },
        { $push: { posts: { $each: [post], $position: 0 } } },
      )
      return send(res, 201, post)
    }

    const voteMatch = p.match(/^\/api\/community\/circles\/([^/]+)\/vote$/)
    if (voteMatch && req.method === 'POST') {
      const id = decodeURIComponent(voteMatch[1])
      const b = await readBody(req)
      const email = (b.email || '').toLowerCase()
      const optId = b.optId
      if (!email || !optId) return send(res, 400, { message: 'email and optId required' })
      const c = await db.collection('communities').findOne({ id })
      if (!c || !c.poll) return send(res, 404, { message: 'Poll not found' })
      const prevVote = c.poll.votesByEmail?.[email]
      if (prevVote !== optId) {
        const nextOpts = c.poll.options.map((o) => {
          if (o.id === optId) return { ...o, votes: o.votes + 1 }
          if (o.id === prevVote) return { ...o, votes: Math.max(0, o.votes - 1) }
          return o
        })
        await db.collection('communities').updateOne(
          { id },
          {
            $set: {
              'poll.options': nextOpts,
              'poll.votesByEmail': { ...(c.poll.votesByEmail || {}), [email]: optId },
            },
          },
        )
      }
      return send(res, 200, { ok: true })
    }

    // ---- SUBSCRIPTIONS ----
    if (p === '/api/community/subscriptions' && req.method === 'GET') {
      const rows = await db.collection('subscriptions').find({}, { projection: { _id: 0 } }).sort({ requestedAt: -1 }).toArray()
      return send(res, 200, { rows, source: 'mongodb' })
    }

    if (p === '/api/community/subscriptions' && req.method === 'POST') {
      const b = await readBody(req)
      const now = new Date().toISOString()
      const rec = {
        id: b.id || `SUB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        userEmail: (b.userEmail || 'traveller@hangova.ai').toLowerCase(),
        userName: b.userName || 'Traveller',
        planId: b.planId,
        planName: b.planName,
        billingCycle: b.billingCycle || 'monthly',
        amount: Number(b.amount || 0),
        note: b.note || '',
        status: b.planId === 'free' ? 'ACTIVE' : 'PENDING_APPROVAL',
        requestedAt: now,
        decidedAt: b.planId === 'free' ? now : null,
        decidedBy: b.planId === 'free' ? 'auto-free-tier' : null,
      }
      if (b.planId === 'free') {
        await db.collection('subscriptions').updateMany(
          { userEmail: rec.userEmail, status: 'ACTIVE' },
          { $set: { status: 'SUPERSEDED', decidedAt: now } },
        )
      }
      await db.collection('subscriptions').insertOne(rec)
      return send(res, 201, rec)
    }

    const subDecide = p.match(/^\/api\/community\/subscriptions\/([^/]+)\/decide$/)
    if (subDecide && req.method === 'POST') {
      const id = decodeURIComponent(subDecide[1])
      const b = await readBody(req)
      const target = await db.collection('subscriptions').findOne({ id })
      if (!target) return send(res, 404, { message: 'Subscription not found' })
      const now = new Date().toISOString()
      if (b.approve) {
        await db.collection('subscriptions').updateMany(
          { userEmail: target.userEmail, status: 'ACTIVE', id: { $ne: id } },
          { $set: { status: 'SUPERSEDED', decidedAt: now, decisionNote: `Replaced by ${target.planName} (${id})` } },
        )
      }
      await db.collection('subscriptions').updateOne(
        { id },
        {
          $set: {
            status: b.approve ? 'ACTIVE' : 'REJECTED',
            decidedAt: now,
            decidedBy: b.adminEmail || 'admin@hangova.ai',
            decisionNote: b.note || '',
          },
        },
      )
      return send(res, 200, { ok: true, id })
    }

    const subCancel = p.match(/^\/api\/community\/subscriptions\/([^/]+)\/cancel$/)
    if (subCancel && req.method === 'POST') {
      const id = decodeURIComponent(subCancel[1])
      await db.collection('subscriptions').updateOne(
        { id },
        { $set: { status: 'CANCELLED', decidedAt: new Date().toISOString() } },
      )
      return send(res, 200, { ok: true, id })
    }

    // ---- JOURNAL ----
    if (p === '/api/community/journal' && req.method === 'GET') {
      const email = (u.searchParams.get('email') || '').toLowerCase()
      const filter = email ? { userEmail: email } : {}
      const entries = await db.collection('journal_entries').find(filter, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray()
      return send(res, 200, { entries, source: 'mongodb' })
    }

    if (p === '/api/community/journal' && req.method === 'POST') {
      const b = await readBody(req)
      const doc = {
        id: `jr-${Date.now()}`,
        userEmail: (b.userEmail || 'traveller@hangova.ai').toLowerCase(),
        title: b.title || 'Untitled memory',
        place: b.place || '',
        date: b.date || new Date().toISOString().slice(0, 10),
        companions: b.companions || '',
        privacy: b.privacy || 'Private',
        story: b.story || '',
        createdAt: new Date().toISOString(),
      }
      await db.collection('journal_entries').insertOne(doc)
      return send(res, 201, doc)
    }

    const jrDel = p.match(/^\/api\/community\/journal\/([^/]+)$/)
    if (jrDel && req.method === 'DELETE') {
      await db.collection('journal_entries').deleteOne({ id: decodeURIComponent(jrDel[1]) })
      return send(res, 200, { ok: true })
    }

    // ---- QUESTS ----
    if (p === '/api/community/quests' && req.method === 'GET') {
      const email = (u.searchParams.get('email') || '').toLowerCase()
      const doc = email ? await db.collection('quests_progress').findOne({ userEmail: email }) : null
      return send(res, 200, { done: doc?.done || [], source: 'mongodb' })
    }

    if (p === '/api/community/quests/toggle' && req.method === 'POST') {
      const b = await readBody(req)
      const email = (b.email || '').toLowerCase()
      const questId = b.questId
      if (!email || !questId) return send(res, 400, { message: 'email and questId required' })
      const doc = await db.collection('quests_progress').findOne({ userEmail: email })
      const cur = doc?.done || []
      const next = cur.includes(questId) ? cur.filter((x) => x !== questId) : [...cur, questId]
      await db.collection('quests_progress').updateOne(
        { userEmail: email },
        { $set: { userEmail: email, done: next, updatedAt: new Date().toISOString() } },
        { upsert: true },
      )
      return send(res, 200, { done: next })
    }

    return send(res, 404, { message: 'Route not found' })
  } catch (err) {
    console.error('community-service error:', err)
    return send(res, 500, { message: err.message || 'Internal error' })
  }
}

initDb()
  .then(() => {
    http.createServer(handle).listen(PORT, () => {
      console.log(`community-service listening on http://localhost:${PORT} (MongoDB: ${DB_NAME})`)
    })
  })
  .catch((err) => {
    console.error('Failed to start community-service:', err)
    process.exit(1)
  })
