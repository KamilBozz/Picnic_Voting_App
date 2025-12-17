let express = require("express");
let db = require("../pass_db");

const router = express.Router();

router.use(express.json())

router.post("/signup", (req, res) => {
  const { username, password } = req.body;
  if(!username || !password) {
    return res.status(400).json({ message: "Username and password are required"})
  }
  if(db.isUsernameTaken(username)) {
    return res.status(400).json({ success: false, message: "Username already taken"})
  }

  db.createUser(username, password)
  req.session.username = username;
  return res.status(200).json({ success: true, data: { username }})

})


router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if(!username || !password) {
    return res.status(400).json({ success: false, error: "Username and password are required" })
  }
  const user = db.authenticateUser(username, password)
  if(!user) {
    return res.status(401).json({ success: false, error: "Invalid username or password" })
  }

  req.session.username = username;
  return res.status(200).json({ success: true, data: { username } })
})



router.post("/logout", (req,res) => {
  req.session = null;
  return res.status(200).json({ success: true, data: null})
})



router.get("/getSession", (req, res) => {
  if(req.session && req.session.username) {
    return res.status(200).json({ success: true, data: { username: req.session.username }})
  } else {
    return res.status(200).json({ success: true, data: null })
  }
})



router.get("/votes/list", (req, res) => {
  const votes = db.getVotesAllDays();
  return res.status(200).json({ success: true, data: votes });
});


router.post("/votes/set", (req, res) => {
  if(!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: "User not logged in"})
  }

  const { day, vote} = req.body
  if(!day) {
    return res.status(400).json({ success: false, error: "Date is required"})
  }

  const username = req.session.username
  db.placeVote(username, day, vote)

  global.broadcastVoteUpdate();
  
  const updatedVotes = db.getVotesOneDay(day)
  return res.status(200).json({ success: true, data: updatedVotes })

})


router.get("/test", (req, res) => {
  res.send("tested")
})


router.get("/getToken/openweathermap", (req, res) => {
  return res.status(200).json({ 
    success: true, 
    data: process.env.OPENWEATHERMAP_API_KEY 
  });
});


router.get("/getLocation", (req, res) => {
  return res.status(200).json({ 
    success: true, 
    data: {
      lat: process.env.LATITUDE,
      lon: process.env.LONGITUDE
    }
  });
});


module.exports = router;



