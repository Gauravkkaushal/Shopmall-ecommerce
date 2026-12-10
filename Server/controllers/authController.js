const bcrypt=require('bcrypt');
const User=require("../model/userModel");
const jwt=require('jsonwebtoken');

const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
// shortcut: counts per email in this one process, so a restart clears it; move to the database when running several servers
const attempts = new Map();

/** Counts a sign-in attempt. Returns how many minutes to wait, or 0 when it may go ahead. */
function minutesToWait(email) {
    const now = Date.now();
    let entry = attempts.get(email);
    if (!entry || entry.until <= now) entry = { count: 0, until: now + ATTEMPT_WINDOW_MS };
    attempts.delete(email); // re-added below, so the first key is always the least recently used
    if (attempts.size >= 10000) attempts.delete(attempts.keys().next().value);
    attempts.set(email, entry);
    return ++entry.count > MAX_ATTEMPTS ? Math.ceil((entry.until - now) / 60000) : 0;
}

const registerUser=async(req,res)=>{
    try{
    const {username,email,password}=req.body || {};
    if (![username, email, password].every(value => typeof value === 'string' && value.length > 0)) {
        return res.status(400).json({message:"Fill all the data"});
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).json({message:"Password must fit within 72 UTF-8 bytes"});
    }
    const existingUser = await User.exists({ email });
    if(existingUser){
        return res.status(400).json({message:"User already existed"});
    }

    ///Encryption start
    const salt=await bcrypt.genSalt(10);
    const hashedPass=await bcrypt.hash(password,salt);
    const newUser=new User({
        username,
        email,
        password:hashedPass,
    })
    await newUser.save();
    res.status(200).json({message:"User registered"});
}
catch(e){
    if (e.code === 11000) {
        return res.status(400).json({message: e.keyPattern?.username ? "Username already taken" : "User already existed"});
    }
    console.error('Registration failed:', e);
    res.status(500).json({message:"Server error"});
}
};
const loginUser=async(req,res)=>{
    try{
    const {email,password}=req.body || {};
    if (![email, password].every(value => typeof value === 'string' && value.length > 0)) {
        return res.status(400).json({message:"Both email and password required"});

    }
    if (email.length > 254) {
        return res.status(401).json({message:"Invalid email or password"});
    }
    // Counted before the password is checked, so many guesses sent at once are limited too
    const minutes = minutesToWait(email);
    if (minutes) {
        return res.status(429).json({message:`Too many sign-in attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`});
    }
    const userExisted = await User.findOne({ email }).select('username role password').lean();
    if (!userExisted || !await bcrypt.compare(password, userExisted.password)) {
        return res.status(401).json({message:"Invalid email or password"});
    }
    attempts.delete(email);
    const token=jwt.sign(
        {id:userExisted._id,role:userExisted.role},
        process.env.JWT_SECRET,
        {algorithm:'HS256',expiresIn:'1h'}
    );
    res.status(200).json({
        message:"Login Successful!",
        token:token,
        user:{
            id:userExisted._id,
            username:userExisted.username,
            role:userExisted.role,
        }
    })
}catch(err){
    console.error('Sign-in failed:', err);
    res.status(500).json({message:"Server error"});
}
}

module.exports={registerUser,loginUser};
