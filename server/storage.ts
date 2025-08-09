import { type UserDocument, type CreateUserData } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<UserDocument | undefined>;
  getUserByEmail(email: string): Promise<UserDocument | undefined>;
  createUser(user: CreateUserData): Promise<UserDocument>;
}

export class MemStorage implements IStorage {
  private users: Map<string, UserDocument>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<UserDocument | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<UserDocument | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: CreateUserData): Promise<UserDocument> {
    const id = randomUUID();
    const user: UserDocument = {
      ...insertUser,
      uid: insertUser.uid,
      name: insertUser.name || "",
      phone: insertUser.phone || "",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }
}

export const storage = new MemStorage();
