import type { NextAuthConfig } from "next-auth";

// Edge-safe config: no providers that touch Prisma (the Edge runtime used by
// middleware can't run Prisma's Node engine). The full Credentials provider
// lives in auth.ts, which is only ever imported from Node-runtime code.
export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
};
