import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { dataStore } from "../db/store";
import { UserRole } from "@/types";

export const DEFAULT_INSTITUTIONAL_USERS: Record<string, { pass: string; name: string; role: UserRole }> = {
  "k.satyam@op.iitg.ac.in": {
    pass: "rb#AtQ8%C!gXkSG",
    name: "Satyam Kumar",
    role: "ORGANIZER",
  },
  "s.vanshi@op.iitg.ac.in": {
    pass: "rb#AtQ8%C!gXkSV",
    name: "Vanshi Sethi",
    role: "ORGANIZER",
  },
  "amarjeet.kumar@op.iitg.ac.in": {
    pass: "rb#AtQ8%C!gXkSA",
    name: "Amarjeet Kumar",
    role: "ORGANIZER",
  },
};

export const authOptions: NextAuthOptions = {
  providers: [
    // Organizer ID & Password Credentials Provider (stored & verified against DB)
    CredentialsProvider({
      id: "credentials",
      name: "Organizer Portal Login",
      credentials: {
        email: { label: "Organizer Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter both organizer email and password.");
        }

        const normalizedEmail = credentials.email.trim().toLowerCase();
        const configuredAccount = DEFAULT_INSTITUTIONAL_USERS[normalizedEmail];

        if (!configuredAccount) {
          throw new Error("Unauthorized: Only registered conference organizers can sign in.");
        }

        if (credentials.password !== configuredAccount.pass) {
          throw new Error("Invalid password. Please check your credentials.");
        }

        // Verify or sync organizer record in database
        let user = await dataStore.getUserByEmail(normalizedEmail);
        if (!user || user.role !== "ORGANIZER") {
          user = await dataStore.upsertUser({
            email: normalizedEmail,
            display_name: user?.display_name || configuredAccount.name,
            role: "ORGANIZER",
            department: user?.department || "Mehta Family School of Data Science and AI",
          });
        }

        if (user.role !== "ORGANIZER") {
          throw new Error("Organizer privileges required.");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.display_name,
          role: user.role,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  pages: {
    signIn: "/organizer/login",
    error: "/auth/error",
  },

  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;

      const normalizedEmail = user.email.toLowerCase().trim();
      const configuredAccount = DEFAULT_INSTITUTIONAL_USERS[normalizedEmail];
      if (!configuredAccount) {
        return false;
      }

      const dbUser = await dataStore.upsertUser({
        email: normalizedEmail,
        display_name: user.name || configuredAccount.name,
        role: "ORGANIZER",
      });

      if (dbUser.role !== "ORGANIZER") {
        return false;
      }

      user.id = dbUser.id;
      (user as any).role = dbUser.role;

      return true;
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || "STUDENT";
      }

      // Re-verify from database store to guarantee token role cannot be stale
      if (token.email) {
        const dbUser = await dataStore.getUserByEmail(token.email as string);
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.department = dbUser.department;
          token.roll_number = dbUser.roll_number;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role || "STUDENT";
        (session.user as any).department = token.department;
        (session.user as any).roll_number = token.roll_number;
      }
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET || "dev-secret-key-at-least-32-chars-long",
};
