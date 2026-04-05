import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GithubProvider from "next-auth/providers/github";
import EmailProvider from "next-auth/providers/email";
import CredentialsProvider from "next-auth/providers/credentials";

function readEnv(...keys: string[]): string {
	for (const key of keys) {
		const value = process.env[key];
		if (typeof value === "string" && value.trim()) return value.trim();
	}
	return "";
}

const googleClientId = readEnv("GOOGLE_ID", "GOOGLE_CLIENT_ID", "AUTH_GOOGLE_ID");
const googleClientSecret = readEnv("GOOGLE_SECRET", "GOOGLE_CLIENT_SECRET", "AUTH_GOOGLE_SECRET");
const githubClientId = readEnv("GITHUB_ID", "GITHUB_CLIENT_ID", "AUTH_GITHUB_ID");
const githubClientSecret = readEnv("GITHUB_SECRET", "GITHUB_CLIENT_SECRET", "AUTH_GITHUB_SECRET");
const mailServer = readEnv("MAIL_SERVER", "EMAIL_SERVER", "AUTH_EMAIL_SERVER");
const mailFrom = readEnv("MAIL_FROM", "EMAIL_FROM", "AUTH_EMAIL_FROM");
const nextAuthSecret = readEnv("NEXTAUTH_SECRET", "AUTH_SECRET", "JWT_SECRET");

const providers: NextAuthOptions["providers"] = [];

if (googleClientId && googleClientSecret) {
	providers.push(
		GoogleProvider({
			clientId: googleClientId,
			clientSecret: googleClientSecret,
			allowDangerousEmailAccountLinking: true,
		})
	);
}

if (githubClientId && githubClientSecret) {
	providers.push(
		GithubProvider({
			clientId: githubClientId,
			clientSecret: githubClientSecret,
			allowDangerousEmailAccountLinking: true,
		})
	);
}

if (mailServer && mailFrom) {
	providers.push(
		EmailProvider({
			server: mailServer,
			from: mailFrom,
			maxAge: 24 * 60 * 60,
		})
	);
}

if (providers.length === 0) {
	providers.push(
		CredentialsProvider({
			name: "dev-fallback",
			credentials: {},
			async authorize() {
				return null;
			},
		})
	);
}

export const authOptions: NextAuthOptions = {
	providers,
	secret: nextAuthSecret,
	session: {
		strategy: "jwt",
	},
	callbacks: {
		async jwt({ token, user, profile, account }) {
			if (user) {
				token.id = user.id;
				token.name = user.name;
				token.email = user.email;
				token.picture = user.image;
			}

			if (account?.provider) {
				token.provider = account.provider;
				if (account.providerAccountId) token.providerAccountId = account.providerAccountId;
			}

			if (!token.picture && profile && "picture" in profile) {
				token.picture = typeof profile.picture === "string" ? profile.picture : token.picture;
			}

			if (!token.role) {
				token.role = "user";
			}

			return token;
		},
		async session({ session, token }) {
			if (session.user) {
				(session.user as { id?: string; role?: string }).id = typeof token.id === "string" ? token.id : undefined;
				(session.user as { role?: string }).role = typeof token.role === "string" ? token.role : "user";
				(session.user as { provider?: string; providerAccountId?: string }).provider =
					typeof token.provider === "string" ? token.provider : undefined;
				(session.user as { provider?: string; providerAccountId?: string }).providerAccountId =
					typeof token.providerAccountId === "string" ? token.providerAccountId : undefined;
				if (!session.user.image && typeof token.picture === "string") {
					session.user.image = token.picture;
				}
			}
			return session;
		},
	},
	debug: process.env.NODE_ENV === "development",
};

export function auth() {
	return getServerSession(authOptions);
}

