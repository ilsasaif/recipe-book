require("dotenv").config({ override: true });

const { createClient } = require("@supabase/supabase-js");

const url = process.env.SUPABASE_URL?.trim();
const key = process.env.SUPABASE_SECRET_KEY?.trim();

console.log("Supabase URL loaded:", !!url);
console.log("Secret key loaded:", !!key);
console.log("Key starts with sb_secret_:", key?.startsWith("sb_secret_"));

if (!url || !key) {
  console.error("Supabase configuration missing.");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

module.exports = supabase;