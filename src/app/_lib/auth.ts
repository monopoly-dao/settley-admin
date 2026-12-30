import axios, { AxiosError } from 'axios';
import { NextAuthOptions, User } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import 'firebase/firestore';

import { INetworkSuccessResponse } from '../../@types/appTypes';
import { BASE_URL } from '../../api';
import { AuthEndpoints } from '../../api/auth/authApiConstants';
import logger from '../../utils/logger';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Login Form',
      id: 'login',
      credentials: {
        email: {
          label: 'email',
          type: 'email',
          placeholder: 'example@example.com',
        },
        password: { label: 'password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          const data: {
            email: string;
            password: string;
          } = {
            email: credentials?.email as string,
            password: credentials?.password as string,
          };
          const user = await axios.post<INetworkSuccessResponse<User>>(
            `${BASE_URL}${AuthEndpoints.Login}`,
            data
          );

          // v2: no /admin/authorize call — the RolesGuard on each admin
          // endpoint verifies the Bearer token + firebaseid header.
          // We just return the token payload for the JWT callback.
          console.log(user.data.data);
          return user.data.data;
        } catch (error) {
          if (error instanceof AxiosError) {
            if (
              error.response?.data &&
              typeof error.response.data === 'string'
            ) {
              const errorMsg = error.response.data;
              if (errorMsg.includes('Firebase: Error')) {
                logger(errorMsg);
                throw new Error(errorMsg.replace('Firebase: Error ', ''));
              }
              logger(error.response.data);
              throw new Error(error.response.data);
            }
          }
        }

        return null;
      },
    }),

    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
        },
      },
    }),

    // TODO: Twitter provider removed — v2 backend no longer has
    // /profile/connect-twitter endpoint. Re-add if Twitter OAuth is needed.
  ],

  pages: {
    error: '/login',
    signIn: '/login',
    signOut: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 20 * 60, // 20 minutes
  },
  secret: `${process.env.NEXTAUTH_SECRET}`,
  callbacks: {
    jwt: async ({ token, user, trigger, session, account, profile }) => {
      if (trigger === 'update') {
        const updatedToken = token;

        updatedToken.data = session;

        return updatedToken;
      }

      // Google sign-in: exchange email for Firebase token via v2 backend
      if (!('userFirebaseId' in (token.data || {}))) {
        try {
          const r = await axios.post(
            `${BASE_URL}${AuthEndpoints.GoogleSignin}`,
            {
              email: token.email,
            }
          );
          const result = r.data.data as {
            token: string;
            userFirebaseId: string;
            email: string;
          };
          token.data = result;
          return token;
        } catch (e) {
          return token;
        }
      }

      user && (token.data = user);

      return token;
    },
    session: async ({ session, token }) => {
      session.token = token.data.token;
      session.email = token.data.email;
      session.userFirebaseId = token.data.userFirebaseId;
      return session;
    },
  },
};
