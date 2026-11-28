export type User = {
  id: number;
  name: string;
  email: string;
};

export type UserRow = User & {password_hash: string};
