// While a login/register flow is mid-way (e.g. the account exists but the email is not verified
// yet), AuthContext must not sign the user out underneath it. Flows hold the guard, then release
// it after they have signed out themselves.
let holders = 0

export function holdAuthGuard() {
  holders += 1
  let released = false
  return () => {
    if (released) return
    released = true
    holders -= 1
  }
}

export function isAuthGuardActive() {
  return holders > 0
}
