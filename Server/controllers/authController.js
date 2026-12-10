const bcrypt=require('bcrypt');
const User=require("../model/userModel");
const jwt=require('jsonwebtoken');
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
    const userExisted = await User.findOne({ email }).select('username role password').lean();
    if (!userExisted || !await bcrypt.compare(password, userExisted.password)) {
        return res.status(401).json({message:"Invalid email or password"});
    }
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
