import bcrypt from 'bcryptjs'

const BCRYPT_COST = 12

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST)
}

export async function comparePassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function dummyBcryptHash(): Promise<void> {
  // Run dummy hash with a fixed password to normalize timing
  const dummyHash = '$2a$12$R9h7cIPz0gi.URNNC3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW'
  await bcrypt.compare('dummy', dummyHash)
}
