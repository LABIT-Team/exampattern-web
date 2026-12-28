import './amplify-config'
import {
  signIn,
  signOut,
  fetchAuthSession,
} from 'aws-amplify/auth'

export async function signInUser(username, password) {
  const result = await signIn({
    username,
    password,
    options: {
      authFlowType: 'USER_SRP_AUTH',
    },
  })

  return {
    isSignedIn: result.isSignedIn,
    nextStep: result.nextStep,
  }
}

export async function signOutUser() {
  await signOut()
}

export async function getAccessToken() {
  const session = await fetchAuthSession()
  const accessToken = session.tokens?.accessToken?.toString()

  if (!accessToken) {
    throw new Error('No access token found. Please sign in again.')
  }

  return accessToken
}