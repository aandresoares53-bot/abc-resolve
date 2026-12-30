CREATE SCHEMA IF NOT EXISTS hero;

CREATE TABLE IF NOT EXISTS hero.plans (
  id serial PRIMARY KEY,
  name text NOT NULL UNIQUE,
  category text NOT NULL,
  price_cents int NOT NULL CHECK (price_cents >= 0),
  description text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS hero.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  phone text NOT NULL DEFAULT '',
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('admin','student')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','blocked')),
  goal text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  plan_id int REFERENCES hero.plans(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS hero.sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES hero.users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS hero.attempts (
  key text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS attempts_key ON hero.attempts(key, at);
CREATE TABLE IF NOT EXISTS hero.workouts (
  id serial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES hero.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  objective text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS workouts_user ON hero.workouts(user_id);
CREATE TABLE IF NOT EXISTS hero.exercises (
  id serial PRIMARY KEY,
  workout_id int NOT NULL REFERENCES hero.workouts(id) ON DELETE CASCADE,
  day text NOT NULL DEFAULT 'A',
  name text NOT NULL,
  sets int NOT NULL DEFAULT 3,
  reps text NOT NULL DEFAULT '12',
  load text NOT NULL DEFAULT '',
  rest_seconds int NOT NULL DEFAULT 60,
  video_url text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  sort int NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS hero.workout_logs (
  id serial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES hero.users(id) ON DELETE CASCADE,
  workout_id int NOT NULL REFERENCES hero.workouts(id) ON DELETE CASCADE,
  day text NOT NULL,
  effort int CHECK (effort BETWEEN 1 AND 10),
  note text NOT NULL DEFAULT '',
  done_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS logs_user ON hero.workout_logs(user_id, done_at);
CREATE TABLE IF NOT EXISTS hero.measurements (
  id serial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES hero.users(id) ON DELETE CASCADE,
  taken_on date NOT NULL DEFAULT CURRENT_DATE,
  weight numeric, body_fat numeric, chest numeric, waist numeric, hip numeric, arm numeric, thigh numeric,
  note text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS measurements_user ON hero.measurements(user_id, taken_on);
CREATE TABLE IF NOT EXISTS hero.messages (
  id serial PRIMARY KEY,
  student_id uuid NOT NULL REFERENCES hero.users(id) ON DELETE CASCADE,
  from_admin boolean NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);
CREATE INDEX IF NOT EXISTS messages_student ON hero.messages(student_id, created_at);
CREATE TABLE IF NOT EXISTS hero.payments (
  id serial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES hero.users(id) ON DELETE CASCADE,
  description text NOT NULL,
  amount_cents int NOT NULL CHECK (amount_cents >= 0),
  due_date date NOT NULL,
  paid_at timestamptz
);
CREATE INDEX IF NOT EXISTS payments_user ON hero.payments(user_id);
CREATE TABLE IF NOT EXISTS hero.posts (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Novidades',
  body text NOT NULL,
  published boolean NOT NULL DEFAULT true,
  members_only boolean NOT NULL DEFAULT false,
  published_on date NOT NULL DEFAULT CURRENT_DATE
);
CREATE TABLE IF NOT EXISTS hero.leads (
  id serial PRIMARY KEY,
  name text NOT NULL,
  contact text NOT NULL,
  message text NOT NULL,
  handled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS hero.meta (key text PRIMARY KEY);
