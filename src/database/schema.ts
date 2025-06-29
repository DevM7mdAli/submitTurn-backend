import { pgTable, serial, varchar, integer ,text ,date,pgEnum} from "drizzle-orm/pg-core";

export const postType = pgEnum('type_post', ['on-site', 'remote', 'hybrid']);
export const applyStatus = pgEnum('apply_status', ['in-review', 'accepted', 'rejected', 'pending']);


export const applicants = pgTable("T_applicant", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),       // FK to posts table
  studentId: integer("student_id").notNull(), // FK to users table (students)
  urlCV: varchar("url_cv", { length: 255 }).notNull(),  // URL to the CV
  status: applyStatus("status").notNull(),  // e.g., pending, accepted, rejected
});

export const companies = pgTable("company", {
  id: serial("id").primaryKey(),
  ownerid: integer("ownerid").notNull(), // FK to users table
  name: varchar("name", { length: 100 }).notNull(),
  location: varchar("location", { length: 100 }),
  companyEmail: varchar("company_email", { length: 100 }).notNull(),
  companyLogo: varchar("company_logo", { length: 255 }), // assuming it's a URL or path
});

export const posts = pgTable("post", {
  id: serial("id").primaryKey(),
  companyid: integer("companyid").notNull(), // Foreign key to company table
  name: varchar("name", { length: 100 }).notNull(),
  place: varchar("place", { length: 100 }).notNull(), 
  position: varchar("position", { length: 100 }).notNull(),
  contactEmail: varchar("email", { length: 100 }),
  jobDescription: text("job_desctiption").notNull(), // Keep the same column name in DB, alias in code
  duration: varchar("duration", { length: 255 }).notNull(),
  deadline: date("deadline").notNull(),
  type: postType("type").notNull(),
});

export const Dusers = pgTable("usersT", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }),
  email: varchar("email", { length: 100 }).unique(),
  password: varchar("password", { length: 100 }).notNull(),
  role: varchar("role", { length: 20 }), 
  picture: varchar("picture", { length: 255 }), // Add this line!
});