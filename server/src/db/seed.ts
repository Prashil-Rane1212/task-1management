import { db } from "./client.js";
import { users } from "./schema.js";

const team = [
  { name: "Rahul Sharma", email: "rahul@example.com", avatarColor: "#e9a47a" },
  { name: "Maya Chen", email: "maya@example.com", avatarColor: "#8a9cf5" },
  { name: "Alex Morgan", email: "alex@example.com", avatarColor: "#63b99b" },
  { name: "Sam Rivera", email: "sam@example.com", avatarColor: "#d487ac" },
];

export async function seedTeam() {
  await db.insert(users).values(team).onConflictDoNothing({ target: users.email });
}
