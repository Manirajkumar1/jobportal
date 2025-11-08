import { User } from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { fullname, email, phoneNumber, password, role } = req.body;
    if (!fullname || !email || !phoneNumber || !password || !role) {
      return res.status(400).json({
        message: "Somthing is missing j",
        success: false,
      });
    }
    const user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        message: "User already exits ",
        success: false,
      });
    }
    const hashPassword = await bcrypt.hash(password, 10);
    await User.create({
      fullname,
      email,
      phoneNumber,
      password: hashPassword,
      role,
    });
    return res.status(201).json({
      message: "Account created successfully",
      success: true,
    });
  } catch (error) {
    console.log(error);
  }
};

// login

export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Validate input
    if (!email || !password || !role) {
      return res.status(400).json({
        message: "Something is missing",
        success: false,
      });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "Incorrect email or password",
        success: false,
      });
    }

    // Compare password
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(400).json({
        message: "Incorrect email or password",
        success: false,
      });
    }

    // Check role
    if (role !== user.role) {
      return res.status(403).json({
        message: "Account does not support this role",
        success: false,
      });
    }

    // Generate JWT token
    const tokenData = { userId: user._id };
    const token = jwt.sign(tokenData, process.env.SECRET_KEY, {
      expiresIn: "1d",
    });

    // Prepare user data for response
    const userData = {
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      profile: user.profile,
    };

    // Send response with cookie
    return res
      .status(200)
      .cookie("token", token, {
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        httpOnly: true,
        sameSite: "strict",
      })
      .json({
        message: `Welcome back ${user.fullname}`,
        user: userData,
        success: true,
      });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// logout

export const logout = async (req, res) => {
    try {
        return res.status(200).cookie("token", "",{maxAge:0}).json({
            message:"logout successfully",
            success: true
        })
    } catch (error) {
        console.log(error);
        
    }
}

// update profile

export const upadateProfile = async(req, res) => {
    try {
        const {fullname, email, phoneNumber, bio,skills} = req.body;
        const file = req.file;
         if (!fullname || !email || !phoneNumber || !bio || !skills) {
      return res.status(400).json({
        message: "Somthing is missing",
        success: false,
      });
    }

// cloudinary file coming

    const skillsArray = skills.split(",");
    const userId = req.id; // middleware
    let user = await User.findById(userId);
    if(!user){
        return res.status(400).json({
        message: "User not found",
        success: false,
      });
    }

// updating data

    user.fullname = fullname,
    user.email = email,
    user.phoneNumber = phoneNumber,
    user.profile.bio = bio,
    user.profile.skills = skillsArray

// resume 

    await user.save();
    user = {
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      profile: user.profile,
    };
    return res.status(200).json({
        message:"profile upadated successfully",
        user,
        success:true
    })

    } catch (error) {
        console.log(error);
        
    }
}