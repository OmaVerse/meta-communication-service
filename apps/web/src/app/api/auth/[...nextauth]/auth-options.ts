import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { AuthService } from "@/service";
import { getCookie, setCookie } from "@/lib/cookie-helper";
import { createJWT, verifyJWT } from "@/lib/jwt";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET as string,
  callbacks: {
    async signIn({ account, user }) {
      if (account?.access_token) {
        try {
          const { success, data } = await AuthService.createUser({
            name: user.name as string,
            email: user.email as string,
            imageUrl: user.image as string,
            role: "USER",
            mobile_number: "",
          });

          if (success && data) {
            const token = await createJWT({
              role: data.role,
              name: data.name,
              id: data.id,
              phoneNumber: data.mobile_number,
            });
            await setCookie("token", token, "/", 432000);
            return true;
          } else {
            return false;
          }
        } catch (error) {
          console.error(error);
          return false;
        }
      }
      return true;
    },
    async session({ session }) {
      const token = await getCookie("token");
      if (token) {
        const decodedToken = await verifyJWT(token as string);
        if (decodedToken) {
          if (session.user) {
            session.user.name = decodedToken.name;
          }
          session.role = decodedToken.role;
          session.id = decodedToken.id;
          session.phoneNumber = decodedToken.phoneNumber;
        }
      }
      return session;
    },
  },
};
