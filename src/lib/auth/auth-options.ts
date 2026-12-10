import crypto from "crypto";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { dataStore } from "../db/store";
import { UserRole } from "@/types";
import { checkRateLimit, resetRateLimit } from "../security/rate-limit";

interface OrganizerCredentialRecord {
  passHash: string; // format: "<saltHex>:<scryptHex>"
  name: string;
  role: UserRole;
}

// Salted scrypt password hashes (plaintext passwords are never stored in source control)
export const DEFAULT_INSTITUTIONAL_USERS: Record<string, OrganizerCredentialRecord> = {
  "k.satyam@op.iitg.ac.in": {
    passHash:
      "d68c79b425066028cc9f8bcc129928b0:1ab6defeb1fd8efd03bbc14105e67f5ca8e622e495b50b291b8c65a8b83ed422217190e970de190e4951c54e65fd8644ba5daa04cabf2845aed8ca2f36b5d8be",
    name: "Satyam Kumar",
    role: "ORGANIZER",
  },
  "s.vanshi@op.iitg.ac.in": {
    passHash:
      "e3a553f301669ad2a7f1d91214b717c26:011b16af396159bfefeed846d217bacf01515c700bee4b527fe0dfc538c139e655e20575299d578179eb9cea2c77437ef2b780c2477eb444c3b75a1d3ebc9251",
    name: "Vanshi Sethi",
    role: "ORGANIZER",
  },
  "amarjeet.kumar@op.iitg.ac.in": {
    passHash:
      "59fbe5f15a7ad748dd86ef06c0a19121:1a3a8388df63e3a412e8bf0c486d3f1684b7985d246f326a86e8b25fae7a4cddf7b9d63802581c7db9a67bf426668c2970e908508c939419357f708522f09fc0",
    name: "Amarjeet Kumar",
    role: "ORGANIZER",
  },
};

function verifyScryptPassword(plainPassword: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const expectedBuf = Buffer.from(expectedHex, "hex");
  const derivedBuf = crypto.scryptSync(plainPassword, salt, expectedBuf.length);
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

function verifySecretStringConstantTime(input: string, expected: string): boolean {
  const inputDigest = crypto.createHash("sha256").update(input).digest();
  const expectedDigest = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

function verifyOrganizerPassword(email: string, password: string, fallback: OrganizerCredentialRecord): boolean {
  // Optional environment override (JSON map of email -> plaintext or "salt:scryptHex")
  if (process.env.ORGANIZER_CREDENTIALS_JSON) {
    try {
      const overrides = JSON.parse(process.env.ORGANIZER_CREDENTIALS_JSON) as Record<string, string>;
      const overrideVal = overrides[email];
      if (typeof overrideVal === "string" && overrideVal.length > 0) {
        if (overrideVal.includes(":") && overrideVal.split(":")[0].length === 32) {
          return verifyScryptPassword(password, overrideVal);
        }
        return verifySecretStringConstantTime(password, overrideVal);
      }
    } catch (err) {
      console.error("Invalid ORGANIZER_CREDENTIALS_JSON env var:", err);
    }
  }

  return verifyScryptPassword(password, fallback.passHash);
}

export function getAuthSecretSync(): string {
  if (process.env.NEXTAUTH_SECRET) {
    return process.env.NEXTAUTH_SECRET;
  }
  const serverSeed = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.POWER_AUTOMATE_INTEGRATION_KEY;
  if (serverSeed) {
    return crypto.createHash("sha256").update(`iitg-nextauth:${serverSeed}`).digest("hex");
  }
  return "dev-secret-key-at-least-32-chars-long";
}

export const authOptions: NextAuthOptions = {
  providers: [
    // Organizer ID & Password Credentials Provider (hashed verification + DB role sync)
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

        // Brute-force protection: max 8 failed attempts per email in 10 minutes
        const rateKey = `login_fail:${normalizedEmail}`;
        const rateStatus = checkRateLimit(rateKey, 8, 10 * 60 * 1000);
        if (!rateStatus.allowed) {
          throw new Error(
            `Too many failed login attempts. Please wait ${Math.ceil(rateStatus.retryAfterSeconds / 60)} minute(s) before trying again.`
          );
        }

        const configuredAccount = DEFAULT_INSTITUTIONAL_USERS[normalizedEmail];
        if (!configuredAccount) {
          throw new Error("Unauthorized: Only registered conference organizers can sign in.");
        }

        const passwordValid = verifyOrganizerPassword(normalizedEmail, credentials.password, configuredAccount);
        if (!passwordValid) {
          throw new Error("Invalid password. Please check your credentials.");
        }

        // Clear failed attempt bucket on valid password
        resetRateLimit(rateKey);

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
    maxAge: 7 * 24 * 60 * 60, // 7 days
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

  secret: getAuthSecretSync(),
};
