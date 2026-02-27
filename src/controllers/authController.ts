import { Request, Response } from "express";
import { ZodError } from "zod";
import { registerSchema } from "../schemas/authSchemas";
import { UserModel } from "../models/User";
import { hashPassword } from "../utils/password";
import { loginSchema } from "../schemas/authSchemas";
import { comparePassword } from "../utils/password";
import { signAccessToken } from "../utils/jwt";


const formatZodError = (error: ZodError): string =>
  error.errors.map((err) => `${err.path.join(".")}: ${err.message}`).join(", ");

export const registerUser = async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: formatZodError(parsed.error),
      });
    }

    const { name, email, password } = parsed.data;

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const passwordHash = await hashPassword(password);

    const user = await UserModel.create({
      name,
      email,
      passwordHash,
      role: "user", 
    });

    return res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error("❌ REGISTER FAILED", error);
    return res.status(500).json({
      message: "Failed to register user",
    });
  }
};



/* LOGIN */
export const loginUser = async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
      });
    }

    const { email, password } = parsed.data;

    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const accessToken = signAccessToken({
      sub: user._id.toString(),
      role: user.role,
    });

    return res.status(200).json({
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("❌ LOGIN FAILED", error);
    return res.status(500).json({
      message: "Failed to login",
    });
  }
};