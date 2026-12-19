import { applicationDefault, initializeApp } from "firebase-admin";
import { getAuth } from "firebase-admin/auth";
import 'dotenv/config'

const firebaseApp = initializeApp({
    credential: applicationDefault()
})

const auth = getAuth(firebaseApp)

export default auth;