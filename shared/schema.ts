export interface UserDocument {
  uid: string;
  email: string;
  name: string;
  phone: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  uid: string;
  email: string;
  name?: string;
  phone?: string;
}

export interface UpdateUserData {
  name?: string;
  phone?: string;
}
