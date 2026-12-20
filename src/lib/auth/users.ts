
import "server-only";

import bcrypt from "bcryptjs";
import { z } from "zod";

import usersData from "@/data/users.json";
import type { AuthenticatedUser, User } from "@/types";

// Validate the user data loaded from users.json.
const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  passwordHash: z.string(),
  role: z.enum(["traveller", "agent"]),
});

const usersSchema = z.array(userSchema);

const users: User[] = usersSchema.parse(usersData);

/**
 * Find a user by email address.
 */
export function findUserByEmail(
  email: string
): User | undefined {
  return users.find(
    (user) => user.email.toLowerCase() === email.trim().toLowerCase()
  );
}

/**
 * Verify login credentials.
 * Returns safe user information if credentials are valid.
 */
export async function authenticateUser(
  email: string,
  password: string
): Promise<AuthenticatedUser | null> {
  const user = findUserByEmail(email);

  if (!user) {
    return null;
  }

  const passwordIsValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordIsValid) {
    return null;
  }

  // Never return the password hash to the client.
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
