import { SignJWT, jwtVerify } from "jose";

type JWTType = {
  role: string;
  name: string;
  id: string;
  phoneNumber: string;
};

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

export const createJWT = async <T extends JWTType>(
  payload: T
): Promise<string> => {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("4380h")
    .sign(JWT_SECRET);
};

export const verifyJWT = async <T extends JWTType>(
  token: string
): Promise<T | null> => {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    });
    return payload as T;
  } catch (err) {
    console.error("JWT verification failed:", err);
    return null;
  }
};
