import { pgTable, serial, varchar, integer } from "drizzle-orm/pg-core";

export const applicants = pgTable("T_applicant", {
  id: serial("id").primaryKey(),
  postID: integer("postID").notNull(),       // FK to posts
  studentid: integer("studentid").notNull(), // FK to users (students)
  urlCV: varchar("urlCV", { length: 255 }),
  status: varchar("status", { length: 50 }),
});

export const companies = pgTable("company", {
    id: serial("id").primaryKey(),
    ownerid: integer("ownerid").notNull(), // FK to users
    name: varchar("name", { length: 100 }).notNull(),
    location: varchar("location", { length: 100 }),
    companyEmail: varchar("company_email", { length: 100 }).notNull(),
  });

export const posts = pgTable("postT", {
    id: serial("id").primaryKey(),
    companyid: integer("companyid").notNull(), // FK to companies
    name: varchar("name", { length: 100 }).notNull(),
    place: varchar("place", { length: 100 }),
  });

  export const Dusers = pgTable("usersT", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }),
    email: varchar("email", { length: 100 }).unique(),
    password: varchar("password", { length: 100 }).notNull(),
    role: varchar("role", { length: 20 }), 
  });