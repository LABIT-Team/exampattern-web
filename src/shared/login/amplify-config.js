
import { Amplify } from 'aws-amplify'

const region = import.meta.env.VITE_COGNITO_REGION
const userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID
const userPoolClientId = import.meta.env.VITE_COGNITO_CLIENT_ID

if (!region || !userPoolId || !userPoolClientId) {
  throw new Error('Cognito environment variables are missing.')
}

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId,
      userPoolClientId,
      loginWith: {
        username: true,
        email: true,
      },
    },
  },
})

export default Amplify
