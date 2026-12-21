
const express=require("express");
const http=require("http");
const cors=require("cors");
const dotenv=require("dotenv");
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const crypto=require("crypto");
const {OAuth2Client}=require("google-auth-library");
const {Server}=require("socket.io");

dotenv.config();

const connectDB=require("./config/db");
const User=require("./models/User");
const Message=require("./models/Message");
const Group=require("./models/Group");
const socketHandler=require("./socket/socketHandler");

const googleClient=new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const app=express();
const server=http.createServer(app);

// Allowed frontend URLs
const allowedOrigins=[
  "http://localhost:3000",
  "https://chatbox-frontend-self.vercel.app"
];

app.use(cors({origin:allowedOrigins}));
app.use(express.json());

// Home
app.get("/",(req,res)=>{
  res.send("Chatbox Backend Running");
});

// Register
app.post("/api/auth/register",async(req,res)=>{
  try{
    const {username,email,password}=req.body;

    if(!username||!email||!password){
      return res.status(400).json({message:"All fields required"});
    }

    if(password.length<8){
      return res.status(400).json({message:"Password must contain at least 8 characters"});
    }

    const existing=await User.findOne({email:email.toLowerCase()});

    if(existing){
      return res.status(409).json({message:"Email already exists"});
    }

    const hashedPassword=await bcrypt.hash(password,10);

    const user=await User.create({
      username,
      email:email.toLowerCase(),
      password:hashedPassword
    });

    res.status(201).json({
      message:"Registration successful",
      user
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
});

// Login
app.post("/api/auth/login",async(req,res)=>{
  try{
    const {email,password}=req.body;

    if(!email||!password){
      return res.status(400).json({message:"All fields required"});
    }

    const user=await User.findOne({
      email:email.toLowerCase()
    }).select("+password");

    if(!user||!user.password||!(await bcrypt.compare(password,user.password))){
      return res.status(401).json({message:"Invalid login details"});
    }

    const token=jwt.sign(
      {id:user._id},
      process.env.JWT_SECRET,
      {expiresIn:"1d"}
    );

    res.json({
      message:"Login successful",
      token,
      user:{
        id:user._id,
        username:user.username,
        email:user.email
      }
    });

  }catch(error){
    res.status(500).json({message:error.message});
  }
});

// Google Login
app.post("/api/auth/google",async(req,res)=>{
  try{
    const {credential}=req.body;

    if(!credential){
      return res.status(400).json({message:"Google credential required"});
    }

    if(!process.env.GOOGLE_CLIENT_ID){
      return res.status(500).json({message:"Google Login is not configured"});
    }

    const ticket=await googleClient.verifyIdToken({
      idToken:credential,
      audience:process.env.GOOGLE_CLIENT_ID
    });

    const payload=ticket.getPayload();

    if(!payload||!payload.email||!payload.email_verified){
      return res.status(401).json({message:"Google email not verified"});
    }

    const email=payload.email.toLowerCase();
    let user=await User.findOne({email});

    if(!user){
      user=await User.create({
        username:payload.name||email.split("@")[0],
        email,
        googleId:payload.sub
      });
    }else{
      if(user.googleId&&user.googleId!==payload.sub){
        return res.status(409).json({message:"Google account mismatch"});
      }

      if(!user.googleId){
        user.googleId=payload.sub;
        await user.save();
      }
    }

    const token=jwt.sign(
      {id:user._id},
      process.env.JWT_SECRET,
      {expiresIn:"1d"}
    );

    res.json({
      message:"Google login successful",
      token,
      user:{
        id:user._id,
        username:user.username,
        email:user.email
      }
    });

  }catch(error){
    console.log("Google Login Error:",error.message);
    res.status(401).json({message:"Google login failed"});
  }
});

// Forgot Password
app.post("/api/auth/forgot-password",async(req,res)=>{
  try{
    const {email}=req.body;

    if(!email){
      return res.status(400).json({message:"Email required"});
    }

    const user=await User.findOne({
      email:email.toLowerCase()
    }).select("+password");

    const responseMessage="If your account exists, a reset link will be sent.";

    if(!user||!user.password){
      return res.json({message:responseMessage});
    }

    // Check Resend API key and frontend URL
    if(!process.env.RESEND_API_KEY||!process.env.CLIENT_URL){
      console.log("Resend API key or CLIENT_URL is missing");
      return res.status(500).json({message:"Password reset is not configured"});
    }

    // Generate secure reset token
    const resetToken=crypto.randomBytes(32).toString("hex");

    // Hash the reset token before storing it
    const hashedToken=crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken=hashedToken;
    user.resetPasswordExpires=Date.now()+15*60*1000;
    await user.save();

    // Create password reset link
    const resetLink=`${process.env.CLIENT_URL}/?token=${resetToken}`;

    try{
      // Send reset email using Resend API
      const emailResponse=await fetch("https://api.resend.com/emails",{
        method:"POST",
        headers:{
          "Authorization":`Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          from:"Chatbox <onboarding@resend.dev>",
          to:[user.email],
          subject:"Chatbox Password Reset",
          html:`
            <h2>Reset Your Chatbox Password</h2>
            <p>We received a request to reset your password.</p>
            <p>Click the link below to continue.</p>
            <a href="${resetLink}">Reset Password</a>
            <p>This link expires in 15 minutes.</p>
            <p>If you did not request this, ignore this email.</p>
          `
        })
      });

      const emailResult=await emailResponse.json();

      // Check whether Resend accepted the email
      if(!emailResponse.ok){
        console.log("Resend Error:",emailResult);
        throw new Error("Resend email request failed");
      }

      console.log("Reset email sent successfully:",emailResult.id);

    }catch(mailError){
      // Clear reset token if email sending fails
      user.resetPasswordToken=undefined;
      user.resetPasswordExpires=undefined;
      await user.save();

      console.log("Resend Error:",mailError.message);
      return res.status(500).json({message:"Unable to send reset email"});
    }

    res.json({message:responseMessage});

  }catch(error){
    console.log("Forgot Password Error:",error.message);
    res.status(500).json({message:"Unable to process request"});
  }
});

// Reset Password
app.post("/api/auth/reset-password",async(req,res)=>{
  try{
    const {token,password}=req.body;

    if(!token||!password){
      return res.status(400).json({message:"All fields required"});
    }

    if(password.length<8){
      return res.status(400).json({message:"Password must contain at least 8 characters"});
    }

    // Hash the received token to find the stored token
    const hashedToken=crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user=await User.findOne({
      resetPasswordToken:hashedToken,
      resetPasswordExpires:{$gt:Date.now()}
    }).select("+password +resetPasswordToken +resetPasswordExpires");

    if(!user){
      return res.status(400).json({message:"Invalid or expired reset link"});
    }

    // Update password and clear reset token
    user.password=await bcrypt.hash(password,10);
    user.resetPasswordToken=undefined;
    user.resetPasswordExpires=undefined;
    await user.save();

    res.json({message:"Password reset successful. Please login."});

  }catch(error){
    console.log("Reset Password Error:",error.message);
    res.status(500).json({message:"Password reset failed"});
  }
});

// Authentication
function auth(req,res,next){
  const token=req.headers.authorization?.split(" ")[1];

  if(!token){
    return res.status(401).json({message:"Login required"});
  }

  try{
    const decoded=jwt.verify(token,process.env.JWT_SECRET);
    req.userId=decoded.id;
    next();
  }catch{
    res.status(401).json({message:"Invalid token"});
  }
}

// Get Users
app.get("/api/users",auth,async(req,res)=>{
  const users=await User.find({
    _id:{$ne:req.userId}
  }).select("username email isOnline lastSeen");

  res.json(users);
});

// Create Group
app.post("/api/groups",auth,async(req,res)=>{
  try{
    const {name,memberIds=[]}=req.body;

    if(!name){
      return res.status(400).json({message:"Group name required"});
    }

    const members=[...new Set([...memberIds,req.userId])];

    const group=await Group.create({
      name,
      members,
      createdBy:req.userId
    });

    res.status(201).json(group);

  }catch(error){
    res.status(500).json({message:error.message});
  }
});

// Get Groups
app.get("/api/groups",auth,async(req,res)=>{
  const groups=await Group.find({members:req.userId});
  res.json(groups);
});

// Private Message History
app.get("/api/messages/:userId",auth,async(req,res)=>{
  const messages=await Message.find({
    chatType:"private",
    $or:[
      {senderId:req.userId,receiverId:req.params.userId},
      {senderId:req.params.userId,receiverId:req.userId}
    ]
  }).sort({createdAt:1});

  res.json(messages);
});

// Group Message History
app.get("/api/messages/group/:roomId",auth,async(req,res)=>{
  try{
    const group=await Group.findOne({
      _id:req.params.roomId,
      members:req.userId
    });

    if(!group){
      return res.status(403).json({message:"Not a group member"});
    }

    const messages=await Message.find({
      chatType:"group",
      groupId:group._id
    }).sort({createdAt:1});

    res.json(messages);

  }catch(error){
    res.status(500).json({message:error.message});
  }
});

// Socket.io Setup
const io=new Server(server,{
  cors:{
    origin:allowedOrigins
  }
});

// Socket Login
io.use((socket,next)=>{
  try{
    const token=socket.handshake.auth.token;
    const decoded=jwt.verify(token,process.env.JWT_SECRET);
    socket.userId=decoded.id;
    next();
  }catch{
    next(new Error("Authentication failed"));
  }
});

socketHandler(io);

// Start Server
const PORT=process.env.PORT||5000;

async function startServer(){
  await connectDB();

  server.listen(PORT,()=>{
    console.log("Chatbox server running on port "+PORT);
  });
}

startServer();
