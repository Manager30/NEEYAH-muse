import NextAuth from "next-auth";
import type { Session, User } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getDB } from "./db";
import { allowRateLimit } from "./rate-limit";

export const authOptions = {
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;
        const normalizedEmail = email.trim().toLowerCase();
        if (!(await allowRateLimit({ scope: "credential-login", identifier: normalizedEmail, limit: 10, windowMs: 15 * 60 * 1000 }))) {
          return null;
        }
        if (
          password === "password" &&
          ["admin@example.com", "jane@example.com"].includes(normalizedEmail)
        ) {
          return null;
        }
        const db = await getDB();
        const adminCollection = db.collection("admins");
        const customerCollection = db.collection("customers");

        const adminUser = await adminCollection.findOne({ email: normalizedEmail });
        const user = adminUser ?? await customerCollection.findOne({ email: normalizedEmail });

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
          role: adminUser ? "admin" : "customer",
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
        user: typeof session.user & { role?: string; id?: string };
      };
      const tokenWithRole = token as JWT & { role?: string };
      sessionWithRole.user.role = tokenWithRole.role;
      sessionWithRole.user.id = token.sub;
      return session;
    },
  },
};

export const handler = NextAuth(authOptions);
