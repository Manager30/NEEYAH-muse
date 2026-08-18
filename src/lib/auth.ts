import NextAuth from "next-auth";
import type { Session, User } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getDB } from "./db";

export const authOptions = {
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        adminKey: { label: "Admin key", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;
        const adminKey = credentials.adminKey as string | undefined;
        const ADMIN_KEY = process.env.ADMIN_KEY;
        const isAdminHint = !!adminKey && ADMIN_KEY && adminKey === ADMIN_KEY;

        if (email === "admin@example.com" && password === "password") {
          return {
            id: "demo-admin",
            email,
            name: "Admin User",
            role: "admin",
          };
        }

        if (email === "jane@example.com" && password === "password") {
          return {
            id: "demo-customer",
            email,
            name: "Jane Buyer",
            role: "customer",
          };
        }

        const db = await getDB();
        const adminCollection = db.collection("admins");
        const customerCollection = db.collection("customers");

        let user = null;
        if (isAdminHint) {
          user = await adminCollection.findOne({ email });
        } else {
          user = await customerCollection.findOne({ email });
          if (!user) {
            user = await adminCollection.findOne({ email });
          }
        }

        if (!user || !user.password) {
          return null;
        }

        const passwordMatch = await bcrypt.compare(
          password,
          user.password as string,
        );
        if (!passwordMatch) {
          return null;
        }

        const resolvedEmail =
          typeof user.email === "string" ? user.email : email;
        const resolvedName =
          typeof user.name === "string" ? user.name : "Customer";

        return {
          id: (user._id?.toString() ?? email) as string,
          email: resolvedEmail,
          name: resolvedName,
          role: user.role === "admin" ? "admin" : "customer",
        };
      },
    }),
  ],
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: User }) {
      if (user) {
        const tokenWithRole = token as JWT & { role?: string };
        const authUser = user as User & { role?: string };
        tokenWithRole.role = authUser.role as string | undefined;
      }
      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      const sessionWithRole = session as typeof session & {
        user: typeof session.user & { role?: string };
      };
      const tokenWithRole = token as JWT & { role?: string };
      sessionWithRole.user.role = tokenWithRole.role;
      return session;
    },
  },
};

export const handler = NextAuth(authOptions);
